> [!definicao]
>
> **Colocar no ar** é fazer o servidor rodar numa máquina que não é a sua, sem ninguém olhando. O código é o mesmo. O que muda é em volta: de onde ele recebe visitas, de onde lê os segredos e quem o levanta se cair.

> [!analogia] A receita que viaja
>
> A receita sai perfeita na sua cozinha. Na casa da sua tia, o bolo sola: outro forno, outra farinha, outra xícara. Uma receita que **viaja bem** diz gramas em vez de xícaras e a temperatura exata. O contêiner leva até a xícara junto. E o que é da casa, como a tomada, você pergunta ao chegar.

```animacao
receita-que-viaja-fastify
```

## O endereço em que ele ouve

É o tropeço mais comum. Por padrão, o Fastify ouve só em `localhost`, ou seja, **só atende a própria máquina**. Dentro de um contêiner, a "própria máquina" é o contêiner, e quem está fora recebe *connection refused*:

```ts servidor.ts
import Fastify from 'fastify'

const app = Fastify({ logger: { level: process.env.LOG_LEVEL ?? 'info' } })
app.get('/', async () => 'Padaria no ar')
app.get('/vivo', { logLevel: 'warn' }, async () => 'ok')

await app.listen({
  port: Number(process.env.PORT ?? 3000),
  host: process.env.HOST ?? 'localhost',
})
```

No contêiner, defina `HOST=0.0.0.0`, que quer dizer "todas as redes". Na sua máquina, fique com o padrão: assim ninguém no café acessa o seu servidor de testes.

## O contêiner

```dockerfile Dockerfile
FROM node:26-slim AS dependencias
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev

FROM node:26-slim
WORKDIR /app
ENV NODE_ENV=production HOST=0.0.0.0 PORT=3000
COPY --from=dependencias /app/node_modules ./node_modules
COPY package.json ./
COPY src ./src
USER node
EXPOSE 3000
CMD ["node", "src/servidor.ts"]
```

- **`npm ci`** instala exatamente o que está no `package-lock.json`.
- **`--omit=dev`** deixa de fora o TypeScript e os testes.
- **`USER node`** tira os poderes de administrador. Se alguém invadir o processo, alcança menos.
- **`node src/servidor.ts`** roda o TypeScript direto, porque o Node 26 descarta os tipos sozinho. Se o seu projeto usa `enum` ou *decorators*, compile antes com `tsc` e copie a pasta `dist`.

Ponha `node_modules`, `.env` e `.git` num arquivo `.dockerignore`. Mais em [Dockerfile para Node.js](/conceitos/dockerfile-para-nodejs).

## Sem contêiner

Numa máquina Linux comum, o **systemd** liga o programa na partida e o levanta se cair:

```ini /etc/systemd/system/padaria.service
[Service]
WorkingDirectory=/srv/padaria
ExecStart=/usr/bin/node src/servidor.ts
EnvironmentFile=/etc/padaria.env
User=padaria
Restart=always

[Install]
WantedBy=multi-user.target
```

O `systemctl stop` manda o SIGTERM, e o [encerramento limpo](/conceitos/encerramento-limpo-no-fastify) cuida do resto.

## Quanto dar a ele

A documentação do Fastify sugere, como ponto de partida, **2 vCPU** por instância para a menor demora: uma para o seu código e a outra para a limpeza de memória. Para gastar menos por pedido, 1 basta. Depois, ajuste com o que você [medir](/conceitos/desempenho-no-fastify).

## A lista antes de publicar

| Conferir | Onde |
| --- | --- |
| Segredos no ambiente, e o servidor para se faltar um | [Configuração](/conceitos/configuracao-no-fastify) |
| Log em JSON, com os segredos cobertos | [Logs em produção](/conceitos/logs-em-producao-no-fastify) |
| `/vivo` e `/pronto` respondem | [Saúde](/conceitos/health-check-no-fastify) |
| O SIGTERM termina os pedidos | [Encerramento](/conceitos/encerramento-limpo-no-fastify) |
| `trustProxy` certo | [Proxy](/conceitos/proxy-reverso-no-fastify) |
| Limite de pedidos no login | [Limite](/conceitos/limite-de-requisicoes-no-fastify) |
| Erro 500 sem detalhe interno | [Formato de erro](/conceitos/formato-de-erro-no-fastify) |

> [!nao] A migração do banco e a versão antiga
>
> Durante a troca, as duas versões rodam **juntas**. Se a migração apaga uma coluna que a antiga usa, ela quebra. Primeiro publique o código que não precisa da coluna. Só depois apague.

> [!sim] Volte rápido
>
> Guarde a imagem anterior e saiba o comando de voltar a ela. Diante de um erro em produção, primeiro volte. Depois, com calma, procure a causa.

> [!atencao] Este Dockerfile não foi executado aqui
>
> O servidor desta página rodou de verdade. O Dockerfile, o `padaria.service` e o nginx seguem a documentação oficial, mas não foram testados nesta trilha. Confira na sua máquina antes de confiar.
