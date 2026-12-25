> [!definicao]
>
> O **tipo** da exchange define como ela compara a etiqueta da mensagem com as regras.

> [!analogia] Quatro jeitos de separar cartas
>
> **Direct**: o CEP exato. **Topic**: "tudo que começa com SP". **Fanout**: um panfleto para todas as caixas. **Headers**: ninguém olha o endereço, e sim o carimbo "frágil".

## Os quatro

| Tipo | Regra | Bom para |
| --- | --- | --- |
| `direct` | Etiqueta idêntica | Comandos: `cobrar-cartao` |
| `topic` | Padrão com curingas | **Eventos**: `pedido.*` |
| `fanout` | Ignora a etiqueta | Avisar todos |
| `headers` | Compara cabeçalhos | Casos raros, com várias condições |

## Curingas do topic

As palavras são separadas por ponto. `*` vale **uma** palavra. `#` vale **zero ou mais**.

```animacao
curingas-do-topic
```

O resultado do nosso teste, com três filas:

| Mensagem | `pedido.criado` | `pedido.*` | `pedido.#` |
| --- | --- | --- | --- |
| `pedido.criado` | ✅ | ✅ | ✅ |
| `pedido.pago` | | ✅ | ✅ |
| `pedido.item.removido` | | | ✅ |
| `pedido` | | | ✅ |

```ts
await canal.bindQueue("auditoria", "pedidos.eventos", "pedido.#");
```

> [!atencao] Mudar o tipo não é um ajuste
>
> O tipo não pode ser alterado. É preciso criar outra exchange e [migrar as ligações](/conceitos/mudar-topologia-sem-parar).
