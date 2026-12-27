> [!definicao]
>
> O **build** transforma seus `.vue` em HTML, CSS e JavaScript comuns, pequenos e prontos. O resultado é uma **pasta de arquivos**. Publicar é colocá-la num servidor.

> [!analogia] A mudança embalada
>
> Você não leva a casa para o caminhão como ela está. Dobra, tira o ar das roupas, encaixa, **etiqueta** as caixas. Do outro lado, ninguém precisa da sua fita nem da tesoura. O `dist` é o caminhão carregado: sem ferramentas, só o que será usado.

```animacao
caminhao-carregado-vuejs
```

## Gerar

```bash
npm run build
npm run preview
```

```arvore
dist/
├── index.html  # aponta para os arquivos abaixo
├── favicon.ico
└── assets/
    ├── index-D7_v3hgy.js  # o nome muda se o conteúdo mudar
    ├── plantas-D5XeMSd2.js  # carregado só naquela rota
    └── index-BMhOfJk_.css
```

O `preview` serve a pasta na sua máquina, para você testar **o que vai ao ar**. Ele não é um servidor de produção.

## O 404 ao recarregar

Você entra em `/plantas/7` clicando, e funciona. Aperta F5, e vem um **404**. Ao recarregar, o navegador pede ao **servidor** o arquivo `/plantas/7`, que não existe. Quem conhece esse endereço é o Vue Router, dentro do `index.html`.

A cura é dizer ao servidor: não achou o arquivo, **entregue o `index.html`**. No Nginx:

```nginx nginx.conf
server {
  listen 80;
  root /usr/share/nginx/html;

  location / {
    try_files $uri $uri/ /index.html;
  }

  location /assets/ {
    add_header Cache-Control "public, max-age=31536000, immutable";
    try_files $uri =404;
  }

  location = /index.html {
    add_header Cache-Control "no-cache";
  }
}
```

Hospedagens de sites estáticos têm uma opção pronta para isso, em geral chamada de *SPA fallback* ou *rewrite*.

## O cache, em duas regras

- **`assets/`**: o nome traz um código do conteúdo. Mudou o arquivo, mudou o nome. Pode guardar por um ano.
- **`index.html`**: tem sempre o mesmo nome e aponta para os outros. O navegador deve **perguntar** se mudou.

## Variáveis de ambiente

```bash .env.production
VITE_API=https://api.exemplo.com
```

```ts config.ts
export const enderecoDaApi: string = import.meta.env.VITE_API ?? 'http://localhost:8080'
export const emDesenvolvimento: boolean = import.meta.env.DEV
```

- Só entram as que começam com **`VITE_`**, e elas ficam **públicas**, dentro do JavaScript. [Segredos, nunca](/conceitos/seguranca-no-vue).
- O valor é gravado **no build**. Mudou a variável? Gere de novo.

## Num subendereço

Se o site fica em `exemplo.com/loja/`, avise com `base: '/loja/'` no `vite.config.ts` e use `createWebHistory(import.meta.env.BASE_URL)` no roteador.

## Com contêiner

```dockerfile Dockerfile
FROM node:24-slim AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginx:stable-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
```

São duas etapas: a primeira tem o Node e gera a pasta, a segunda leva só o resultado. Veja [Docker](/tecnologias/docker).

> [!atencao] Quem estava com a página aberta
>
> Depois de publicar, uma aba antiga pode pedir um arquivo que já não existe, e a troca de rota falha. Escute `vite:preloadError` na `window` e recarregue a página, ou mantenha os arquivos da versão anterior por alguns dias.
