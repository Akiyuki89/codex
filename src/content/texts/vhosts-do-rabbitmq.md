> [!definicao]
>
> Um **vhost** (virtual host) é um espaço isolado dentro do mesmo RabbitMQ. A fila `emails` de um não tem relação com a `emails` do outro.

> [!analogia] Salas do mesmo galpão
>
> Cada empresa aluga uma sala, com chave própria. Ninguém vê o estoque do vizinho. Mas o galpão, a energia e o portão são **os mesmos**.

## Criar e usar

```bash
rabbitmqctl add_vhost vendas
rabbitmqctl set_permissions -p vendas app-vendas "^vendas\." "^vendas\." "^vendas\."
```

```ts
const conexao = await amqp.connect("amqp://app-vendas:senha@localhost/vendas");
```

O vhost padrão se chama `/`. Na URL, ele precisa ser escrito como `%2F`.

## O que ele separa

| Separa | Não separa |
| --- | --- |
| Nomes de filas e exchanges | Memória e disco |
| Permissões | CPU e rede |
| Políticas e limites | A queda do servidor |

```bash
rabbitmqctl set_vhost_limits -p vendas '{"max-connections": 200, "max-queues": 500}'
```

> [!atencao] Homologação no mesmo broker
>
> Um teste de carga em homologação enche o disco, e a **produção** para junto. Vhost serve para separar domínios; ambientes merecem servidores diferentes.
