> [!definicao]
>
> No PostgreSQL, o nível de isolamento decide **quando a foto dos dados é tirada**: uma por **comando** (`READ COMMITTED`, o padrão) ou uma por **transação** (`REPEATABLE READ`).

> [!analogia] O placar do jogo
>
> No primeiro nível, você olha o **placar do estádio** sempre que quer: ele muda. No segundo, você tirou uma **foto do placar** ao chegar e só olha para ela. A foto é coerente do começo ao fim, e fica velha.

```animacao
placar-e-foto
```

## Os níveis que existem de fato

| Você pede | O PostgreSQL faz |
| --- | --- |
| `READ UNCOMMITTED` | O mesmo que `READ COMMITTED` |
| `READ COMMITTED` | Foto por comando. **Padrão** |
| `REPEATABLE READ` | Foto por transação, sem linhas fantasmas |
| `SERIALIZABLE` | A mesma foto, mais um [vigia de conflitos](/conceitos/serializable-no-postgresql) |

## A surpresa do READ COMMITTED

Dois `SELECT` seguidos na mesma transação podem discordar:

```sql Sessão A
BEGIN;
SELECT count(*) FROM pedidos WHERE status = 'pago';
```

| count |
| --- |
| 3 |

```sql Sessão B
UPDATE pedidos SET status = 'pago' WHERE id = 6;
```

```sql Sessão A
SELECT count(*) FROM pedidos WHERE status = 'pago';
```

| count |
| --- |
| 4 |


Num relatório de duas partes, o total não bate com o detalhe. Para isso serve a foto única.

## O erro do REPEATABLE READ

```sql Sessão A
BEGIN ISOLATION LEVEL REPEATABLE READ;
SELECT estoque FROM produtos WHERE id = 1;
```

| estoque |
| --- |
| 12 |

```sql Sessão B
UPDATE produtos SET estoque = estoque - 5 WHERE id = 1;
```

```sql
UPDATE produtos SET estoque = estoque - 1 WHERE id = 1;
```

```text
ERROR: could not serialize access due to concurrent update
```

A sessão A tentou mudar uma linha que, desde a sua foto, **alguém já mudou**. O banco se recusa a gravar por cima do que você não viu.


## O que fazer com o erro 40001

Ele não é defeito: é o banco pedindo para **tentar de novo**, com uma foto nova.

```ts tentar.ts
async function comNovaTentativa<T>(tarefa: () => Promise<T>, vezes = 3): Promise<T> {
  for (let i = 1; ; i++) {
    try {
      return await tarefa(); // abre, executa e confirma a transação inteira
    } catch (erro) {
      const codigo = (erro as { code?: string }).code;
      if (codigo !== "40001" || i === vezes) throw erro;
      await new Promise((r) => setTimeout(r, 50 * 2 ** i * Math.random()));
    }
  }
}
```

Refaça a transação **desde o começo**, inclusive as leituras.

> [!sim] Relatórios
>
> `BEGIN ISOLATION LEVEL REPEATABLE READ READ ONLY;` dá números que batem entre si. Só lendo, esse erro nunca aparece.

> [!atencao] A foto não é no BEGIN
>
> Ela é tirada no **primeiro comando** depois dele. Se importa o instante exato, faça logo a primeira leitura.
