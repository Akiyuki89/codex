> [!definicao]
>
> **Deploy** é pôr o programa em uma máquina que fica ligada e atende a internet. O código é o mesmo. O que muda é **em volta**: quem cuida do HTTPS, quem reinicia se cair e de onde vêm as senhas.

> [!analogia] O quintal e a serra
>
> Acampar no **quintal** é fácil: choveu, você entra em casa. Na **serra**, a barraca é a mesma, mas ninguém traz o que você esqueceu. Lona, lanterna, água e **alguém que saiba onde você está**. Quem já foi leva uma **lista** e confere antes de sair.

```animacao
quintal-e-serra-express
```

## O caminho até o Express

**Em produção**

```fluxo
A pessoa acessa https://biblioteca.example
O proxy recebe, cuida do HTTPS e comprime
Ele repassa ao Express, na rede interna
O Express responde
```

Você pode montar isso em uma máquina sua, ou usar uma **plataforma** que já entrega o proxy, o HTTPS e o reinício. Para o primeiro projeto, a plataforma poupa muito trabalho.

## A imagem Docker

O Node 26 [roda TypeScript direto](/conceitos/typescript-no-express), então a imagem não precisa de uma etapa de compilação:

```dockerfile Dockerfile
FROM node:26-slim
ENV NODE_ENV=production
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci --omit=dev

COPY src ./src
USER node
EXPOSE 3000
CMD ["node", "src/server.ts"]
```

- **As dependências antes do código**: mudar uma rota não reinstala tudo.
- **`USER node`**: o programa não roda como administrador.
- **`node` direto no `CMD`**: ele recebe o [sinal de encerrar](/conceitos/encerramento-limpo-no-express).

Crie um `.dockerignore` com `node_modules`, `.env` e `.git`. A trilha de Docker mostra a [versão em etapas](/conceitos/dockerfile-para-nodejs).

## O Nginx na frente

```nginx /etc/nginx/conf.d/biblioteca.conf
server {
  listen 443 ssl;
  server_name biblioteca.example;
  # ssl_certificate e ssl_certificate_key vão aqui

  client_max_body_size 5m;

  location / {
    proxy_pass http://127.0.0.1:3000;
    proxy_http_version 1.1;
    proxy_set_header Host $host;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
    proxy_set_header X-Forwarded-Host $host;
  }
}
```

Do lado do Express, diga em quem confiar e escute só na própria máquina:

```ts src/server.ts
import express from 'express'

const app = express()
app.set('trust proxy', 'loopback')

app.get('/', (req, res) => {
  res.json({ ip: req.ip, seguro: req.secure })
})

app.listen(Number(process.env.PORT ?? 3000), '127.0.0.1')
```

Em um **contêiner**, troque o `127.0.0.1` por `0.0.0.0`, ou ninguém de fora dele alcança o Express. Ajuste também o [`trust proxy`](/conceitos/trust-proxy-no-express), porque o proxy deixa de ser a própria máquina.

Para [WebSocket](/conceitos/websocket-no-express), o Nginx precisa de mais dois cabeçalhos, mostrados em [Nginx como proxy reverso](/conceitos/nginx-como-proxy-reverso).

## Quem levanta o processo

| Onde roda | Quem reinicia |
| --- | --- |
| Máquina própria | [systemd](/conceitos/systemd-e-servicos), com `Restart=on-failure`, ou o PM2 |
| Docker | `--restart unless-stopped` |
| Kubernetes e plataformas | Elas mesmas, pelo [health check](/conceitos/encerramento-limpo-no-express) |

## A lista antes de publicar

- [ ] `NODE_ENV=production`
- [ ] Segredos no [ambiente](/conceitos/configuracao-no-express), e o programa se recusa a subir sem eles
- [ ] HTTPS, e cookies com `secure`
- [ ] [Helmet](/conceitos/helmet-no-express), [limite de requisições](/conceitos/limite-de-requisicoes-no-express) e `trust proxy` certo
- [ ] `/vivo`, `/pronto` e encerramento limpo
- [ ] [Logs](/conceitos/logs-no-express) que você sabe onde ler
- [ ] Migrações do [banco](/conceitos/drizzle-no-express) rodam antes da versão nova
- [ ] Cópia de segurança do banco, **testada**: alguém já restaurou uma
- [ ] `npm audit` sem nada grave

> [!nao] Migrar o banco quando o servidor sobe
>
> Com quatro processos, as quatro migrações começam juntas. Rode **uma vez**, como um passo separado da publicação. E prefira mudanças que [a versão antiga também aguenta](/conceitos/migracoes-sem-parada).

> [!atencao] Saber voltar vale mais que saber publicar
>
> Antes da primeira publicação, treine a volta para a versão anterior. No dia do problema, você não vai querer descobrir o comando. Veja as [estratégias de deploy](/conceitos/estrategias-de-deploy).
