> [!definicao]
>
> O **create-nuxt** é o programa oficial que **monta um projeto Nuxt pronto para usar**. Ele baixa um modelo, instala as dependências e deixa o servidor de desenvolvimento a um comando de distância.

> [!analogia] A barraca que abre sozinha
>
> Existem barracas de camping com vinte varetas e um manual. E existe aquela que você **joga para cima**, e ela cai armada. O create-nuxt é a segunda. O trabalho de verdade, que é escolher onde dormir e o que levar, continua sendo seu.

```animacao
barraca-que-abre-nuxtjs
```

## Antes de começar

Você precisa do [Node.js](/tecnologias/nodejs). O Nuxt 4.7 pede a versão 22.22.3 ou mais nova da linha 22, a partir da 24.15 na linha 24, ou da 26 em diante:

```bash
node --version
```

## Criar

```bash
npm create nuxt@latest pousada
```

O programa mostra algumas perguntas: o modelo inicial, o gerenciador de pacotes, se deve criar um repositório Git e se você quer instalar módulos oficiais. Para começar, fique com o modelo **minimal**, escolha o **npm** e não instale módulos. Tudo pode ser somado depois.

O modelo minimal cria poucos arquivos:

```arvore
pousada/
├── app/
│   └── app.vue         # a tela inicial
├── public/
│   ├── favicon.ico
│   └── robots.txt
├── nuxt.config.ts      # as configurações
├── package.json
└── tsconfig.json
```

## Ligar

```bash
cd pousada
npm run dev
```

O terminal responde com o endereço:

```text
● Nuxt 4.7.1 (with Nitro 2.14.0, Vite 8.4.6 and Vue 3.5.48)

  ➜ Local:    http://localhost:3000/
```

Abra no navegador. Aparece a tela de boas-vindas do Nuxt. Para desligar, volte ao terminal e aperte **Ctrl+C**.

## Trocar pela sua página

O `app.vue` do modelo mostra um componente chamado `NuxtWelcome`. Troque o conteúdo por este:

```vue app/app.vue
<template>
  <NuxtPage />
</template>
```

O `NuxtPage` é o lugar onde a página da vez aparece. Agora crie a pasta `pages` dentro de `app`, com um arquivo:

```vue app/pages/index.vue
<script setup lang="ts">
const visitas = ref(0)
</script>

<template>
  <main>
    <h1>Pousada Vento Sul</h1>
    <button @click="visitas++">Bati na porta {{ visitas }} vezes</button>
  </main>
</template>
```

Salve. O terminal avisa `Pages enabled`: o Nuxt achou a primeira página e ligou o roteador sozinho. Daqui em diante, cada mudança aparece no navegador **sem recarregar**.

## Preparar para publicar

```bash
npm run build
node .output/server/index.mjs
```

O primeiro comando cria a pasta `.output`, com tudo o que o site precisa. O segundo liga essa versão. Confira que ela responde:

```bash
curl -s http://localhost:3000/ | grep -o '<h1>.*</h1>'
```

```html Resposta
<h1>Pousada Vento Sul</h1>
```

## Se algo der errado

| Sintoma | Causa provável |
| --- | --- |
| Aviso sobre a versão do Node | Node antigo. Atualize e instale de novo |
| Porta diferente da 3000 | Outra aplicação já usa a 3000. O Nuxt escolhe a próxima livre |
| Editor sublinha `ref` em vermelho | Os tipos ainda não foram gerados. Rode `npx nuxt prepare` |

> [!atencao] `nuxi` e `nuxt`
>
> Em textos de 2022 a 2024, os comandos aparecem como `npx nuxi init` e `npx nuxi dev`. É o mesmo programa. Hoje se escreve `npx nuxt …`, e o projeto nasce com `npm create nuxt@latest`.
