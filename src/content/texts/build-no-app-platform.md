> [!definicao]
>
> **Build** é transformar o seu código em uma **imagem de contêiner**, o pacote que roda. O App Platform faz isso de dois jeitos: com um **buildpack**, que adivinha a receita, ou com o **Dockerfile** que você escreveu.

> [!analogia] A costureira e o molde
>
> Você leva o tecido. Uma costureira experiente **olha** e já sabe: “isto é uma camisa, faço assim”. Esse é o buildpack. Se você quer uma camisa com três mangas, leva o **molde** desenhado, e ela segue o papel. Esse é o Dockerfile.

```animacao
costureira-e-molde-digitalocean
```

## Como a plataforma decide

```ramos
Tem Dockerfile na pasta?
  Sim
    Usa o Dockerfile
  Não
    Tem package.json, requirements.txt, go.mod...?
      Sim
        Usa o buildpack daquela linguagem
      Não
        O build falha: linguagem não reconhecida
```

Há buildpacks para Node.js, Bun, Python, Go, PHP, Ruby, Rust, .NET e Hugo.

## Fixe a versão

Sem versão declarada, o buildpack escolhe uma, e ela muda com o tempo.

```json package.json
{
  "name": "quiosque-api",
  "type": "module",
  "engines": { "node": "24.x" },
  "scripts": {
    "build": "tsc",
    "start": "node dist/servidor.js"
  }
}
```

No buildpack de Node, `build` roda na construção, e `start` na execução. Para trocar, use `build_command` e `run_command` no [app spec](/conceitos/app-spec).

## Com Dockerfile

```dockerfile api/Dockerfile
FROM node:24-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build && npm prune --omit=dev

FROM node:24-alpine
WORKDIR /app
ENV NODE_ENV=production
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist
COPY package.json ./
USER node
EXPOSE 3000
CMD ["node", "dist/servidor.js"]
```

```yaml trecho do app spec
services:
  - name: api
    source_dir: api
    dockerfile_path: api/Dockerfile
    http_port: 3000
```

## O programa precisa atender

```js servidor.js
import { createServer } from "node:http";

const porta = Number(process.env.PORT ?? 3000);

createServer((pedido, resposta) => {
  resposta.setHeader("content-type", "application/json");
  resposta.end(JSON.stringify({ ok: true }));
}).listen(porta, "0.0.0.0");
```

`localhost` só aceita visita de dentro do próprio contêiner. Com ele, o teste de saúde nunca passa.

## Quando o build falha

| Mensagem ou sinal | Causa comum |
| --- | --- |
| Linguagem não detectada | `source_dir` aponta para a pasta errada |
| Módulo não encontrado | O arquivo de travas (`package-lock.json`) não foi para o Git |
| Funciona no Mac e falha aqui | `Foto.png` e `foto.png` são arquivos diferentes no Linux |
| Passou do tempo | Mais de uma hora: construa fora e envie a imagem |
| Memória esgotada | Projeto grande demais para o build |

Para testar no seu computador, com Docker instalado:

```bash
doctl app dev build api
```

> [!sim] Imagem pequena sobe rápido
>
> A documentação recomenda menos de 1 GiB e avisa que acima de 2 GiB os problemas são prováveis. O build em duas etapas, como o de cima, já corta a maior parte.

> [!nao] Depender do banco no build
>
> Com [fontes confiáveis](/conceitos/conectar-ao-banco-na-digitalocean) ligadas, o build não consegue falar com o banco. Migração vai em uma [tarefa](/conceitos/jobs-e-workers-no-app-platform), não no `build_command`.

> [!atencao] Variável de execução não existe no build
>
> Se o seu site em React lê `VITE_API_URL`, o valor é **gravado** nos arquivos durante o build. Uma variável só com escopo `RUN_TIME` chega tarde, e o site sai com `undefined`.
