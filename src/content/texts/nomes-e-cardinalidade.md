> [!definicao]
>
> **Cardinalidade** é a quantidade de valores diferentes que algo pode ter. Status HTTP tem dezenas. Id de pedido tem milhões.

> [!analogia] Pastas e folhas
>
> Você cria uma pasta “Contas de luz” e coloca as contas dentro. Ninguém cria uma pasta para **cada conta**.
>
> O nome do span é a pasta. O número do pedido é o que está escrito na folha.

## No span

| Ruim | Bom |
| --- | --- |
| `GET /pedidos/8731` | `GET /pedidos/:id` |
| `processar pedido 8731` | `processar pedido`, com `loja.pedido.id=8731` |
| `SELECT * FROM pedidos WHERE id = 8731` | `SELECT pedidos` |
| `função1` | `reservar estoque` |

Com o número no nome, cada pedido vira uma operação diferente, e a tela não consegue calcular “quanto demora em geral”.

## Onde cada detalhe pode ficar

| Dado | Span | Log | Métrica |
| --- | --- | --- | --- |
| Rota | ✓ | ✓ | ✓ |
| Tipo de pagamento | ✓ | ✓ | ✓ |
| Id do pedido | ✓ | ✓ | ✗ |
| Mensagem do erro | ✓ | ✓ | ✗ |
| CPF | ✗ | ✗ | ✗ |

## Fazendo a conta antes

```text
Séries = valores do atributo A × valores do B × valores do C

rota (100) × status (10) × região (5) × versão (3) = 15.000
```

Um histograma ainda multiplica isso pela quantidade de faixas. Com 12 faixas, são cerca de 180 mil.

> [!nao] Versão, pod e instância em tudo
>
> Cada deploy cria séries novas e as antigas continuam guardadas até vencer. Mantenha `service.instance.id` no recurso e promova para rótulo só o que você consulta.
