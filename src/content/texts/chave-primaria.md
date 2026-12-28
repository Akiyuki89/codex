> [!definicao]
>
> A **chave primária** (*primary key*, ou PK) é a coluna que **identifica cada linha**. Duas linhas nunca têm a mesma chave, e nenhuma fica sem.

> [!analogia] O número da matrícula
>
> Na escola há três “João Silva”. Chamar pelo nome dá confusão. A **matrícula** resolve: é de um só, não muda se ele mudar de turma, e ninguém fica sem.

```animacao
tres-joaos
```

## Na prática

```sql
INSERT INTO clientes (id, nome, email) VALUES (1, 'João', 'joao@exemplo.com');
```

```text
ERROR: duplicate key value violates unique constraint "clientes_pkey"
DETAIL: Key (id)=(1) already exists.
```

O número 1 é da Ana. O banco recusou.

A chave primária faz três coisas de uma vez:

- **`UNIQUE`** — não repete.
- **`NOT NULL`** — não falta.
- **Índice** — a busca por ela é rápida, porque o banco cria um [índice](/conceitos/indices) sozinho.

## O que serve de chave?

> [!sim] Um número sem significado
>
> `id` gerado pelo banco. Ninguém tem motivo para mudá-lo.

> [!nao] Um dado da vida real
>
> E-mail muda. Nome repete. Até CPF é corrigido, e estrangeiro pode não ter. Se a chave muda, tudo que aponta para ela quebra.

O dado da vida real ainda pode ser **único**. Só não precisa ser a chave: `email TEXT NOT NULL UNIQUE`.

## Chave composta

Às vezes uma coluna só não basta. No pedido 1 há um Caderno e uma Caneta. No pedido 5 há outro Caderno. O que não se repete é o **par**:

```sql
SELECT pedido_id, produto_id, quantidade
FROM itens_pedido
WHERE pedido_id IN (1, 5)
ORDER BY pedido_id, produto_id;
```

| pedido_id | produto_id | quantidade |
| --- | --- | --- |
| 1 | 1 | 2 |
| 1 | 3 | 5 |
| 5 | 1 | 3 |
| 5 | 6 | 1 |

Por isso a tabela foi criada com `PRIMARY KEY (pedido_id, produto_id)`. Tentar pôr o Caderno duas vezes no pedido 1 dá erro. O certo é aumentar a quantidade.

## Buracos na numeração

Os `id` podem ir de 11 para 13. Se um `INSERT` falha, o número dele é **perdido**, não devolvido. É assim de propósito: devolver obrigaria todo mundo a esperar na fila.

> [!atencao] O id não é contador
>
> Não use o maior `id` para saber quantas linhas há, nem prometa numeração sem buracos com ele. Nota fiscal, que exige sequência, precisa de um controle próprio.
