> [!definicao]
>
> Duas coisas precisam funcionar do outro lado: os **dados** estarem lá e as **pessoas** chegarem lá. As duas têm um atraso, e é nesse atraso que se perde ou se duplica um pedido.

> [!analogia] As duas agendas
>
> Ana e Beto têm uma agenda cada, e ligam um para o outro para copiar. Se só a Ana escreve, a do Beto está sempre certa, com um segundo de atraso. Se os dois escrevem no **mesmo horário** antes de ligar, um compromisso some. Por isso eles combinam: um escreve, o outro copia.

```animacao
duas-agendas-aws
```

## Aurora: uma grava, a outra acompanha

```hcl main.tf
resource "aws_rds_global_cluster" "loja" {
  global_cluster_identifier = "quitanda-loja"
  engine                    = "aurora-postgresql"
  engine_version            = "17.7"
  database_name             = "loja"
  storage_encrypted         = true
  deletion_protection       = true
}
resource "aws_rds_cluster" "reserva" {
  region                    = local.regioes.reserva
  cluster_identifier        = "loja-virginia"
  global_cluster_identifier = aws_rds_global_cluster.loja.id
  engine                    = aws_rds_global_cluster.loja.engine
  engine_version            = aws_rds_global_cluster.loja.engine_version
  db_subnet_group_name      = aws_db_subnet_group.loja["reserva"].name
  vpc_security_group_ids    = [var.redes["reserva"].grupo]
  kms_key_id                = aws_kms_key.loja["reserva"].arn
  storage_encrypted         = true
  depends_on                = [aws_rds_cluster.principal]
  lifecycle { ignore_changes = [global_cluster_identifier, replication_source_identifier] }
}
```

A cópia acontece no **armazenamento**, sem pesar nas consultas, e costuma ter menos de um segundo de atraso. O `ignore_changes` é importante: depois de uma troca, quem era principal vira reserva. Sem essa linha, o próximo `terraform apply` tentaria desfazer a troca.

Há duas ordens, e confundi-las custa caro:

| Ordem | Quando | O que acontece com os dados |
|---|---|---|
| `switchover-global-cluster` | as duas regiões estão bem: ensaio, manutenção | espera a cópia alcançar; **nada** se perde |
| `failover-global-cluster --allow-data-loss` | São Paulo não responde | perde o que ainda não tinha atravessado |

O nome da segunda opção é um aviso. Por isso uma **pessoa** decide, olhando a métrica `AuroraGlobalDBRPOLag`.

## DynamoDB: as duas gravam

```hcl main.tf
resource "aws_dynamodb_table" "carrinhos" {
  name             = "carrinhos"
  billing_mode     = "PAY_PER_REQUEST"
  hash_key         = "cliente"
  stream_enabled   = true
  stream_view_type = "NEW_AND_OLD_IMAGES"
  attribute {
    name = "cliente"
    type = "S"
  }
  replica { region_name = local.regioes.reserva }
}
```

Uma linha, `replica`, e a tabela existe nas duas regiões, com leitura e escrita. O preço é a regra de desempate: se as duas mudam o **mesmo item** em um intervalo de um ou dois segundos, vale a **última**, e a outra some sem aviso.

```ramos
Duas regiões podem gravar?
Carrinho de uma pessoa -> pode: ela está em um lugar só
Estoque, saldo, contador -> não: duas somas ao mesmo tempo viram uma
Lista de eventos, cada um com número próprio -> pode: ninguém muda o mesmo item
```

Existe um modo com consistência forte, que não perde gravações, em conjuntos de três regiões. São Paulo não estava na lista de setembro de 2026.

## Como as pessoas acham o caminho

```hcl main.tf
# o endereço: a reserva só aparece quando a principal responde mal três vezes
resource "aws_route53_health_check" "principal" {
  fqdn              = "sp.quitanda.example"
  type              = "HTTPS"
  port              = 443
  resource_path     = "/regiao"
  request_interval  = 10
  failure_threshold = 3
}

resource "aws_route53_record" "loja" {
  for_each        = { principal = "PRIMARY", reserva = "SECONDARY" }
  zone_id         = var.zona
  name            = "loja.quitanda.example"
  type            = "A"
  set_identifier  = each.key
  health_check_id = each.key == "principal" ? aws_route53_health_check.principal.id : null
  failover_routing_policy { type = each.value }
  alias {
    name                   = var.entradas[each.key].nome
    zone_id                = var.entradas[each.key].zona
    evaluate_target_health = true
  }
}
```

