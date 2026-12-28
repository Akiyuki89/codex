> [!definicao]
>
> Um **node pool** é um grupo de **máquinas iguais** dentro do cluster. Você pode ter um grupo comum para sites e outro, com GPU ou mais memória, para trabalhos pesados. O **cluster autoscaler** cria e remove máquinas de um grupo conforme a necessidade.

> [!analogia] As mesas do restaurante
>
> No salão há mesas para dois, todas iguais. No fundo, um **salão de festas** com mesas de dez. Chegou um grupo grande? Vai para o fundo. Lotou o salão da frente? O gerente **abre mais mesas**. No fim da noite, recolhe as vazias.

```animacao
mesas-do-restaurante-digitalocean
```

## O que sobra em cada nó

O sistema usa uma parte. Isto é o que os seus contêineres podem ter:

| Memória do nó | Para os seus contêineres |
| --- | --- |
| 2 GiB | 1 GiB |
| 4 GiB | 2,5 GiB |
| 8 GiB | 6 GiB |
| 16 GiB | 13 GiB |
| 32 GiB | 28 GiB |

Nó pequeno desperdiça mais. A documentação indica nós com menos de 2 GiB livres só para testes.

## Um grupo que varia

```hcl pool.tf
resource "digitalocean_kubernetes_node_pool" "tarefas" {
  cluster_id = digitalocean_kubernetes_cluster.quiosque.id
  name       = "tarefas"
  size       = "s-4vcpu-8gb"
  auto_scale = true
  min_nodes  = 0
  max_nodes  = 4

  labels = {
    uso = "tarefas"
  }

  taint {
    key    = "uso"
    value  = "tarefas"
    effect = "NoSchedule"
  }
}
```

```bash
doctl kubernetes cluster node-pool create quiosque \
  --name tarefas --size s-4vcpu-8gb --count 1 \
  --auto-scale --min-nodes 0 --max-nodes 4
```

- **Label** é uma etiqueta: o contêiner diz “quero um nó com esta”.
- **Taint** é uma placa de “reservado”: só entra quem tem autorização.

## Como o ajuste decide

**Um nó a mais**

```fluxo
Um contêiner novo pede 1 GiB de memória
Nenhum nó tem 1 GiB livre: ele fica Pending
O autoscaler percebe e cria um nó
O nó entra no cluster
O contêiner é colocado nele
```

Ele olha o que foi **pedido** (`requests`), e não o que está em uso. Contêiner sem `requests` engana a conta: o nó parece vazio e está lotado.

O autoscaler mexe nos **nós**. Quem muda o número de **contêineres** é o [HPA](/conceitos/hpa). Os dois trabalham juntos.

## Trocar o tamanho

O tamanho de um grupo não muda. O caminho é:

```bash
doctl kubernetes cluster node-pool create quiosque --name geral-8 --size s-4vcpu-8gb --count 2
kubectl cordon -l doks.digitalocean.com/node-pool=geral
kubectl drain -l doks.digitalocean.com/node-pool=geral --ignore-daemonsets --delete-emptydir-data
doctl kubernetes cluster node-pool delete quiosque geral
```

`cordon` diz “ninguém novo entra”; `drain` pede aos contêineres que saiam.

> [!sim] Um grupo fixo pequeno e um que varia
>
> Mantenha ao menos um nó fixo, onde ficam os componentes do sistema, e deixe os grupos caros irem a zero.

> [!nao] Apagar nó com kubectl delete
>
> A documentação avisa que isso deixa o cluster em estado imprevisível. Diminua o grupo ou use `doctl kubernetes cluster node-pool delete-node`.

> [!atencao] O limite da conta também vale
>
> Cada nó conta como um Droplet no [limite da conta](/conceitos/limites-da-digitalocean). Se o ajuste automático parar de criar máquinas sem explicação, confira esse número antes de tudo.
