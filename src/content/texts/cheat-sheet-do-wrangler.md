> [!definicao]
>
> O Wrangler é a ferramenta de terminal dos Workers. Todos os comandos desta página existem na versão **4.177.0**, de dezembro de 2026: conferi a ajuda de cada um. Os que mexem na conta estão aqui pela documentação.

## O dia a dia

```bash
npm create cloudflare@latest       # projeto novo, com perguntas
npx wrangler dev                   # roda no computador, em localhost:8787
npx wrangler types                 # tipos do TypeScript a partir da configuração
npx wrangler deploy --dry-run      # monta e NÃO publica
npx wrangler deploy                # publica
npx wrangler deploy --env teste    # publica no ambiente "teste"
npx wrangler tail                  # registros ao vivo
npx wrangler tail --status error   # só os que falharam
```

## Entrar e conferir

```bash
npx wrangler login       # abre o navegador
npx wrangler whoami      # em qual conta estou?
npx wrangler logout
```

Em automação, nada de login: use a variável `CLOUDFLARE_API_TOKEN`. Veja [GitHub Actions](/conceitos/workers-com-github-actions).

## Versões

```bash
npx wrangler versions upload       # sobe sem pôr no ar
npx wrangler versions list
npx wrangler versions deploy       # escolhe a porcentagem de cada uma
npx wrangler deployments status    # o que está no ar agora
npx wrangler rollback              # volta para a anterior
```

O `rollback` volta o **código**. O banco fica como está. Veja [voltar atrás](/conceitos/voltar-atras-em-workers).

## Segredos

```bash
npx wrangler secret put CHAVE_DO_BANCO     # pergunta o valor
npx wrangler secret list                   # só os nomes
npx wrangler secret delete CHAVE_DO_BANCO
```

No computador, os segredos ficam em `.dev.vars`, que não vai para o Git.

## KV, D1 e R2

```bash
npx wrangler kv namespace create AVISOS
npx wrangler kv key put --binding AVISOS aviso "Fechamos às 18h"
npx wrangler kv key get --binding AVISOS aviso
npx wrangler kv key list --binding AVISOS

npx wrangler d1 create loja
npx wrangler d1 migrations create loja cria-pedidos
npx wrangler d1 migrations apply loja            # no banco local
npx wrangler d1 migrations apply loja --remote   # no de verdade
npx wrangler d1 execute loja --command "SELECT count(*) FROM pedido"
npx wrangler d1 export loja --remote --output copia.sql
npx wrangler d1 time-travel info loja

npx wrangler r2 bucket create fotos
npx wrangler r2 object put fotos/praia.jpg --file praia.jpg
npx wrangler r2 object get fotos/praia.jpg --file volta.jpg
```

> [!nao] Sem `--remote`, você está no seu computador
>
> Nos comandos de KV, D1 e R2, o Wrangler 4 usa a **cópia local** por padrão. "Gravei e não apareceu no site" quase sempre é isto. O contrário é pior: um `DELETE` com `--remote` apaga de verdade. Leia a linha duas vezes.

## Filas, fluxos e o resto

```bash
npx wrangler queues create pedidos
npx wrangler queues pause-delivery pedidos      # segura a entrega
npx wrangler workflows instances list cobranca
npx wrangler workflows instances describe cobranca latest
npx wrangler hyperdrive create meu-banco --connection-string "postgres://..."
npx wrangler vectorize create textos --dimensions 1024 --metric cosine
npx wrangler telemetry status
```

## O arquivo de configuração

```json wrangler.jsonc
{
  "$schema": "node_modules/wrangler/config-schema.json",
  "name": "loja",
  "main": "src/index.js",
  "compatibility_date": "2026-12-15",
  "compatibility_flags": ["nodejs_compat"],

  "vars": { "MOEDA": "BRL" },
  "assets": { "directory": "public", "binding": "ARQUIVOS" },
  "kv_namespaces": [{ "binding": "AVISOS", "id": "ID_DO_KV" }],
  "d1_databases": [{ "binding": "DB", "database_name": "loja", "database_id": "ID_DO_BANCO" }],
  "r2_buckets": [{ "binding": "FOTOS", "bucket_name": "fotos" }],
  "queues": {
    "producers": [{ "binding": "FILA", "queue": "pedidos" }],
    "consumers": [{ "queue": "pedidos", "max_batch_size": 10, "max_retries": 3 }]
  },
  "triggers": { "crons": ["0 9 * * *"] },
  "observability": { "enabled": true },

  "env": {
    "teste": { "vars": { "MOEDA": "BRL" } }
  }
}
```

O próprio Wrangler lê o arquivo e mostra as ligações, sem publicar:

```text wrangler deploy --dry-run
env.AVISOS (ID_DO_KV)  KV Namespace
env.FILA (pedidos)  Queue
env.DB (loja)  D1 Database
env.FOTOS (fotos)  R2 Bucket
env.ARQUIVOS  Assets
env.MOEDA ("BRL")  Environment Variable
```

Ambientes **não herdam** as ligações: o `teste` precisa repetir banco, KV e fila. Veja [ambientes](/conceitos/ambientes-em-workers).

## Quando algo dá errado

| Mensagem ou sintoma | Olhe |
| --- | --- |
| `Address already in use` | Outro `dev` aberto; use `--port 8788` |
| `Authentication error [code: 10000]` | Token sem permissão, ou conta errada no `whoami` |
| `no such table` | Falta aplicar as migrações, local ou remota |
| Mudei e não mudou | Publicou no ambiente certo? É cache? |

> [!atencao] Projeto novo?
>
> Em dezembro de 2026, a Cloudflare recomendava a ferramenta [`cf`](/conceitos/cli-da-cloudflare) para projetos novos. O Wrangler segue mantido, e tudo desta página continua valendo.
