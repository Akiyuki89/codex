> [!definicao]
>
> Mudar do **Pages** para o **Workers** é trocar a **forma de publicar**, e não refazer o site. Os arquivos vão iguais. A configuração ganha outro formato. O código da pasta `functions/` é **compilado** num Worker. O projeto antigo fica no ar até você ter certeza. Os passos seguem o guia da documentação de dezembro de 2026.

> [!analogia] O caderno passado a limpo
>
> O conteúdo é o mesmo, mas o caderno novo tem outra pauta. Você copia página por página e **confere com o antigo ao lado**. Nessa hora aparecem os bilhetinhos colados, que só funcionavam no caderno velho. O antigo vai para a gaveta depois da prova, e não antes.

```animacao
caderno-a-limpo-cloudflare
```

## O projeto antigo

```arvore
site-antigo/
  wrangler.jsonc (tem pages_build_output_dir)
  publico/
    index.html
    404.html
  functions/
    _middleware.js (roda em toda visita)
    api/
      ola.js
```

```js functions/api/ola.js
export function onRequestGet({ env }) {
  return Response.json({ regente: env.REGENTE });
}
```

```js functions/_middleware.js
export async function onRequest({ next }) {
  const resposta = await next();
  const nova = new Response(resposta.body, resposta);
  nova.headers.set("X-Frame-Options", "DENY");
  return nova;
}
```

## 1. A configuração

| Antes, no Pages | Agora, no Workers |
| --- | --- |
| `"pages_build_output_dir": "./publico"` | `"assets": { "directory": "./publico" }` |
| Procura um `404.html` sozinho | `"not_found_handling": "404-page"` |
| Sem `404.html`, age como página única | `"not_found_handling": "single-page-application"` |
| Pasta `functions/` | `"main"` apontando para o código compilado |

```json wrangler.jsonc
{
  "name": "coral",
  "main": "./dist/worker/index.js",
  "compatibility_date": "2026-12-01",
  "vars": { "REGENTE": "Dona Lúcia" },
  "assets": {
    "directory": "./publico",
    "binding": "ASSETS",
    "not_found_handling": "404-page"
  }
}
```

Use a **mesma data de compatibilidade** que o projeto já tinha, para não mudar duas coisas ao mesmo tempo.

## 2. Compilar a pasta functions

```text npx wrangler pages functions build --outdir=./dist/worker/
✨ Compiled Worker successfully
index.js
```

Esse comando é do próprio Wrangler e roda sem conta. Ponha-o no seu build, para o resultado acompanhar cada mudança.

## 3. Comparar

Rodando no computador, com o `wrangler dev`:

```text a página, a API e o cabeçalho do middleware
/         <h1>Coral da cidade</h1>  | 0 cabeçalho de proteção
/api/ola  {"regente":"Dona Lúcia"}  | 1 cabeçalho de proteção
/nada     <h1>Desafinou</h1>  | 1 cabeçalho de proteção
```

Achou a diferença? A página inicial ficou **sem a proteção**. No Pages, o middleware roda antes dos arquivos. No Workers, **o arquivo sai primeiro**, e o seu código nem é chamado. O site abre normal, e ninguém percebe.

O conserto é pedir que o código rode antes:

```json trecho do wrangler.jsonc
{
  "assets": { "directory": "./publico", "binding": "ASSETS", "run_worker_first": true }
}
```

```text o mesmo teste
/         <h1>Coral da cidade</h1>  | 1 cabeçalho de proteção
/api/ola  {"regente":"Dona Lúcia"}  | 1 cabeçalho de proteção
/nada     <h1>Desafinou</h1>  | 1 cabeçalho de proteção
```

Funciona, e cada arquivo passa a contar como pedido. Se o middleware só cola cabeçalhos, há solução melhor: apague-o e use o [arquivo `_headers`](/conceitos/redirects-e-headers-em-workers), que é de graça.

```ramos
O que o seu middleware faz?
Escolha a troca mais barata
Só acrescenta cabeçalhos -> arquivo _headers
Confere login em /painel -> run_worker_first só em /painel e /painel/*
Mexe em toda página -> run_worker_first: true
```

## 4. O Git

1. Ligue o repositório ao [Workers Builds](/conceitos/deploy-pelo-git-na-cloudflare).
2. Desligue os deploys automáticos do projeto Pages.
3. Copie as variáveis. No Workers, as **do build** e as **do código** ficam em lugares separados.
4. Troque os nomes das variáveis que o build lê:

| No Pages | No Workers Builds |
| --- | --- |
| `CF_PAGES` | `WORKERS_CI` |
| `CF_PAGES_BRANCH` | `WORKERS_CI_BRANCH` |
| `CF_PAGES_COMMIT_SHA` | `WORKERS_CI_COMMIT_SHA` |
| `CF_PAGES_URL` | Não existe: crie uma variável sua |

## 5. O domínio, por último

**A troca, com volta garantida**

```fluxo
Publique o Worker e teste no endereço workers.dev
Anote o registro de DNS e os domínios do projeto Pages
Troque: tire o domínio do Pages e ligue no Worker, logo em seguida
Confira página, API, login e formulário
Deixe o projeto Pages parado por alguns dias
Só então apague
```

Entre tirar e ligar pode haver uma pausa curta. Escolha um horário calmo. Os detalhes estão em [domínio próprio em Workers](/conceitos/dominio-proprio-em-workers).

Se o seu domínio tem o DNS em **outra empresa**, pare aqui. O Pages aceita isso, e o Workers não. Primeiro é preciso [trazer o domínio para a Cloudflare](/conceitos/adicionar-dominio-na-cloudflare).

## Outras diferenças que pegam

| Assunto | O que muda |
| --- | --- |
| Endereço local | `wrangler dev` usa a porta 8787; o `pages dev` usava a 8788 |
| `_routes.json` | Não vale mais: vira `run_worker_first`. Apague da pasta do site |
| [Cache Rules](/conceitos/cache-rules) | Não guardam a resposta feita pelo Worker |
| `node_modules` e `.git` | O Pages pulava sozinho; agora liste no `.assetsignore` |
| Framework | Troque a versão do adaptador para a de Workers |

> [!nao] O comando setup se recusa
>
> O `npx wrangler setup` não roda enquanto existir um arquivo com `pages_build_output_dir`. Guarde uma cópia dele fora da pasta e tente de novo.

> [!atencao] Teste os cabeçalhos, e não só a tela
>
> A falha deste artigo não aparece no navegador. Antes de trocar o domínio, rode `curl -sI` nos dois endereços, o antigo e o novo, e **compare linha por linha**.
