> [!definicao]
>
> Cada **usuário** recebe, em cada vhost, três permissões: **configure** (criar e apagar), **write** (publicar) e **read** (consumir).

> [!analogia] O crachá por área
>
> O entregador entra na doca, mas não no cofre. Se todos usassem o **mesmo crachá**, ninguém saberia quem deixou a porta aberta, e trocar a fechadura pararia a empresa.

## Criar

```bash
rabbitmqctl add_user app-estoque 'uma-senha-longa'
#                               configure      write             read
rabbitmqctl set_permissions -p / app-estoque "^estoque\." "^(estoque\.|dlx$)" "^(estoque\.|pedidos\.eventos$)"

rabbitmqctl delete_user guest
```

Cada padrão é uma expressão regular aplicada ao **nome** da fila ou exchange. `^$` nega tudo.

| Para fazer | Precisa de |
| --- | --- |
| Declarar uma fila | configure na fila |
| Publicar | write na exchange |
| Consumir | read na fila |
| Ligar a fila à exchange | write na **fila** e read na **exchange** |
| Fila com DLX | read na fila e write na DLX |

Sem permissão, o canal fecha com `403 ACCESS_REFUSED`.

## Quem vê o painel

As tags controlam o painel: `monitoring` só olha, `management` vê o próprio vhost, e `administrator` pode tudo.

```bash
rabbitmqctl set_user_tags grafana monitoring
```

> [!nao] Uma aplicação administradora
>
> Se ela for invadida, o atacante apaga as filas de **todos**. Nenhum código de negócio precisa disso.
