> [!definicao]
>
> A Vercel reconhece um projeto **Express** pelo arquivo de entrada e transforma a API inteira em **uma** função.

> [!analogia] O correio e a porta da frente
>
> O carteiro tenta as portas **sempre na mesma ordem**: portão, porta, garagem. Se no portão tem uma campainha que não toca, ele não vai adivinhar que era para bater na porta.

```animacao
carteiro-e-portas-vercel
```

## Passo a passo

1. Em `vercel.com/new`, importe o repositório.
2. Ponha **Root Directory** em `api`.
3. O preset **Express** aparece sozinho. Não preencha comando de build.
4. Cadastre `WEB_URL` com o endereço do front.
5. **Deploy** e teste:

```bash
curl https://recados-api.vercel.app/recados
```

## O erro que apareceu no teste

O Recados tem dois arquivos: `app.js`, com as rotas, e `index.js`, que abre a porta. Na primeira versão, o `app.js` exportava com nome:

```js api/app.js
export const app = express();
```

Resultado, em todas as rotas:

```text
A server error has occurred

FUNCTION_INVOCATION_FAILED
```

E no log:

```text
Error: Can't detect way to handle request
```

O motivo: a Vercel encontrou o `app.js` **antes** do `index.js`. Ele não abria porta nem exportava nada como padrão. Bastou trocar o final do arquivo:

```js api/app.js
export default app;
```

Depois disso, `/saude` respondeu `{"ok":true}` e `/recados` respondeu a lista.

## A ordem da procura

| Ordem | Na raiz ou em `src/` |
| --- | --- |
| 1 | `app.js`, `app.ts`, `app.mjs` |
| 2 | `index.js`, `index.ts`, `index.mjs` |
| 3 | `server.js`, `server.ts`, `server.mjs` |

## Teste antes, sem conta

```bash
npm install -g vercel
cd api
vercel dev --local
```

O modo `--local` roda sem ligar a pasta a um projeto. Foi com ele que o erro acima apareceu, antes de qualquer deploy.

## E o Fastify?

O caminho é o mesmo: a Vercel reconhece o arquivo que chama `fastify.listen()`. Python com **FastAPI** também é reconhecido.

> [!sim] Um arquivo, um papel
>
> Rotas em `app.js` com `export default`, porta em `index.js`. O mesmo código serve para Vercel, Netlify, Heroku e VPS.

> [!nao] Seguir tutorial antigo com `builds` e `@vercel/node` no `vercel.json`
>
> Era necessário anos atrás. Hoje atrapalha a detecção.

> [!atencao] `express.static` não é o caminho
>
> Arquivos parados vão na pasta `public/`, que a Vercel entrega direto pela CDN, sem acordar a função.
