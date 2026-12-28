> [!definicao]
>
> Uma **reserva** (*standby node*) é uma cópia viva do banco, pronta para **assumir** se a principal cair. Um **nó de leitura** (*read-only node*) é uma cópia que **responde consultas**, para aliviar a principal ou ficar perto de usuários distantes.

> [!analogia] O ator substituto e o quiosque de informações
>
> O **substituto** decora o papel e fica na coxia. Se o ator principal adoece, ele entra, e a peça continua. Já o **quiosque de informações** repete o que está no programa, para o público não fazer fila na bilheteria. Ninguém compra ingresso nele.

```animacao
ator-substituto-digitalocean
```

## Comparando

| | Reserva | Nó de leitura |
| --- | --- | --- |
| Existe para | Continuar no ar | Dividir leituras |
| Região | A mesma | A mesma ou outra |
| Assume sozinho na queda? | Sim | Não; pode ser promovido à mão |
| Aceita gravação? | Só depois de assumir | Nunca |
| Quantos | Até 2 | Vários, conforme o plano |

## Criar

Na Standard Edition, a reserva exige plano de 2 GiB ou mais, e a [mudança de planos](/conceitos/postgresql-na-digitalocean) proíbe reserva em clusters novos das contas atingidas. Nesse caso, use a Advanced:

```hcl banco-ha.tf
resource "digitalocean_database_cluster" "ha" {
  name                 = "quiosque-ha"
  engine               = "advanced_pg"
  version              = "18"
  size                 = "gd-2vcpu-8gb"
  region               = "nyc3"
  node_count           = 2
  private_network_uuid = digitalocean_vpc.quiosque.id
}
```

`node_count = 2` é uma principal e uma reserva. O preço dobra: são duas máquinas.

```bash
doctl databases options slugs --engine advanced_pg
doctl databases replica create ID_DO_CLUSTER quiosque-leitura \
  --region fra1 --size db-s-1vcpu-2gb
```

## O que acontece na queda

**Troca de comando**

```fluxo
A principal para de responder
A plataforma confirma que ela caiu
A reserva é promovida
O endereço passa a levar à nova principal
Seu programa reconecta
Uma reserva nova é criada no lugar
```

As conexões abertas **caem**. O programa precisa tentar de novo, com uma pequena espera. Na Standard, alguns clientes ainda encontram o endereço antigo até o DNS se atualizar; na Advanced, um porteiro na frente evita isso.

## O atraso

A cópia leva um instante para chegar. O usuário salva o perfil, a página seguinte lê da cópia e mostra o nome antigo. Regra prática:

- Acabou de gravar? Leia da **principal**.
- Relatório, busca, painel? Pode ler da **cópia**.

> [!sim] Ensaie a queda
>
> Em um cluster de testes, veja se o seu programa volta sozinho depois de uma troca. Quase sempre falta a nova tentativa de conexão.

> [!nao] Réplica para consulta sem índice
>
> Uma consulta que lê a tabela inteira é lenta em qualquer máquina. Crie o [índice](/conceitos/indices) antes de pagar por outra.

> [!atencao] Uma região, um risco
>
> A reserva mora na **mesma** região. Se a região inteira parar, as duas param. Para isso existem o nó de leitura em outra região e a [recuperação de desastre](/conceitos/recuperacao-de-desastre-na-digitalocean).
