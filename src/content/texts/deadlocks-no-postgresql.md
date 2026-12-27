> [!definicao]
>
> Um **deadlock** (impasse) é quando duas transações esperam **uma pela outra**. Nenhuma pode andar. O PostgreSQL percebe o nó e **cancela** uma delas.

> [!analogia] A faca e o garfo
>
> Dois irmãos, uma faca e um garfo. Um pega a **faca** e espera o garfo. O outro pega o **garfo** e espera a faca. Ninguém come. Se a regra fosse “pegue **primeiro a faca**”, um comeria, depois o outro.

```animacao
faca-e-garfo
```

## O nó

```sql Sessão A
BEGIN;
UPDATE produtos SET estoque = estoque - 1 WHERE id = 1;
```

```sql Sessão B
BEGIN;
UPDATE produtos SET estoque = estoque - 1 WHERE id = 2;
```

Agora cada um pede a linha do outro:

```sql Sessão A
UPDATE produtos SET estoque = estoque - 1 WHERE id = 2;   -- espera a B
```

```sql Sessão B
UPDATE produtos SET estoque = estoque - 1 WHERE id = 1;   -- espera a A: nó!
```

Um segundo depois, uma das duas recebe:

```text
ERROR:  deadlock detected
DETAIL:  Process 512 waits for ShareLock on transaction 780; blocked by process 498.
Process 498 waits for ShareLock on transaction 781; blocked by process 512.
HINT:  See server log for query details.
```

A outra segue como se nada fosse.


## Evitar

> [!sim] Sempre na mesma ordem
>
> Ordene os ids antes de alterar. Quem chega depois espera no **primeiro** item, sem segurar nada que o outro queira.

```ts baixar-estoque.ts
const itens = [...carrinho].sort((a, b) => a.produtoId - b.produtoId);
for (const item of itens) {
  await tx.query("UPDATE produtos SET estoque = estoque - $1 WHERE id = $2", [
    item.quantidade,
    item.produtoId,
  ]);
}
```

- **Transações curtas** — menos tempo segurando, menos chance de nó.
- **Um `UPDATE` só** para várias linhas ajuda, mas não garante a ordem. Trave antes com `SELECT ... ORDER BY id FOR UPDATE`.

## Quando acontecer mesmo assim

O código do erro é `40P01`. Repita a transação inteira, como no [40001](/conceitos/niveis-de-isolamento-no-postgresql). Um deadlock por semana é vida normal. Dez por minuto é ordem errada em algum lugar.

> [!atencao] Leia o log do servidor
>
> O cliente só recebe números de processo. As **duas consultas** envolvidas aparecem completas no log do banco, e é ali que você descobre quem trocou a ordem.
