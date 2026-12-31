> [!definicao]
>
> Este é o caminho completo para um Worker usar um **Postgres**: um banco no computador para desenvolver, a biblioteca `pg`, uma consulta, uma compra com **transação** e a ligação com o banco de produção pelo [Hyperdrive](/conceitos/hyperdrive).

> [!analogia] O telefone da fábrica
>
> A loja vende, e o estoque está na fábrica. O vendedor não vai até lá: ele **liga, pergunta e desliga**. Se ficar com o telefone fora do gancho enquanto o cliente pensa, ninguém mais consegue ligar. A boa ligação é curta e tem tudo anotado antes de discar.

```animacao
telefone-da-fabrica-cloudflare
```

## 1. O banco

```sql banco.sql
CREATE TABLE produtos (id INT PRIMARY KEY, nome TEXT NOT NULL, estoque INT NOT NULL CHECK (estoque >= 0));
CREATE TABLE vendas (id SERIAL PRIMARY KEY, produto_id INT NOT NULL REFERENCES produtos(id), quantidade INT NOT NULL);
INSERT INTO produtos VALUES (1, 'Caneca azul', 3), (2, 'Bule', 0);
```

Aqui ele roda no próprio computador, com o **PGlite**, que é o Postgres compilado para rodar dentro do Node.js. Com o Docker ou um serviço na internet, o resto do artigo não muda.

## 2. O Worker

```js index.js
import { Client } from "pg";

async function comBanco(env, tarefa) {
  const cliente = new Client({ connectionString: env.BANCO.connectionString });
  await cliente.connect();
  try { return await tarefa(cliente); } finally { await cliente.end(); }     // desliga sempre
}

export default {
  async fetch(request, env) {
    if (request.method === "GET")
      return comBanco(env, async (c) => Response.json((await c.query("SELECT * FROM produtos ORDER BY id")).rows));

    const { produto, quantidade } = await request.json();
    if (!Number.isInteger(quantidade) || quantidade < 1) return Response.json({ erro: "quantidade inválida" }, { status: 400 });

    return comBanco(env, async (c) => {
      await c.query("BEGIN");
      const baixa = await c.query(
        "UPDATE produtos SET estoque = estoque - $2 WHERE id = $1 AND estoque >= $2 RETURNING estoque", [produto, quantidade]);
      if (baixa.rowCount === 0) {
        await c.query("ROLLBACK");
        return Response.json({ erro: "sem estoque" }, { status: 409 });
      }
      await c.query("INSERT INTO vendas (produto_id, quantidade) VALUES ($1, $2)", [produto, quantidade]);
      await c.query("COMMIT");
      return Response.json({ sobrou: baixa.rows[0].estoque }, { status: 201 });
    });
  },
};
```

```json wrangler.jsonc
{
  "name": "fabrica",
  "main": "index.js",
  "compatibility_date": "2026-12-01",
  "hyperdrive": [{ "binding": "BANCO", "id": "ID-DO-HYPERDRIVE" }]
}
```

Com esta data de compatibilidade, o Worker já entende as partes do Node.js de que a `pg` precisa.

## 3. Rodar no computador

O Hyperdrive não existe na sua máquina. O Wrangler fala **direto com o banco**, pelo endereço que você puser numa variável. O fim do nome é o nome do binding, `BANCO`:

```bash
export CLOUDFLARE_HYPERDRIVE_LOCAL_CONNECTION_STRING_BANCO="postgres://postgres:postgres@localhost:5432/postgres"
npx wrangler dev
```

```text ver o estoque, comprar 2, comprar mais 2, e conferir
[{"id":1,"nome":"Caneca azul","estoque":3},{"id":2,"nome":"Bule","estoque":0}]
{"sobrou":1}
{"erro":"sem estoque"}
{"erro":"quantidade inválida"}
[{"id":1,"nome":"Caneca azul","estoque":1},{"id":2,"nome":"Bule","estoque":0}]
```

A segunda compra foi recusada **pelo banco**, dentro do `UPDATE`. Conferir antes com um `SELECT` deixaria uma brecha entre a pergunta e a baixa.

## 4. O banco de verdade

Crie um usuário só para o Worker, com o mínimo de permissão:

```sql no banco de produção
CREATE ROLE loja_worker LOGIN PASSWORD 'troque-esta-senha';
GRANT SELECT, UPDATE ON produtos TO loja_worker;
GRANT SELECT, INSERT ON vendas TO loja_worker;
GRANT USAGE ON SEQUENCE vendas_id_seq TO loja_worker;
```

Depois, entregue o endereço ao Hyperdrive e ponha o número no `wrangler.jsonc`:

```bash
npx wrangler hyperdrive create fabrica --connection-string="postgres://loja_worker:SENHA@banco.exemplo.com.br:5432/fabrica?sslmode=require"
npx wrangler deploy
```

O comando fica no histórico do terminal **com a senha**. No painel, em **Storage & databases** → **Hyperdrive**, você digita num formulário.

| O banco está | O que fazer |
| --- | --- |
| Num serviço com endereço público | Só criar o Hyperdrive |
| Atrás de um firewall | Liberar os endereços da Cloudflare, ou usar um túnel |
| Numa rede fechada | [Tunnel](/conceitos/cloudflare-tunnel) ou [Workers VPC](/conceitos/workers-vpc) |

Essas opções são as da documentação de dezembro de 2026.

## Erros que aparecem

| Mensagem | Causa provável |
| --- | --- |
| `Failed to acquire a connection from the pool` | Transações longas demais, ou muita gente ao mesmo tempo |
| `connection_refused` | Firewall, ou o banco está no limite de conexões |
| `password authentication failed` | Usuário ou senha errados no Hyperdrive |
| Funciona aqui e dá erro no ar | O binding aponta para o `id` errado |

> [!nao] Cliente global quebra
>
> É tentador criar o `Client` fora do `fetch` para reaproveitar. No Workers, uma conexão aberta num pedido **não pode ser usada por outro**. Abrir a cada pedido é barato quando o Hyperdrive está no meio.

> [!atencao] A mudança de tabela não vai neste Worker
>
> O usuário acima não cria nem altera tabelas, de propósito. Rode as migrações do seu computador ou do CI, com outro usuário. Se alguém invadir o Worker, não consegue apagar o banco.
