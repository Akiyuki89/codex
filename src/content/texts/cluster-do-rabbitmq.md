> [!definicao]
>
> Um **cluster** são vários RabbitMQ agindo como um só. Conectou em qualquer um, você enxerga todas as filas.

> [!analogia] A decisão do trio
>
> Três sócios só fecham negócio com **dois** a favor. Se um viaja, a empresa continua. Se dois viajam, ela **para**, em vez de decidir errado.

## Quantos podem cair

```animacao
maioria-em-pe
```

| Cópias | A maioria é | Pode perder |
| --- | --- | --- |
| 1 | 1 | 0 |
| 3 | 2 | **1** |
| 5 | 3 | 2 |
| 4 | 3 | 1, igual a três |

Com 4 você paga mais e não ganha nada. Por isso, números **ímpares**.

## O que o cluster compartilha

| Em todos os nós | Só onde a fila mora |
| --- | --- |
| Usuários, vhosts, exchanges, bindings | As **mensagens** |

> [!nao] "Tenho cluster, então estou seguro"
>
> Uma fila **classic** vive em um nó. Se ele cair, ela fica fora do ar. Quem copia as mensagens é a fila **quorum**.

## No cliente

Se o nó cai, a conexão cai junto. Ponha um balanceador na frente e deixe a [reconexão](/conceitos/conexoes-e-canais) ligada.

```bash
rabbitmqctl cluster_status
rabbitmq-queues quorum_status pedidos
rabbitmq-queues check_if_node_is_quorum_critical # rode antes de desligar um nó
```

> [!atencao] Não estique entre regiões
>
> O consenso conversa a cada mensagem. Com 100 ms entre os nós, tudo fica lento. Para outra região, use Shovel ou Federation, que copiam sem fazer parte do cluster.
