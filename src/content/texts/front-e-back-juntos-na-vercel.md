> [!definicao]
>
> Um **monorepo** é um repositório com mais de um projeto dentro. Na Vercel, você pode publicar cada pasta em **separado** ou as duas **juntas**.

> [!analogia] Duas lojas ou uma loja com balcões
>
> Padaria e café podem ser **duas lojas** na mesma rua, cada uma com sua porta e seu horário. Ou **uma loja** com dois balcões: uma porta só, abre e fecha junto.

```animacao
duas-lojas-ou-balcoes-vercel
```

## Jeito 1: dois projetos

1. Importe o repositório com **Root Directory** `api`. Anote o endereço.
2. Importe **de novo** o mesmo repositório com **Root Directory** `web`.
3. No projeto `web`, crie `VITE_API_URL` com o endereço da API.
4. No projeto `api`, crie `WEB_URL` com o endereço do front.
5. Publique os dois outra vez, para os valores entrarem.

É o jeito mais antigo e estável. Voltar a API não mexe no front.

## Jeito 2: Services, um endereço só

Um `vercel.json` na raiz do repositório descreve as duas partes:

```json vercel.json
{
  "$schema": "https://openapi.vercel.sh/vercel.json",
  "services": {
    "web": { "root": "web/" },
    "api": { "root": "api/", "entrypoint": "server.js" }
  },
  "rewrites": [
    { "source": "/api/(.*)", "destination": { "service": "api" } },
    { "source": "/(.*)", "destination": { "service": "web" } }
  ]
}
```

O pedido chega à API **com o `/api` na frente**. Um arquivo pequeno acerta isso:

```js api/server.js
import express from "express";
import app from "./app.js";

const raiz = express();
raiz.use("/api", app);

export default raiz;
```

Em `vercel dev --local`, os três caminhos responderam:

```text
/api/recados   200 application/json
/api/saude     200 application/json
/sobre         200 text/html
```

No teste, foi preciso declarar o `entrypoint` e ter os pacotes da API instalados. Sem isso, a resposta era "Cannot route to service `api`: it is not running".

## Jeito 3: a pasta api dentro do front

Para duas ou três rotas, crie `web/api/recados.js` como uma [função](/conceitos/vercel-functions). Mesmo projeto, mesmo endereço, nada para configurar além da regra de SPA que deixa `/api` de fora.

## Qual usar

| | Dois projetos | Services | Pasta `api` |
| --- | --- | --- | --- |
| Endereços | Dois | Um | Um |
| CORS | Precisa | Não | Não |
| Voltar atrás | Separado | Junto | Junto |
| Situação | Estável | Beta | Estável |

> [!sim] Mudança que mexe nos dois
>
> Publique primeiro a API, aceitando o formato velho **e** o novo. Depois o front.

> [!nao] Copiar o endereço de um preview para o `VITE_API_URL` de produção
>
> Aquele endereço aponta para uma versão congelada, e pode estar protegido por login.

> [!atencao] Só o que mudou
>
> Em monorepo grande, a Vercel pode pular o build do projeto que não mudou. Procure a opção de ignorar projetos não afetados na configuração.
