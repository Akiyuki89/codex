> [!definicao]
>
> Quatro ajustes deixam a API pronta para o Mau, e para qualquer outro lugar que rode contêiner.

> [!analogia] O carro antes da viagem
>
> Pneu, óleo, documento e o **macaco no porta-malas**. A viagem é a mesma com ou sem conferir. A diferença aparece no quilômetro 200.

```animacao
carro-antes-da-viagem-mau
```

## 1. O main.ts

```ts src/main.ts
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.enableCors({ origin: process.env.WEB_URL ?? 'http://localhost:5173' });
  app.enableShutdownHooks();
  await app.listen(process.env.PORT ?? 3000, '0.0.0.0');
}
bootstrap();
```

O `enableShutdownHooks` faz o Nest fechar banco e filas ao receber o sinal de desligar.

## 2. A API do Recados em Nest

```ts src/recados/recados.controller.ts
import { BadRequestException, Body, Controller, Get, Post } from '@nestjs/common';
import { RecadosService } from './recados.service.js';

@Controller()
export class RecadosController {
  constructor(private readonly recados: RecadosService) {}

  @Get('saude')
  saude() {
    return { ok: true };
  }

  @Get('recados')
  listar() {
    return this.recados.listar();
  }

  @Post('recados')
  criar(@Body() corpo: { texto?: string }) {
    const texto = corpo?.texto?.trim();
    if (!texto) throw new BadRequestException('Escreva um texto.');
    return this.recados.criar(texto);
  }
}
```

Com `npm run build` e `node dist/main.js`, ela respondeu:

```text
GET  /saude     200  {"ok":true}
POST /recados   201  {"id":1,"texto":"Oi do Nest"}
POST /recados   400  {"message":"Escreva um texto.","error":"Bad Request","statusCode":400}
```

## 3. O .dockerignore

O Mau cria um sozinho, só com `node_modules`. Crie o seu **antes**:

```text .dockerignore
node_modules
dist
.git
.env
.env.*
test
```

## 4. Um Dockerfile menor (opcional)

O Dockerfile automático copia tudo e instala até as ferramentas de teste. No laboratório, a imagem dele ficou com **706 MB** e rodava como **root**. Este, em duas etapas, ficou com **274 MB** e roda como usuário comum:

```dockerfile Dockerfile
FROM node:24-alpine AS construcao
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build && npm prune --omit=dev

FROM node:24-alpine
RUN apk add --no-cache curl
WORKDIR /app
ENV NODE_ENV=production
COPY --from=construcao /app/package.json ./
COPY --from=construcao /app/node_modules ./node_modules
COPY --from=construcao /app/dist ./dist
USER node
EXPOSE 3000
CMD ["node", "dist/main.js"]
```

O `curl` está ali porque o Dockerfile do Mau também o instala, e a conferência de saúde pode depender dele. A medida de 274 MB foi feita sem o `curl`.

> [!sim] Confira onde nasce o `main.js`
>
> Um `.ts` solto na raiz faz o Nest criar `dist/src/main.js`, e o deploy não acha o arquivo.

> [!nao] Guardar recado em uma lista na memória, como neste exemplo
>
> Com duas cópias, cada uma tem a sua lista. Em produção, use o [banco](/conceitos/bancos-e-filas-no-mau).

> [!atencao] Rode a imagem em casa
>
> `docker build -t recados .` e `docker run -p 3000:3000 recados`. Se responder aí, metade dos problemas já passou.
