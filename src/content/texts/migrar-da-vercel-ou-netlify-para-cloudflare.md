> [!definicao]
>
> **Vercel** e **Netlify** publicam sites a partir do Git, como o Workers. A mudança tem três partes: **o site** (arquivos e páginas), **os extras** (tarefas, banco, imagens, variáveis) e **o domínio**. O site costuma ser a parte rápida. Os extras é que tomam tempo.

> [!analogia] Trocar de banco sem perder o salário
>
> Você abre a conta nova e testa com um valor pequeno. Depois passa a conta de luz, a do telefone e o cartão, **uma por uma**, com a lista na mão. Só avisa a empresa no fim. E a conta antiga fica aberta mais um mês, para o caso de algum débito esquecido.

```animacao
troca-de-banco-cloudflare
```

## Primeiro, a lista

Abra o painel antigo e anote. A tabela traz a peça equivalente, segundo a documentação de dezembro de 2026:

| Você usa | Na Vercel | Na Netlify | Na Cloudflare |
| --- | --- | --- | --- |
| Publicar pelo Git | Git Integration | Continuous Deployment | [Workers Builds](/conceitos/deploy-pelo-git-na-cloudflare) |
| Código no servidor | Functions | Functions | O próprio [Worker](/conceitos/o-que-e-um-worker) |
| Tarefa com horário | Cron Jobs | Scheduled Functions | [Cron Triggers](/conceitos/cron-em-workers) |
| Guardar arquivos | Blob | Blobs | [R2](/conceitos/r2-da-cloudflare) |
| Configuração lida na borda | Edge Config | | [Workers KV](/conceitos/workers-kv) |
| Banco Postgres | Postgres | | O mesmo banco, pelo [Hyperdrive](/conceitos/hyperdrive) |
| Trocar tamanho de imagem | Image Optimization | Image CDN | [Cloudflare Images](/conceitos/cloudflare-images) |
| Medir visitas | Analytics | Analytics | [Web Analytics](/conceitos/web-analytics-da-cloudflare) |
| Receber formulário | | Forms | Um Worker com [Turnstile](/conceitos/turnstile) |

O **banco não precisa mudar** no mesmo dia. Trocar o endereço do site e o banco de uma vez dobra o que pode dar errado.

## Site de arquivos: a parte rápida

Pegue no painel antigo o **comando de build** e a **pasta de saída**. Eles cabem num `wrangler.jsonc`:

```json wrangler.jsonc
{
  "name": "floricultura",
  "compatibility_date": "2026-12-01",
  "assets": { "directory": "./dist", "not_found_handling": "404-page" }
}
```

Se for uma aplicação de página única, use `"single-page-application"`. Com framework, siga o guia do [Next.js](/conceitos/nextjs-na-cloudflare) ou do [Astro, Nuxt e SvelteKit](/conceitos/astro-nuxt-e-sveltekit-na-cloudflare).

## As regras do vercel.json

Na Vercel, redirecionamentos e cabeçalhos ficam num JSON:

```json vercel.json
{
  "redirects": [
    { "source": "/rosas", "destination": "/flores/rosas", "permanent": true },
    { "source": "/blog/:caminho*", "destination": "/dicas/:caminho*", "permanent": false },
    { "source": "/", "destination": "/pt", "has": [{ "type": "header", "key": "accept-language" }] }
  ],
  "headers": [
    { "source": "/(.*)", "headers": [{ "key": "X-Frame-Options", "value": "DENY" }] },
    { "source": "/assets/(.*)", "headers": [{ "key": "Cache-Control", "value": "public, max-age=31536000, immutable" }] }
  ]
}
```

Este programa converte o que dá e **avisa o que não dá**:

```js converter.mjs
import { readFileSync, writeFileSync } from "node:fs";

const v = JSON.parse(readFileSync("vercel.json", "utf8"));
const origem = (s) => s.replace(/\(\.\*\)|:\w+\*/g, "*");
const destino = (s) => s.replace(/\$1|:\w+\*/g, ":splat");

const linhas = [], blocos = [];
for (const r of v.redirects ?? []) {
  if (r.has || r.missing) { console.log(`à mão: ${r.source} depende de uma condição`); continue; }
  linhas.push(`${origem(r.source)} ${destino(r.destination)} ${r.statusCode ?? (r.permanent ? 308 : 307)}`);
}
for (const h of v.headers ?? []) {
  if (h.has || h.missing) { console.log(`à mão: cabeçalhos de ${h.source}`); continue; }
  blocos.push([origem(h.source), ...h.headers.map((c) => `  ${c.key}: ${c.value}`)].join("\n"));
}
writeFileSync("dist/_redirects", linhas.join("\n") + "\n");
writeFileSync("dist/_headers", blocos.join("\n\n") + "\n");
console.log(`${linhas.length} redirecionamentos e ${blocos.length} blocos de cabeçalhos`);
```

