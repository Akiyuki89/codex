> [!definicao]
>
> O **Heroku Postgres** é um banco Postgres cuidado pelo Heroku. Você usa; ele atualiza e mantém no ar.

> [!analogia] A garagem alugada
>
> O carro pode ir e voltar da oficina quantas vezes quiser. As caixas ficam na **garagem alugada**, trancada, em outro prédio. O dyno é o carro; o banco é a garagem.

```animacao
garagem-alugada-heroku
```

## Criar

```bash
heroku addons:create heroku-postgresql:essential-0
heroku config:get DATABASE_URL
```

| Plano | Espaço | Conexões | Preço por mês |
| --- | --- | --- | --- |
| **Essential-0** | 1 GB | 20 | US$ 5 |
| **Essential-1** | 10 GB | 20 | Veja na loja de add-ons |
| **Essential-2** | 32 GB | 40 | Veja na loja de add-ons |

## Ligar a API

A conexão com o banco precisa de SSL. A imagem do Heroku já traz o arquivo com os certificados de confiança:

```js banco.js
import { readFileSync } from "node:fs";
import pg from "pg";

const certificado = process.env.DATABASE_CA;

const banco = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
  max: 5,
  ssl: certificado ? { ca: readFileSync(certificado) } : false,
});

export async function listar() {
  const { rows } = await banco.query("SELECT id, texto FROM recados ORDER BY id");
  return rows;
}
```

```bash
heroku config:set DATABASE_CA=/usr/lib/ssl/certs/ca-certificates.crt
```

Em casa, sem a variável, a conexão segue sem SSL. Lá, ela é cifrada **e** conferida.

Muito tutorial usa `ssl: { rejectUnauthorized: false }`. Funciona, mas aceita qualquer certificado: a conversa vai cifrada, sem conferir com quem.

## Entrar e olhar

```bash
heroku pg:info
heroku pg:psql
```

No `psql`: `\dt` lista as tabelas, e `\q` sai. O comando usa o `psql` do seu computador, então instale o cliente do Postgres.

## Backup

```bash
heroku pg:backups:capture
heroku pg:backups:schedule DATABASE_URL --at '03:00 America/Sao_Paulo'
heroku pg:backups
heroku pg:backups:download
```

A primeira linha faz um agora. A segunda agenda um por dia.

> [!sim] Faça a conta das conexões
>
> 20 conexões divididas por 5 de cada cópia dão 4 dynos, contando o worker e o psql aberto.

> [!nao] Apagar o app para "começar limpo"
>
> O banco vai junto, com os dados.

> [!atencao] "no pg_hba.conf entry... no encryption"
>
> É o banco dizendo que você tentou entrar sem SSL. Falta a parte `ssl` da conexão.
