> [!definicao]
>
> Uma **convenção de nomes** é um acordo simples sobre como batizar tabelas, colunas e regras. O banco não liga. Quem lê, liga.

> [!analogia] As etiquetas da despensa
>
> “Açúcar”, “sal”, “café”: qualquer um acha. Agora imagine “pó branco 2”, “SAL_novo” e “cafe-final”. A comida é a mesma, e ninguém cozinha direito.

```animacao
etiquetas-da-despensa
```

## Um acordo que funciona

| O quê | Como | Exemplo |
| --- | --- | --- |
| Tabela | Minúsculas, plural | `itens_pedido` |
| Coluna | Minúsculas, com `_` | `preco_unitario` |
| Chave primária | `id` | `id` |
| Chave estrangeira | Tabela no singular e `_id` | `cliente_id` |
| Verdadeiro ou falso | Uma afirmação | `ativo`, `aceita_troca` |
| Instante | Termina em `_em` | `criado_em`, `pago_em` |
| Índice | tabela, colunas, `_idx` | `pedidos_cliente_id_idx` |
| Regra | tabela e o que ela garante | `produtos_preco_positivo` |

Plural ou singular? Os dois são bons. **Misturar** é que é ruim.

## Diga a unidade

`peso`: gramas ou quilos? `prazo`: dias ou horas? Prefira `peso_kg`, `prazo_em_dias`, `limite_mb`. Uma sonda espacial já se perdeu porque um time usava uma unidade, e o outro, outra.

## Nomes a evitar

- **`"PedidoItem"`** — com maiúsculas, exige aspas para sempre.
- **`user`, `order`, `group`** — palavras reservadas. Também exigem aspas.
- **`tb_clientes`, `str_nome`** — o prefixo repete o que o banco já sabe.
- **`data`, `valor`, `tipo`** — data de quê? Valor de quê?

## A anotação que não se perde

```sql
COMMENT ON COLUMN produtos.estoque IS 'Unidades disponíveis para venda; não conta as reservadas';

SELECT col_description('produtos'::regclass, 5) AS comentario;
```

| comentario |
| --- |
| Unidades disponíveis para venda; não conta as reservadas |

O comentário mora no banco e aparece no `\d+ produtos` e no DBeaver.

> [!atencao] Projeto que já existe
>
> Se a casa já usa singular e português com inglês, siga a casa. Consistência com o que existe vale mais do que a convenção perfeita em metade das tabelas.