O Route 53 visita `/regiao` a cada dez segundos, de vários lugares do mundo. Três falhas seguidas, e o nome passa a apontar para a Virgínia.

## Três perguntas de saúde

```js saude.js
/** Três perguntas diferentes, três endereços. */
export const rotas = {
  // o balanceador pergunta: este processo está vivo?
  "/vivo": async () => 200,

  // o Route 53 pergunta: esta região consegue vender agora?
  "/regiao": async ({ banco, fila, trava }) => {
    if (await trava.fechada()) return 503; // a pessoa de plantão tirou a região de propósito
    const provas = await Promise.allSettled([limite(banco.gravarBatida(), 1500), limite(fila.medir(), 1500)]);
    return provas.every((p) => p.status === "fulfilled") ? 200 : 503;
  },
};

const limite = (promessa, ms) =>
  Promise.race([promessa, new Promise((_, falhar) => setTimeout(falhar, ms, new Error("demorou")).unref())]);
```

O balanceador faz a primeira pergunta, e o Route 53, a segunda. Trocar as duas causa um desastre conhecido: o banco engasga, **todas** as cópias respondem "não estou bem" ao balanceador, ele tira todas, e um engasgo de dez segundos vira uma parada total.

A `trava` é o botão da pessoa de plantão. Ela tira a região do ar de propósito, sem editar o DNS.

## Quanto tempo leva

Uma simulação: vinte pedidos por segundo, e São Paulo cai de repente. A pessoa sem resposta tenta de novo a cada cinco segundos.

```text supõe o banco da Virgínia já pronto para gravar
ajuste                                     pior espera  perdidos  em dobro
verifica a cada 30 s, endereço por 300 s         390 s        14         0
verifica a cada 30 s, endereço por 60 s          150 s        14         0
verifica a cada 10 s, endereço por 60 s           90 s        14         0
o mesmo, sem número no pedido                     90 s         0         4
o mesmo, com a réplica 30 s atrasada              90 s       594         0
```

Linha por linha:

1. Com o endereço guardado por 300 segundos, alguém espera **seis minutos e meio**, mesmo com a Virgínia funcionando.
2. Baixar para 60 segundos corta quatro minutos.
3. Verificar a cada 10 segundos corta mais um.
4. Sem **número no pedido**, quatro foram gravados duas vezes: o servidor fez, a resposta se perdeu na queda, e a pessoa tentou de novo.
5. Com a cópia 30 segundos atrasada, 594 pedidos **confirmados** sumiram. O tempo de espera foi igual. Só o alarme de atraso conta essa história antes.

Nos registros do tipo `alias`, como os daqui, o prazo é o do recurso apontado: 60 segundos no balanceador. Alguns aparelhos e programas ignoram o prazo e guardam por mais tempo.

Quem precisa trocar em menos tempo usa o [Global Accelerator](/conceitos/aws-global-accelerator): o endereço **não muda**, e quem muda é o destino por trás dele.

## Os pedidos perdidos

Com um segundo de atraso, a simulação perdeu 14 pedidos que a pessoa viu como confirmados. Eles existem em São Paulo, e voltam quando ela voltar. Prepare duas coisas:

- uma **comparação**: quais números existem em São Paulo, e não na Virgínia;
- uma frase pronta para o atendimento.

Se nem isso é aceitável, o pedido precisa estar gravado **nas duas** antes do "confirmado". Cada compra fica uns 120 ms mais lenta, e, se a Virgínia cair, São Paulo para de vender também.

## O que foi testado

O Terraform foi planejado, e a conta é uma simulação. Os atrasos do Aurora e do DynamoDB vêm da documentação.

A seguir, [ensaiar a troca](/conceitos/duas-regioes-na-aws-ensaiar-a-troca-de-regiao).

> [!atencao] Filas e agendamentos dobram
>
> Se as duas regiões têm o mesmo agendamento das 2h, a cobrança sai duas vezes. Deixe os da reserva **desligados**, e ligue-os como parte do roteiro. Ou faça cada tarefa conferir em um só lugar se já rodou hoje.