```text node converter.mjs, e os dois arquivos criados
à mão: / depende de uma condição
2 redirecionamentos e 2 blocos de cabeçalhos

--- _redirects
/rosas /flores/rosas 308
/blog/* /dicas/:splat 307

--- _headers
/*
  X-Frame-Options: DENY

/assets/*
  Cache-Control: public, max-age=31536000, immutable
```

A conversão não vale nada sem prova. O mesmo site, no `wrangler dev`:

```text conferindo no computador
/rosas                308 -> /flores/rosas
/blog/regar           307 -> /dicas/regar
/assets/app-9f8e.js   Cache-Control: public, max-age=31536000, immutable
```

A regra do idioma ficou para você: decisão que depende do cabeçalho pede código no [Worker](/conceitos/rotas-em-workers).

## Vindo da Netlify

A Netlify usa os **mesmos nomes de arquivo**, e boa parte passa sem mudança. Três coisas não passam. Veja o que o Wrangler diz de um `_redirects` comum por lá:

```text _redirects da Netlify
/api/*    https://api.exemplo.com.br/:splat  200
/loja     /shop   301  Country=us
/*        /index.html   200
```

```text avisos do npx wrangler dev
Found 3 invalid redirect rules:
▶︎ Proxy (200) redirects can only point to relative paths. Got https://api.exemplo.com.br/:splat
    at dist/_redirects:1 | /api/*    https://api.exemplo.com.br/:splat  200
▶︎ Expected exactly 2 or 3 whitespace-separated tokens. Got 4.
    at dist/_redirects:2 | /loja     /shop   301  Country=us
▶︎ Infinite loop detected in this rule and has been ignored. This will cause a redirect to strip `.html` or `/index` and end up triggering this rule again. Please fix or remove this rule to silence this warning.
    at dist/_redirects:3 | /*        /index.html   200
```

| Linha | O que fazer |
| --- | --- |
| Repassar `/api/*` para outro servidor | Um Worker com `fetch`, ou uma rota só para a API |
| Redirecionar por país | Código no Worker, com `request.cf.country` |
| `/* /index.html 200` | Apague e use `"not_found_handling": "single-page-application"` |

## Variáveis e segredos

| Tipo | Exemplo | Para onde vai |
| --- | --- | --- |
| Pública, usada no build | `VITE_`, `NEXT_PUBLIC_`, `PUBLIC_` | Variáveis do build, no Workers Builds |
| Configuração do servidor | endereço de uma API | `vars`, no `wrangler.jsonc` |
| Segredo | chave de pagamento | `npx wrangler secret put` |

A Vercel **não devolve** o valor de variável marcada como sensível. Busque na fonte ou, melhor, aproveite e **gere uma chave nova**. Se exportar para um arquivo, apague-o depois e nunca o deixe no Git.

## O domínio, sem derrubar

**Ordem da troca**

```fluxo
Publique o Worker e teste no workers.dev, com o site antigo no ar
Baixe o TTL dos registros de DNS, um dia antes
Traga o domínio para a Cloudflare, com os registros iguais aos de hoje
Troque os nameservers e espere o domínio ficar ativo
Ligue o Custom Domain no Worker: é aqui que as visitas mudam de lado
Confira tudo e só depois tire o domínio da conta antiga
```

Note que são **duas mudanças separadas**. Primeiro o DNS muda de casa, e o site continua na Vercel ou na Netlify. Dias depois, o endereço passa a apontar para o Worker. Veja [entrar na Cloudflare sem derrubar o site](/conceitos/entrar-na-cloudflare-sem-derrubar).

## Diferenças que surpreendem

| Assunto | O que muda |
| --- | --- |
| Arquivos com código no nome | A Vercel guardava por um ano sozinha. Aqui, escreva no `_headers` |
| Motor | O código roda no `workerd`, e não no Node.js inteiro. Veja [o que funciona](/conceitos/nodejs-em-workers) |
| Página refeita de tempos em tempos (ISR) | Depende do framework, com um cache da Cloudflare |

> [!nao] Vale a pena mudar?
>
> Nem sempre. Se o site está bem e a conta cabe no bolso, a mudança custa horas e traz risco. Os bons motivos são **preço com muito tráfego**, um produto que só existe do outro lado ou ter tudo num lugar só. Faça a conta com os seus números.

> [!atencao] Tarefa com horário roda em dobro
>
> Com os dois lados no ar, o lembrete das 8h pode sair **duas vezes**: um da Vercel e um da Cloudflare. Antes de ligar a tarefa nova, desligue a antiga. O mesmo vale para o aviso de pagamento que chega de fora.
