> [!definicao]
>
> **Troca gradual**, ou *rolling update*, é atualizar uma cópia por vez. Em todo momento, pelo menos uma está atendendo.

> [!analogia] A ponte de duas pistas
>
> Para reformar, fecham **uma pista**. O trânsito fica mais lento, e ninguém volta para casa a nado. Pronta a primeira, abrem e fecham a outra.

```animacao
ponte-de-duas-pistas-mural
```

## O Compose

```yaml compose.yaml
x-api: &api
  image: ${IMAGEM:-mural-api}:${VERSAO:?informe a versão}
  environment:
    VERSAO: ${VERSAO}
    DATABASE_URL: postgres://mural:${SENHA_DO_BANCO}@banco:5432/mural
  healthcheck:
    test: ["CMD", "wget", "-qO-", "http://127.0.0.1:3000/pronto"]
    interval: 2s
    timeout: 3s
    retries: 5
  stop_grace_period: 15s
  restart: unless-stopped
  mem_limit: 256m

services:
  porta:
    image: caddy:2-alpine
    environment:
      DOMINIO: ${DOMINIO}
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./Caddyfile:/etc/caddy/Caddyfile:ro
      - caddy:/data
    restart: unless-stopped

  api-azul:
    <<: *api

  api-verde:
    <<: *api

  banco:
    image: postgres:17-alpine
    environment:
      POSTGRES_USER: mural
      POSTGRES_DB: mural
      POSTGRES_PASSWORD: ${SENHA_DO_BANCO}
    volumes:
      - banco:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U mural"]
      interval: 2s
      retries: 15
    restart: unless-stopped

volumes:
  caddy:
  banco:
```

| Trecho | Para quê |
| --- | --- |
| `x-api: &api` e `<<: *api` | Escreve a API uma vez e usa duas |
| `${VERSAO:?...}` | Sem versão, o comando para. Nada de `latest` |
| `healthcheck` em `/pronto` | O Docker sabe quando a cópia pode receber visita |
| `stop_grace_period: 15s` | Tempo para terminar os pedidos em andamento |

## O Caddy

```text Caddyfile
{$DOMINIO} {
	encode

	reverse_proxy api-azul:3000 api-verde:3000 {
		health_uri /pronto
		health_interval 1s
		health_timeout 2s
		lb_try_duration 5s
		fail_duration 5s
	}
}
```

`lb_try_duration 5s` é o que salva a troca: se a cópia escolhida não atende, o Caddy **tenta a outra** por até cinco segundos antes de desistir.

## O script

```bash publicar.sh
#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")"
nova=${1:?uso: publicar.sh <versão>}
antiga=$(cat versao.txt 2>/dev/null || true)

trocar() {
  VERSAO=$1 docker compose up -d --no-deps --wait --wait-timeout 60 "$2"
}

VERSAO=$nova docker compose up -d --wait banco
VERSAO=$nova docker compose run --rm -T --no-deps api-azul node src/migrar.js

for copia in api-azul api-verde; do
  if ! trocar "$nova" "$copia"; then
    echo "$copia não ficou pronta com $nova." >&2
    if [ -n "$antiga" ]; then
      echo "Voltando para $antiga." >&2
      trocar "$antiga" api-azul
      trocar "$antiga" api-verde
    fi
    exit 1
  fi
done

VERSAO=$nova docker compose up -d --no-deps porta
echo "$nova" > versao.txt
echo "No ar: $nova"
```

```bash
./publicar.sh 2
```

```text
Banco em dia.
No ar: 2
```

## A migração vem antes

Ela roda **uma vez**, com as cópias velhas ainda no ar. Por isso toda migração precisa funcionar com o código velho: criar coluna, sim; apagar ou renomear, só no deploy seguinte.

```js api/src/migrar.js
import { readdir, readFile } from "node:fs/promises";
import pg from "pg";

const TRAVA = 2026;
const pasta = new URL("../migracoes/", import.meta.url);

const banco = new pg.Client({ connectionString: process.env.DATABASE_URL });
await banco.connect();
await banco.query("SELECT pg_advisory_lock($1)", [TRAVA]);
await banco.query("CREATE TABLE IF NOT EXISTS migracoes (nome text PRIMARY KEY)");

const { rows } = await banco.query("SELECT nome FROM migracoes");
const feitas = new Set(rows.map((linha) => linha.nome));

for (const nome of (await readdir(pasta)).sort()) {
  if (feitas.has(nome)) continue;
  const sql = await readFile(new URL(nome, pasta), "utf8");
  await banco.query("BEGIN");
  await banco.query(sql);
  await banco.query("INSERT INTO migracoes VALUES ($1)", [nome]);
  await banco.query("COMMIT");
  console.log(`feita: ${nome}`);
}

console.log("Banco em dia.");
await banco.end();
```

A trava (`pg_advisory_lock`) impede que duas publicações ao mesmo tempo migrem juntas.

## O front, na Netlify

```toml web/netlify.toml
[build]
  command = "npm run build"
  publish = "dist"

[[redirects]]
  from = "/api/*"
  to = "https://api.mural.exemplo.com/:splat"
  status = 200

[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200

[[headers]]
  for = "/assets/*"
  [headers.values]
    Cache-Control = "public, max-age=31536000, immutable"

[[headers]]
  for = "/*"
  [headers.values]
    X-Content-Type-Options = "nosniff"
    Content-Security-Policy = "default-src 'self'; frame-ancestors 'none'"
```

O navegador chama `/api/avisos`, e a Netlify repassa. O endereço do VPS nem aparece no JavaScript. A política de segurança (`Content-Security-Policy`) pode ser curta, porque tudo vem do mesmo lugar.

> [!sim] Dê nome à versão pelo commit
>
> `./publicar.sh $(git rev-parse --short HEAD)`. O `/saude` mostra esse nome.

> [!nao] `docker compose up -d` direto, com a versão nova
>
> O Compose recria as duas cópias juntas, e o cuidado todo vai embora.

> [!atencao] E o próprio Caddy?
>
> Mudou só o `Caddyfile`: `VERSAO=$(cat versao.txt) docker compose exec porta caddy reload --config /etc/caddy/Caddyfile`. A `VERSAO` na frente é obrigatória em todo comando do Compose neste projeto.
