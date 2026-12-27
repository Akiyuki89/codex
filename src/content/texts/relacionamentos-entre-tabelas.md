> [!definicao]
>
> Um **relacionamento** diz quantas linhas de uma tabela se ligam a quantas de outra: **um para um**, **um para muitos** ou **muitos para muitos**.

> [!analogia] Mãe, irmãos e amigos
>
> Uma mãe tem **vários** filhos, e cada filho tem **uma** mãe: um para muitos. Você tem **vários** amigos, e cada amigo tem **vários** amigos: muitos para muitos. Você tem **um** RG, e ele é só seu: um para um.

```animacao
mae-amigos-rg
```

## Como descobrir qual é

Faça **duas** perguntas, uma em cada sentido:

1. Um cliente pode ter vários pedidos? **Sim.**
2. Um pedido pode ter vários clientes? **Não.**

Um “sim” e um “não” dão **um para muitos**. Dois “sim”, **muitos para muitos**. Dois “não”, **um para um**.

## Um para muitos (1:N)

É o mais comum. A chave estrangeira mora do lado de **muitos**: o pedido diz de quem é.

```sql
SELECT id AS pedido, cliente_id FROM pedidos ORDER BY cliente_id, id;
```

| pedido | cliente_id |
| --- | --- |
| 1 | 1 |
| 3 | 1 |
| 6 | 1 |
| 2 | 2 |
| 5 | 2 |
| 4 | 3 |

Por que não o contrário? Porque a Ana teria de guardar uma **lista** de pedidos numa célula só, e célula guarda um valor.

## Muitos para muitos (N:N)

Um pedido tem vários produtos. Um produto está em vários pedidos. Nenhum dos lados consegue guardar a lista, e a solução é uma **tabela no meio**:

```ramos
itens_pedido
pedido_id, aponta para pedidos
produto_id, aponta para produtos
quantidade, só faz sentido aqui
```

```sql
SELECT pedido_id, produto_id, quantidade
FROM itens_pedido
WHERE produto_id = 1;
```

| pedido_id | produto_id | quantidade |
| --- | --- | --- |
| 1 | 1 | 2 |
| 5 | 1 | 3 |

A tabela do meio também guarda o que é **da ligação**: a quantidade não é do produto nem do pedido. É de “este produto **neste** pedido”.

## Um para um (1:1)

A chave estrangeira leva um `UNIQUE`, e assim não há dois:

```sql
CREATE TABLE enderecos_de_entrega (
  cliente_id INTEGER PRIMARY KEY REFERENCES clientes (id),
  rua TEXT NOT NULL,
  cep TEXT NOT NULL
);
```

Aqui a própria chave primária é a estrangeira. Se é um para um, por que não pôr na mesma tabela? Muitas vezes, deve. Separe quando:

- é **opcional** para quase todo mundo;
- é **sigiloso** e merece outra permissão;
- é **grande** e raramente lido.

## Uma tabela ligada a ela mesma

A chave também pode apontar para a própria tabela: o funcionário aponta para o chefe, que é outro funcionário.

```sql
SELECT id, nome, chefe_id FROM funcionarios ORDER BY id LIMIT 4;
```

| id | nome | chefe_id |
| --- | --- | --- |
| 1 | Rita | NULL |
| 2 | Leo | 1 |
| 3 | Nina | 1 |
| 4 | Otto | 2 |

Para ler essa árvore, veja [self join](/conceitos/cross-join-e-self-join) e [CTE recursiva](/conceitos/cte-recursiva).

> [!nao] Listas dentro da célula
>
> `produtos_comprados = '1,3,7'`. Não dá para ligar, contar, nem impedir um produto que não existe. Se apareceu uma vírgula separando ids, falta uma tabela.
