> [!definicao]
>
> Publicar em **servidor Node** é levar a pasta `.output` para uma máquina, ligar o `server/index.mjs` e deixá-lo de pé dia e noite.

> [!analogia] O food truck
>
> A comida já sai pronta da cozinha central. No ponto, é preciso **ligar o motor** (o Node), ter alguém que **religue se apagar** (o gerente de processos) e um **balcão na frente**, que recebe as pessoas e passa os pedidos para dentro (o proxy).

```animacao
food-truck-nuxtjs
```

## Ligar

```bash Terminal (outro)
NODE_ENV=production PORT=3000 HOST=127.0.0.1 node .output/server/index.mjs
```

| Variável | Para quê | Padrão |
|---|---|---|
| `NODE_ENV=production` | desliga avisos de desenvolvimento | vazio |
| `PORT` ou `NITRO_PORT` | porta | `3000` |
| `HOST` ou `NITRO_HOST` | quem pode chegar | `0.0.0.0`, qualquer rede |
| `NUXT_APP_BASE_URL` | site dentro de uma subpasta | `/` |

Com `HOST=127.0.0.1` só a própria máquina alcança o Node. É o que se quer quando há um proxy na frente.

## Entregar as chaves

Este é o erro mais comum da primeira publicação: na sua máquina funciona, no servidor a chave está vazia.

```ts nuxt.config.ts
export default defineNuxtConfig({
  runtimeConfig: { chaveDoEmail: '' },
})
```

```ts server/api/saude.get.ts
import { defineHandler, useRuntimeConfig } from 'nuxt/server'

export default defineHandler(() => {
  return { ok: true, temChave: Boolean(useRuntimeConfig().chaveDoEmail) }
})
```

```bash
curl -s http://localhost:3000/api/saude
```

```text Resposta
{"ok":true,"temChave":false}
```

O arquivo `.env` estava ao lado e foi ignorado. Há duas saídas: cadastrar as variáveis no serviço de hospedagem, ou mandar o Node ler um arquivo:

```bash Terminal (outro)
NODE_ENV=production node --env-file=/etc/pousada.env .output/server/index.mjs
```

Agora a mesma rota responde `"temChave":true`.

> [!sim] Diga se existe, não qual é
>
> A rota mostra só `true` ou `false`. Nunca devolva a chave, nem em teste. E deixe o arquivo legível apenas pelo usuário que roda o site.

## Manter ligado

O **PM2** religa o programa quando ele cai e divide o trabalho entre os núcleos da máquina:

```js ecosystem.config.cjs
module.exports = {
  apps: [
    {
      name: 'pousada',
      script: './.output/server/index.mjs',
      exec_mode: 'cluster',
      instances: 'max',
      port: '3000',
      env: { NODE_ENV: 'production', HOST: '127.0.0.1' },
    },
  ],
}
```

```bash
pm2 start ecosystem.config.cjs
pm2 reload pousada
```

O `reload` troca uma cópia por vez, e o site não sai do ar.

> [!sim] Várias cópias, várias memórias
>
> Cada cópia tem a sua. Um `Map`, o cache em memória e o limite de pedidos deixam de ser compartilhados. Guarde isso no [Redis](/conceitos/redis-com-nodejs), usando o [storage do Nitro](/conceitos/storage-no-nitro).

## Com Docker

```dockerfile Dockerfile
FROM node:24-slim AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npx nuxt build

FROM node:24-slim
WORKDIR /app
ENV NODE_ENV=production
COPY --from=build /app/.output ./.output
USER node
EXPOSE 3000
CMD ["node", ".output/server/index.mjs"]
```

A primeira parte cozinha, a segunda recebe só a marmita. A imagem final não leva código-fonte nem ferramentas. Coloque `node_modules`, `.nuxt`, `.output` e `.env` no `.dockerignore`. O passo a passo está em [Dockerfile para Node.js](/conceitos/dockerfile-para-nodejs).

## O balcão da frente

Um proxy como o Nginx recebe na porta 443, com o certificado, e repassa ao Node:

```nginx pousada.conf
server {
  listen 443 ssl;
  server_name pousada.example;

  location / {
    proxy_pass http://127.0.0.1:3000;
    proxy_http_version 1.1;
    proxy_set_header Host $host;
    proxy_set_header X-Forwarded-Proto $scheme;
    proxy_set_header Upgrade $http_upgrade;
    proxy_set_header Connection "upgrade";
  }
}
```

Os cabeçalhos contam ao Nuxt o que a pessoa digitou. Uma página que usa `useRequestURL()` mostra a diferença:

```vue app/pages/endereco.vue
<script setup lang="ts">
const endereco = useRequestURL().href
</script>

<template>
  <p>{{ endereco }}</p>
</template>
```

```bash
curl -s http://localhost:3000/endereco -H 'Host: pousada.example' -H 'X-Forwarded-Proto: https' | grep -o '<p>[^<]*</p>'
```

```text Resposta
<p>https://pousada.example/endereco</p>
```

As linhas `Upgrade` e `Connection` são para o [WebSocket](/conceitos/tempo-real-no-nuxt).

## A ordem de uma entrega

**Uma publicação**

```fluxo
Testes e tipos passam
Build
Liga ao lado da antiga
Rota de saúde responde
Proxy aponta para a nova
Desliga a antiga
```

> [!atencao] Volte em um minuto
>
> Guarde a pasta da versão anterior. Se algo der errado, apontar de volta é mais rápido do que consertar com o site quebrado.
