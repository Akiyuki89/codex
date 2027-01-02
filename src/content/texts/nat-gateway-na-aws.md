> [!definicao]
>
> **NAT Gateway** é um serviço que deixa servidores **sem endereço público** buscarem coisas na internet. Ele troca o endereço interno de cada um pelo dele, lembra de quem pediu e devolve a resposta à pessoa certa. Conversa que começa do lado de fora ele ignora.

> [!analogia] O rapaz dos recados
>
> Os funcionários do estoque não saem para a rua. Quando alguém precisa de algo da farmácia, pede ao rapaz dos recados. Ele vai, compra no nome da quitanda, volta e entrega a quem pediu. A farmácia só conhece o rapaz. E quem chega na porta perguntando pelo estoquista ouve que não há ninguém com esse nome.

```animacao
rapaz-dos-recados-aws
```

## Por que servidores privados precisam sair

Baixar atualização do sistema, chamar a API de pagamento, buscar uma imagem de contêiner, mandar o aviso ao WhatsApp. Nenhum exige que alguém de fora entre.

## Como ele lembra de quem pediu

Milhares de servidores saem com **um** endereço público. O truque é a [porta](/conceitos/nat): o NAT anota cada conversa com um número diferente.

```py nat.py
publico = "203.0.113.10"
caderno, proxima = {}, 1024

def sair(origem, destino):
    global proxima
    porta, proxima = proxima, proxima + 1
    caderno[(porta, destino)] = origem
    return f"{origem:<18} -> {publico}:{porta} -> {destino}"

def voltar(porta, de):
    return caderno.get((porta, de), "ninguém pediu isso. Descartado")

print(sair("10.20.16.9:49812", "198.51.100.7:443"))
print(sair("10.20.33.4:49812", "198.51.100.7:443"))
print("resposta na 1025  :", voltar(1025, "198.51.100.7:443"))
print("visita inesperada :", voltar(1025, "192.0.2.66:443"))
```

```bash
python3 nat.py
```

```text saída
10.20.16.9:49812   -> 203.0.113.10:1024 -> 198.51.100.7:443
10.20.33.4:49812   -> 203.0.113.10:1025 -> 198.51.100.7:443
resposta na 1025  : 10.20.33.4:49812
visita inesperada : ninguém pediu isso. Descartado
```

As portas são finitas. Cada endereço público do NAT aguenta **55.000 conversas ao mesmo tempo com o mesmo destino** (mesmo endereço e mesma porta). Um robô que abre milhares de conexões para uma única API enche o caderno, e a medida `ErrorPortAllocation` no CloudWatch sai do zero. Saídas: reaproveitar conexões no programa, ou dar mais endereços ao NAT (até 8 por NAT de zona, 32 por zona no regional).

## De zona ou regional?

Até 2025, um NAT morava numa zona só, e o certo era criar **um por zona**, cada um com a sua tabela. Hoje há o modo **regional**: um único NAT, sem sub-rede pública, que se espalha para cada zona onde você tem servidores.

| | De zona | Regional |
| --- | --- | --- |
| Precisa de sub-rede pública | Sim | Não |
| Tabelas de rotas de aplicação | Uma por zona | Uma serve a todas |
| Zona nova | Você cria outro | Ele se expande, em até 60 minutos |
| NAT entre redes privadas | Sim | Não |
| Cobrança | Por NAT, por hora | Por **zona ativa**, por hora. Dá no mesmo |

```hcl nat.tf
resource "aws_nat_gateway" "saida" {
  vpc_id            = aws_vpc.quitanda.id
  availability_mode = "regional"
}

resource "aws_route" "saida" {
  route_table_id         = aws_route_table.app.id
  destination_cidr_block = "0.0.0.0/0"
  nat_gateway_id         = aws_nat_gateway.saida.id
}
```

O resultado:

```text saída
Success! The configuration is valid.
```

O `validate` confere a escrita. O emulador ainda não cria o modo regional. Para rede nova, ele é a escolha; o [passo a passo](/conceitos/passo-a-passo-vpc-com-3-azs) usa o de zona porque é o que você vai encontrar no trabalho. Converter derruba as conexões abertas: faça em horário calmo.

## A conta que assusta

São duas cobranças somadas: **estar ligado** e **cada GB que passa**, nos dois sentidos. Três zonas e 1 TB por mês, com preços de São Paulo em 1º de janeiro de 2027:

```text Conta do mês
NAT Gateway, ligado    2.190 horas  US$    203,67
NAT Gateway, tráfego      1.000 GB  US$     93,00
Endereço IPv4 público  2.190 horas  US$     10,95
-------------------------------------------------
Total do mês                        US$    307,62
```

A saída para a internet vem por cima: o GB que sai paga o NAT **e** a saída. Como cortar:

```ramos
O que está passando pelo NAT?
Arquivos do S3 ou DynamoDB -> Gateway endpoint. Custa zero
Imagens do ECR e logs do CloudWatch -> Interface endpoint, se passar de umas centenas de GB
Chamadas entre os seus próprios serviços -> Há um endereço público onde devia haver um interno
Internet de verdade, pouca coisa, ambiente de teste -> Um NAT só, ou uma instância pequena
Internet de verdade, muita coisa -> IPv6, com egress-only gateway
```

Para saber **quem** gasta, ligue os [Flow Logs](/conceitos/vpc-flow-logs) por um dia e some os bytes por destino.

## A instância que faz as vezes de NAT

Um servidor `t4g.nano` com um programa de código aberto, como o fck-nat, faz o mesmo trabalho por uma fração:

```text Conta do mês
EC2 t4g.nano           730 horas  US$      4,89
Endereço IPv4 público  730 horas  US$      3,65
Disco EBS gp3               8 GB  US$      1,22
-----------------------------------------------
Total do mês                      US$      9,76
```

Não há cobrança por GB processado. Em troca, a máquina é sua: atualização, queda e limite de banda também. Para teste e projeto pessoal, vale. Para a produção da quitanda, um domingo de problema custa mais que a diferença do ano.

## Limites

Começa em 5 Gbps e sobe sozinho até 100 Gbps. Conversa parada por **350 segundos** é esquecida: se o programa mantém conexões longas, ligue o *keep-alive* do TCP com intervalo menor que isso. NAT não aceita security group; o filtro fica nos servidores.

> [!nao] NAT privado
>
> Há um tipo sem endereço público, para ligar redes que têm faixas repetidas. Ele troca `10.0.0.5` por um endereço que o outro lado não usa.

> [!atencao] Um só para três zonas é economia com risco
>
> Funciona em teste. Em produção, a queda da zona onde ele está corta a saída das outras duas, e pagamento, aviso e login com o Google param juntos.
