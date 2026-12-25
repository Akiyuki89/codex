Uma SPA, depois do build, é só uma pasta com HTML, CSS e JavaScript. Não precisa de Node para ser entregue.

## O Dockerfile

```dockerfile Dockerfile
# syntax=docker/dockerfile:1
FROM node:24-bookworm-slim AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN --mount=type=cache,target=/root/.npm npm ci
COPY . .
RUN npm run build

FROM nginxinc/nginx-unprivileged:stable-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 8080
```

Não há `CMD`: a imagem do Nginx já traz o dela.

## O Nginx

```nginx nginx.conf
server {
  listen 8080;
  root /usr/share/nginx/html;

  location / {
    try_files $uri /index.html;
    add_header Cache-Control "no-cache";
  }

  location /assets/ {
    try_files $uri =404;
    add_header Cache-Control "public, max-age=31536000, immutable";
  }
}
```

- **`try_files $uri /index.html`:** quem recarrega `/pedidos/42` recebe o `index.html`, e o roteador do React resolve.
- **`/assets/`:** o nome tem um hash. Mudou o conteúdo, mudou o nome, então o cache pode durar um ano.

> [!atencao] Variáveis `VITE_`
>
> Como no Next, elas são escritas no JavaScript durante o build. Para uma imagem servir a todos os ambientes, use caminhos relativos ou um `config.js` montado na hora de rodar.

> [!sim] Precisa mesmo de container?
>
> Um site estático vai bem em um bucket com CDN, sem servidor nenhum. O container vale quando o resto da aplicação já está em Docker.
