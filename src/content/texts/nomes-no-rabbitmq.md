> [!definicao]
>
> Uma **convenção de nomes** deixa claro, só de ler, de quem é cada exchange, fila e mensagem.

> [!analogia] Placas de rua
>
> "Rua das Flores, 120" qualquer um encontra. "Perto da padaria, a casa azul" só funciona para quem já conhece. No painel, às 3 da manhã, você quer placas.

## Um padrão que funciona

| O quê | Padrão | Exemplo |
| --- | --- | --- |
| Exchange | O domínio e o tipo de mensagem | `pedidos.eventos` |
| Routing key | `dominio.entidade.acao` | `vendas.pedido.criado` |
| Fila | Quem consome e o que recebe | `estoque.pedido-criado` |
| Fila de mortos | A fila e `.dlq` | `estoque.pedido-criado.dlq` |
| Espera | A fila e o tempo | `estoque.pedido-criado.retry-1m` |

Muitos times usam prefixos, como `ex.pedidos` e `q.estoque`. Tanto faz qual você escolhe, desde que seja **um só**.

## Do geral para o específico

```text
vendas.pedido.criado
vendas.pedido.pago
vendas.pedido.item.removido

vendas.pedido.*   → criado e pago
vendas.#          → tudo de vendas
```

Se a ordem fosse `criado.pedido.vendas`, o curinga `vendas.#` não ajudaria.

> [!nao] A fila com o nome do evento
>
> Uma fila `pedido.criado` parece servir a todos. Dois serviços conectam, e cada um recebe **metade** dos eventos. O nome da fila é de **quem consome**.
