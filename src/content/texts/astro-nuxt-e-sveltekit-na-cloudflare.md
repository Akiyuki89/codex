> [!definicao]
>
> **Astro**, **Nuxt** e **SvelteKit** sabem fazer página de dois jeitos: **pronta**, montada uma vez no build, ou **na hora**, montada a cada visita. As prontas viram arquivos. As da hora precisam de um servidor, e na Cloudflare esse servidor é um Worker. Quem liga um ao outro é o **adaptador**.

> [!analogia] O bufê e a cozinha
>
> No bufê, a comida **já está pronta** e cada um se serve sem esperar. O omelete é diferente: o cozinheiro faz **na sua frente**, com o recheio que você pediu. Restaurante esperto põe no bufê tudo o que é igual para todos e deixa o cozinheiro só para o omelete.

```animacao
bufe-e-omelete-cloudflare
```

## Pronta ou na hora

```ramos
Como esta página deve ser feita?
Pergunte: ela é igual para todo mundo?
Artigo, página institucional, lista de produtos -> pronta, no build
Muda algumas vezes por dia -> pronta, com novo build a cada mudança
Carrinho, painel, resultado de busca -> na hora
Quase toda igual, com o nome de quem entrou -> pronta, e o nome vem depois por JavaScript
```

| | Pronta | Na hora |
| --- | --- | --- |
| Quando é montada | No build | A cada visita |
| Custo na Cloudflare | De graça | Um pedido do Worker |
| Precisa de adaptador | Não | **Sim** |
| Conteúdo novo aparece | No próximo deploy | Imediatamente |

## Um blog em Astro, só com páginas prontas

```text src/pages/receitas/[nome].astro
---
export function getStaticPaths() {
  return ["pao-de-queijo", "cafe-coado"].map((nome) => ({ params: { nome } }));
}
const { nome } = Astro.params;
---
<h1>{nome}</h1>
```

A função `getStaticPaths` diz **quais** endereços montar. O build transforma cada um num arquivo:

```text npm run build e a pasta gerada
output: "static"
3 page(s) built
dist/index.html
dist/receitas/cafe-coado/index.html
dist/receitas/pao-de-queijo/index.html
```

Três arquivos, nenhum servidor. A configuração é a mesma de [qualquer site estático](/conceitos/site-estatico-em-workers):

```json wrangler.jsonc
{
  "name": "blog-de-receitas",
  "compatibility_date": "2026-12-01",
  "assets": { "directory": "./dist", "not_found_handling": "404-page" }
}
```

```text o blog no wrangler dev, no computador
<h1>cafe-coado</h1>
receita que não existe: 404
```

## Quando uma página precisa do servidor

No Astro, cada página diz de que lado está, com uma linha no topo:

| Configuração geral | Página comum sai | A exceção se marca com |
| --- | --- | --- |
| `output: "static"`, o padrão do Astro | Pronta | `export const prerender = false` |
| `output: "server"`, que o adaptador liga | **Na hora** | `export const prerender = true` |

A partir da primeira página feita na hora, o build exige o adaptador. Estas são as peças, segundo a documentação de dezembro de 2026:

| | Peça | Código gerado | Pasta de arquivos |
| --- | --- | --- | --- |
| Astro | `@astrojs/cloudflare` | `dist/_worker.js/index.js` | `./dist` |
| Nuxt | preset `cloudflare_module`, já embutido | `.output/server/index.mjs` | `.output/public` |
| SvelteKit | `@sveltejs/adapter-cloudflare` | `.svelte-kit/cloudflare/_worker.js` | `.svelte-kit/cloudflare` |

Os caminhos mudam entre versões. Prefira deixar a ferramenta preencher, como a seguir.

## O Wrangler instala a peça

Num projeto sem `wrangler.jsonc`, ele reconhece o framework. Aqui está o mesmo blog, antes da configuração:

```text npx wrangler setup --dry-run
Detected Project Settings:
 - Worker Name: blog-de-receitas
 - Framework: Astro
 - Build Command: npm run build
 - Output Directory: dist
📦 Install packages:
 - wrangler (devDependency)
📝 Update package.json scripts:
 - "deploy": "npm run build && wrangler deploy"
 - "preview": "npm run build && wrangler dev"
🛠️  Configuring project for Astro with "astro add cloudflare"
```

A última linha é a que importa: ele chamaria o **`astro add cloudflare`**, o comando oficial do próprio Astro. Este blog não precisa dele, porque só tem página pronta. No SvelteKit, chama o `sv add`. No Nuxt, ajusta o preset.

Para começar do zero, a documentação usa o criador de projetos:

```bash
npm create cloudflare@latest -- meu-blog --framework=astro
npm create cloudflare@latest -- meu-painel --framework=nuxt
npm create cloudflare@latest -- minha-loja --framework=svelte
```

## Banco e segredos

Dentro da página feita na hora, os [bindings](/conceitos/bindings-dos-workers) aparecem num lugar diferente em cada um:

| | Onde fica o `env` |
| --- | --- |
| Astro | `import { env } from "cloudflare:workers"` |
| Nuxt | `event.context.cloudflare.env`, nas rotas do servidor |
| SvelteKit | `platform.env`, no `load` e nas rotas |

Página **pronta** não tem `env` de produção. Ela foi montada no build, muito antes da visita.

> [!nao] SvelteKit e o "Types file not found"
>
> A documentação avisa: no primeiro deploy de um projeto SvelteKit que já existia, pode aparecer *Types file not found at worker-configuration.d.ts*. Rode `npx wrangler types` uma vez e publique de novo.

> [!atencao] O adaptador muda o site inteiro
>
> Segundo a documentação, `astro add cloudflare` deixa **todas as páginas feitas na hora**. Num blog, cada artigo vira um pedido cobrado, sem ninguém ter pedido isso. Logo depois de instalar, volte para `output: "static"` ou marque `prerender = true` no que é igual para todos.
