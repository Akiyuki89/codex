> [!definicao]
>
> O **Express** foi feito para ficar ligado, ouvindo uma porta. Função não tem porta. O pacote **serverless-http** fica no meio e traduz um para o outro.

> [!analogia] O intérprete na reunião
>
> De um lado fala-se japonês; do outro, português. Ninguém reaprende a falar: um **intérprete** no meio traduz cada frase.

```animacao
interprete-na-reuniao-netlify
```

## As pastas

```arvore
recados/
├── netlify.toml
├── package.json          # do front, com as dependências da API
├── index.html
├── src/
├── api/
│   ├── app.js            # o Express, sem listen
│   └── package.json
└── netlify/
    └── functions/
        └── api.js        # o intérprete
```

## O código

```bash
npm install express cors serverless-http
```

```js netlify/functions/api.js
import serverless from "serverless-http";
import app from "../../api/app.js";

export const handler = serverless(app, { basePath: "/api" });
```

O `basePath` tira o `/api` da frente antes de entregar ao Express. Assim as rotas continuam sendo `/recados` e `/saude`.

```json api/package.json
{ "type": "module" }
```

```toml netlify.toml
[build]
  command = "npm run build"
  publish = "dist"

[functions]
  node_bundler = "esbuild"

[[redirects]]
  from = "/api/*"
  to = "/.netlify/functions/api/:splat"
  status = 200

[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200
```

## Teste em casa

```bash
netlify serve
curl localhost:8888/api/recados
curl -X POST localhost:8888/api/recados \
  -H 'content-type: application/json' -d '{"texto":"Via função"}'
```

```text
[{"id":1,"texto":"Oi, mundo!"}]
{"id":2,"texto":"Via função"}
```

## O erro que apareceu no teste

Com `"type": "module"` no `package.json` da **raiz**, ou sem a linha do `esbuild`, a resposta foi:

```text
ReferenceError: module is not defined in ES module scope
```

O empacotador escreveu a função no formato antigo do Node, e o `type: module` mandou ler no novo. A combinação que funcionou: **raiz sem `type`**, `node_bundler = "esbuild"` e o `type: module` só dentro de `api/`.

## Quando o Express não cabe aqui

| Precisa de | Em função? |
| --- | --- |
| Rotas que leem e gravam no banco | Sim |
| WebSocket | Não |
| Trabalho de vários minutos | Só em segundo plano |
| Lista guardada em memória | Não: ela some |

Para esses casos, há o **Netlify Server**, que mantém um processo Node ligado e aceita Express com `app.listen(process.env.PORT)`. Em dezembro de 2026 ele está em acesso antecipado. As outras saídas são [Heroku](/conceitos/deploy-da-api-no-heroku), [Square Cloud](/conceitos/deploy-da-api-na-square-cloud) ou [VPS](/conceitos/o-que-e-um-vps-da-hostinger).

> [!sim] Mantenha app.js separado do listen
>
> Com o aplicativo em um arquivo e a porta em outro, o mesmo código serve para função e para servidor.

> [!nao] Levar um NestJS grande para uma função
>
> A documentação da Netlify não traz guia para NestJS. Ele demora a ligar, e cada partida a frio repete essa espera.

> [!atencao] O recado novo pode sumir
>
> No teste local, o POST ficou guardado porque só havia uma cópia da função. Em produção, o próximo pedido pode cair em outra cópia. O [banco](/conceitos/banco-e-arquivos-na-netlify) resolve.
