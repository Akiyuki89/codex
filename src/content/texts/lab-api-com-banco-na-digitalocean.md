> [!definicao]
>
> Você vai publicar uma **API** pequena, em Node.js, que guarda recados em um [PostgreSQL](/conceitos/postgresql-na-digitalocean). O [App Platform](/conceitos/app-platform) cria o banco, passa o endereço dele para a API e roda a **migração** antes de cada publicação.

## O que você vai montar

```arvore
quiosque-mural/
  .do/
    app.yaml
  api/
    package.json
    banco.js
    migrar.js
    servidor.js
```

## 1. A ligação com o banco

```json api/package.json
{
  "name": "mural",
  "private": true,
  "type": "module",
  "engines": { "node": "24.x" },
  "scripts": {
    "start": "node servidor.js",
    "migrar": "node migrar.js"
  },
  "dependencies": { "pg": "^8.16.0" }
}
```

```js api/banco.js
import pg from "pg";

const url = new URL(process.env.DATABASE_URL);
url.searchParams.delete("sslmode");

export const banco = new pg.Pool({
  connectionString: url.toString(),
  ssl: { ca: process.env.CA_DO_BANCO },
  max: 5,
  connectionTimeoutMillis: 5000,
});
```

O banco usa um certificado assinado pela própria DigitalOcean. Por isso, a API recebe a **autoridade** (`CA_DO_BANCO`) e confere se está falando com o banco certo. O `sslmode` sai do endereço porque a biblioteca `pg` daria preferência a ele. `max: 5` respeita o limite pequeno de conexões do plano.

## 2. A migração

```js api/migrar.js
import { banco } from "./banco.js";

await banco.query(`
  CREATE TABLE IF NOT EXISTS avisos (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    texto TEXT NOT NULL CHECK (length(texto) BETWEEN 1 AND 280),
    criado_em TIMESTAMPTZ NOT NULL DEFAULT now()
  )
`);

console.log("banco em dia");
await banco.end();
```

Rodar duas vezes não estraga nada. Isso é essencial, porque ela roda em **toda** publicação.

## 3. A API

```js api/servidor.js
import http from "node:http";
import { banco } from "./banco.js";

const responder = (res, codigo, corpo) => {
  res.writeHead(codigo, { "content-type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(corpo));
};

async function lerCorpo(req) {
  let texto = "";
  for await (const pedaco of req) {
    texto += pedaco;
    if (texto.length > 10_000) throw new Error("corpo grande demais");
  }
  return JSON.parse(texto);
}

const servidor = http.createServer(async (req, res) => {
  try {
    if (req.url === "/saude") return responder(res, 200, { ok: true });

    if (req.url === "/avisos" && req.method === "GET") {
      const { rows } = await banco.query(
        "SELECT id, texto, criado_em FROM avisos ORDER BY id DESC LIMIT 50",
      );
      return responder(res, 200, rows);
    }

    if (req.url === "/avisos" && req.method === "POST") {
      const corpo = await lerCorpo(req).catch(() => null);
      const texto = typeof corpo?.texto === "string" ? corpo.texto.trim() : "";
      if (texto.length < 1 || texto.length > 280) {
        return responder(res, 400, { erro: "texto deve ter de 1 a 280 letras" });
      }
      const { rows } = await banco.query(
        "INSERT INTO avisos (texto) VALUES ($1) RETURNING id, texto, criado_em",
        [texto],
      );
      return responder(res, 201, rows[0]);
    }

    responder(res, 404, { erro: "não existe" });
  } catch (erro) {
    console.error(JSON.stringify({ nivel: "error", mensagem: erro.message }));
    responder(res, 500, { erro: "algo deu errado" });
  }
});

servidor.listen(process.env.PORT ?? 3000, "0.0.0.0");

process.on("SIGTERM", () => {
  servidor.close(() => banco.end().then(() => process.exit(0)));
});
```

Três detalhes de produção: o valor vai em `$1`, e nunca colado no SQL; o erro de verdade fica no registro, e o visitante vê só uma mensagem curta; no `SIGTERM`, a API termina o que começou antes de sair.

## 4. A receita

```yaml .do/app.yaml
name: quiosque-mural
region: nyc

databases:
  - name: db
    engine: PG
    production: false

jobs:
  - name: migrar
    kind: PRE_DEPLOY
    github:
      repo: ana/quiosque-mural
      branch: main
    source_dir: api
    run_command: npm run migrar
    instance_size_slug: apps-s-1vcpu-0.5gb
    envs:
      - key: DATABASE_URL
        scope: RUN_TIME
        value: ${db.DATABASE_URL}
      - key: CA_DO_BANCO
        scope: RUN_TIME
        value: ${db.CA_CERT}

services:
  - name: api
    github:
      repo: ana/quiosque-mural
      branch: main
      deploy_on_push: true
    source_dir: api
    http_port: 3000
    instance_size_slug: apps-s-1vcpu-0.5gb
    instance_count: 1
    health_check:
      http_path: /saude
    envs:
      - key: DATABASE_URL
        scope: RUN_TIME
        value: ${db.DATABASE_URL}
      - key: CA_DO_BANCO
        scope: RUN_TIME
        value: ${db.CA_CERT}

ingress:
  rules:
    - match:
        path:
          prefix: /api
      component:
        name: api
```

O visitante pede `/api/avisos`, e a API recebe `/avisos`: o prefixo é [cortado no caminho](/conceitos/dominios-e-rede-no-app-platform).

## 5. Publicar

```bash
cd api && npm install && cd ..
printf 'node_modules/\n' > .gitignore
git init -b main && git add . && git commit -m "Mural"
git remote add origin git@github.com:ana/quiosque-mural.git
git push -u origin main

doctl apps spec validate .do/app.yaml
doctl apps create --spec .do/app.yaml --wait
```

Autorize o repositório no painel antes, como no [laboratório 1](/conceitos/lab-site-estatico-na-digitalocean). O `package-lock.json` vai para o Git também.

## 6. Usar

```bash
URL="$(doctl apps get ID_DO_APP --format DefaultIngress --no-header)"
curl -s "$URL/api/avisos"
curl -s -X POST "$URL/api/avisos" \
  -H "content-type: application/json" \
  -d '{"texto": "Hoje tem água de coco em dobro"}'
curl -s "$URL/api/avisos"
```

O primeiro pedido devolve uma lista vazia, `[]`. O último já traz o seu recado.

## 7. Quebrar de propósito

1. Ponha um erro no SQL do `migrar.js` e envie. A migração falha, a publicação para e a versão antiga segue atendendo.
2. Troque `/saude` por `/nada` no `health_check`. Os contêineres novos nunca ficam prontos, e a troca não acontece.
3. Mande um texto vazio. A resposta deve ser `400`, e não `500`.

```bash
doctl apps logs ID_DO_APP api --type run --tail 50
```

## 8. Levar para produção

- Troque o banco de desenvolvimento por um **cluster gerenciado** em `nyc1`, com cópia automática. A região `nyc` do App Platform fala pela rede privada com a [VPC](/conceitos/vpc-na-digitalocean) de `nyc1`.
- Use dois contêineres, em um plano que permita escalar.
- Proteja o `POST`: hoje, qualquer pessoa escreve no mural.

## Limpar

```bash
doctl apps delete ID_DO_APP
```

O banco de desenvolvimento faz parte da app e vai junto.

> [!atencao] A versão antiga convive com a nova
>
> Entre a migração e a troca, o código **velho** roda com a tabela **nova**. Por isso, acrescente colunas antes e apague as antigas só na publicação seguinte. Veja [migrações sem parada](/conceitos/migracoes-sem-parada).
