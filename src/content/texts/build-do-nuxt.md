> [!definicao]
>
> O **build** é a etapa que pega o seu projeto e monta a versão de produção: código traduzido, reduzido, dividido em partes e colocado na pasta **`.output`**.

> [!analogia] A quentinha
>
> Ninguém entrega ao cliente o fogão, a despensa e a receita. Entrega a **marmita fechada**, com tudo o que é preciso para comer. O build é fechar a marmita: quem recebe não precisa cozinhar.

```animacao
quentinha-nuxtjs
```

## Montar

```bash
npx nuxt build
```

```text Terminal (trecho)
● Nuxt 4.7.1 (with Nitro 2.14.0, Vite 8.4.6 and Vue 3.5.48)
● Deploy target: node-server
● Bundling client
● Bundling server
● Prerendering routes
● Bundling nitro
◆ Client (vite) built in 390ms · 207.96 kB (76.44 kB gzip)
◆ Build complete in 5.23s
```

São três montagens: o código do **navegador**, o código do Vue que roda no **servidor** e o **Nitro**, que junta tudo em um programa.

## Abrir a marmita

```arvore
.output/
├── nitro.json
├── public/
│   ├── _nuxt/
│   │   ├── BIbeaERl.js
│   │   └── error-404.DpKY_dMl.css
│   └── sobre/
│       └── index.html
└── server/
    ├── chunks/
    ├── node_modules/
    ├── index.mjs
    └── package.json
```

| Pasta | Quem usa | O que tem |
|---|---|---|
| `public/_nuxt` | navegador | JavaScript e CSS, com um código no nome |
| `public/sobre` | navegador | página gerada no build |
| `server/index.mjs` | Node | o arquivo que liga o servidor |
| `server/node_modules` | Node | só os pacotes que o servidor usa |

- O código no nome muda quando o conteúdo muda. Por isso o navegador pode guardar o arquivo por muito tempo sem ficar com a versão velha.
- A pasta anda sozinha. Neste projeto de exemplo ela tem menos de 4 MB, contra centenas do `node_modules` do projeto.
- `.output` e `.nuxt` ficam no `.gitignore`: são resultado, não código.

## Provar antes de entregar

```bash
npx nuxt preview
```

Esse comando liga o build na sua máquina. Vale rodar sempre antes de publicar, porque alguns erros só existem na versão montada.

| | `nuxt dev` | `nuxt preview` |
|---|---|---|
| Código | recarrega quando você salva | fechado, igual ao de produção |
| Velocidade | lento na primeira visita | a real |
| Página com `prerender` | montada na hora | já pronta, saída do build |
| Lê o `.env` | sim | sim |

> [!sim] O .env não vai junto
>
> O `nuxt preview` lê o arquivo `.env` para ajudar no teste. O servidor de verdade, ligado com `node`, **não lê**. As chaves precisam ser dadas a ele, como mostra o [deploy em servidor Node](/conceitos/deploy-do-nuxt-em-servidor-node).

## Um build, vários ambientes

O valor padrão do [runtimeConfig](/conceitos/runtime-config) é decidido no build, mas as variáveis `NUXT_…` são lidas quando o servidor **liga**. Então dá para testar uma pasta e publicar a mesma:

```ts nuxt.config.ts
export default defineNuxtConfig({
  runtimeConfig: {
    public: { nomeDoSite: 'Pousada' },
  },
})
```

```vue app/pages/index.vue
<script setup lang="ts">
const { public: publico } = useRuntimeConfig()
</script>

<template>
  <h1>{{ publico.nomeDoSite }}</h1>
</template>
```

```bash Terminal (outro)
NUXT_PUBLIC_NOME_DO_SITE="Vento Sul" node .output/server/index.mjs
```

A página mostra "Vento Sul", sem montar de novo. Já o que usa `process.env` dentro do `nuxt.config.ts` fica **congelado** no build.

## O destino

O Nitro sabe montar o servidor em vários formatos. Em serviços como Vercel e Netlify ele percebe sozinho onde está. Fora deles, o padrão é um servidor Node. Para escolher:

```bash
npx nuxt build --target=node-cluster
```

| Destino | Resultado |
|---|---|
| `node-server` | servidor Node, o padrão |
| `node-cluster` | servidor Node usando vários núcleos |
| `static` | só arquivos, como no `nuxt generate` |
| `cloudflare-module` | programa para a [borda](/conceitos/deploy-do-nuxt-na-borda) |

> [!nao] Nome antigo
>
> Tutoriais usam `--preset` ou a variável `NITRO_PRESET`. As duas formas ainda funcionam.
