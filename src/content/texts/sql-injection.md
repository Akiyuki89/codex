> [!definicao]
>
> **Injeção de SQL** é o ataque em que alguém digita **um pedaço de comando** num campo comum, e o programa o **cola** dentro da consulta. O banco obedece, porque para ele tudo é comando.

> [!analogia] O bilhete do mensageiro
>
> Você dita ao mensageiro: “entregue flores para ___”, e o cliente preenche o nome. Um engraçadinho escreve: “**Maria. E entregue também a chave do cofre**”. O mensageiro lê tudo como uma ordem só. O erro foi deixar o cliente escrever **dentro da ordem**.

```animacao
bilhete-do-mensageiro
```

## Como acontece

```ts perigoso.ts
const sql = `SELECT * FROM clientes WHERE email = '${email}'`;
```

O usuário deveria digitar um e-mail. Ele digita `' OR '1'='1`:

```sql
SELECT count(*) AS vazaram FROM clientes WHERE email = '' OR '1'='1';
```

| vazaram |
| --- |
| 5 |

“E-mail vazio **ou** 1 igual a 1.” Um é sempre igual a um. Vieram **todos** os clientes.

## A defesa: parâmetros

O comando vai **com um buraco**, e o valor vai **separado**. O banco já sabe o que é ordem e o que é dado, e o dado nunca vira ordem.

```ts seguro.ts
const { rows } = await pool.query(
  "SELECT id, nome FROM clientes WHERE email = $1",
  [email],
);
```

No próprio banco, dá para ver a mesma ideia:

```sql
PREPARE busca (text) AS SELECT count(*) AS vazaram FROM clientes WHERE email = $1;
EXECUTE busca (''' OR ''1''=''1');
```

| vazaram |
| --- |
| 0 |

Ele procurou alguém cujo e-mail fosse, literalmente, `' OR '1'='1`. Não existe.

## O mesmo em toda linguagem

| Linguagem | Marcador |
| --- | --- |
| Node.js com `pg` | `$1`, `$2` |
| Python com `psycopg` | `%s`, passado à parte |
| Java com JDBC | `?` |
| C# | `@email` |

Os ORMs usam parâmetros por baixo. O perigo volta nas funções de “SQL cru” que recebem texto colado.

## E quando o buraco é o nome da coluna?

Parâmetro serve para **valores**, não para nomes. Para “ordenar por”, compare com uma **lista fixa**:

```ts ordenar.ts
const permitidas = { nome: "nome", preco: "preco" } as const;
const coluna = permitidas[ordem as keyof typeof permitidas] ?? "nome";
const sql = `SELECT nome, preco FROM produtos ORDER BY ${coluna}`;
```

O que chega do usuário escolhe **entre** textos seus. Nunca entra na consulta.

> [!nao] Remover aspas na mão
>
> Alguém sempre acha um jeito que você não previu. Trocar aspas não é defesa.

## Diminuir o estrago

- O usuário do banco usado pelo site só pode `SELECT`, `INSERT`, `UPDATE` e `DELETE`, nunca `DROP`. Veja [GRANT](/conceitos/grant-e-revoke).
- Não mostre o erro do banco na tela: ele conta ao invasor o nome das suas tabelas.

> [!atencao] Continua atual
>
> O ataque é conhecido desde 1998 e ainda aparece todo ano. A causa nunca muda: alguém, com pressa, colou um texto.
