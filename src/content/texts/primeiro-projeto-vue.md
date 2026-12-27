> [!definicao]
>
> O **create-vue** é o programa oficial que **monta um projeto Vue pronto para usar**. Ele traz junto o **Vite**, a ferramenta que serve a página enquanto você programa e empacota tudo no final.

> [!analogia] O móvel com manual
>
> Você pode serrar as tábuas em casa. Ou pode abrir uma caixa em que as peças vêm **cortadas e furadas**, com os parafusos contados. O create-vue é a caixa: a estante já fica de pé, e você só decide o que pôr nela.

```animacao
caixa-do-movel-vuejs
```

## Antes de começar

Você precisa do [Node.js](/tecnologias/nodejs) instalado. O projeto criado hoje pede a versão 22.18 ou mais nova da linha 22, ou da 24.12 em diante. Confira:

```bash
node --version
```

## Criar

```bash
npm create vue@latest
```

O programa pergunta algumas coisas. As principais:

| Pergunta | O que responder agora |
| --- | --- |
| *Project name* | O nome da pasta, como `loja-de-plantas` |
| *Use TypeScript?* | *Yes* |
| *Select features* | Nada por enquanto, só Enter |
| *Enable experimental features* | *No* |
| *Skip all example code…?* | *Yes*, para começar com a página em branco |

Na lista de *features* estão o [Router](/conceitos/vue-router), o [Pinia](/conceitos/pinia), o [Vitest](/conceitos/testes-no-vue) e outros. Todos podem ser instalados depois.

Quem prefere sem perguntas passa tudo na linha:

```bash
npm create vue@latest loja-de-plantas -- --ts --bare
```

O `--` sozinho avisa ao npm que o resto é para o create-vue.

## Ligar

```bash
cd loja-de-plantas
npm install
npm run dev
```

O `npm install` baixa as dependências, e só é preciso na primeira vez. O `npm run dev` responde:

```text
  VITE v8.4.6  ready in 429 ms

  ➜  Local:   http://localhost:5173/
  ➜  Network: use --host to expose
```

Abra o endereço no navegador. Para desligar, volte ao terminal e aperte **Ctrl+C**.

## Mudar algo

Abra `src/App.vue` e troque o conteúdo por este:

```vue src/App.vue
<script setup lang="ts">
const loja = 'Verdejar'
</script>

<template>
  <h1>Bem-vindo à {{ loja }}</h1>
</template>
```

Salve. A página mudou **sem você recarregar**. Isso é o *hot module replacement* (HMR): o Vite troca só a peça alterada, com o resto no lugar.

## Preparar para publicar

```bash
npm run build
```

Os tipos são conferidos, e a pasta `dist/` recebe os arquivos finais, pequenos e prontos para um [servidor de arquivos](/conceitos/build-e-deploy-no-vue). O `npm run preview` abre essa versão na sua máquina.

## Sem instalar nada

Para um teste rápido, use o playground oficial, em **play.vuejs.org**. Ou ponha o Vue numa página comum:

```html index.html
<div id="app">
  <button @click="regas++">Regas: {{ regas }}</button>
</div>

<script type="module">
  import { createApp, ref } from 'https://unpkg.com/vue@3/dist/vue.esm-browser.js'

  createApp({
    setup() {
      const regas = ref(0)
      return { regas }
    },
  }).mount('#app')
</script>
```

Serve para dar vida a um pedaço de um site pronto. Para um projeto de verdade, fique com o create-vue.

> [!atencao] O Vue CLI ficou no passado
>
> Tutoriais antigos usam `vue create`. É o Vue CLI, em modo de manutenção. O comando atual é `npm create vue@latest`.
