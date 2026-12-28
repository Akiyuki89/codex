> [!definicao]
>
> Um **componente de servidor** é desenhado **só no servidor** e chega ao navegador como HTML pronto. O JavaScript dele **não é enviado**. No Nuxt ele também se chama **ilha** (*island*): um pedaço isolado do resto da página.

> [!analogia] A foto da maquete
>
> O arquiteto tem uma maquete de duzentos quilos, com luzes e motores. Para mostrar a sala ao cliente, ele manda **uma foto**. A foto não acende a luz, mas chega na hora e não pesa. O componente de servidor é a foto. A maquete fica no escritório.

```animacao
foto-da-maquete-nuxtjs
```

## Criar

O sufixo **`.server.vue`** basta:

```vue app/components/Regulamento.server.vue
<script setup lang="ts">
const props = defineProps<{ texto: string }>()

// imagine aqui uma biblioteca pesada de Markdown
const linhas = props.texto.split('\n').map((linha) => linha.replace(/^- /, ''))
</script>

<template>
  <ul class="regras">
    <li v-for="linha in linhas" :key="linha">{{ linha }}</li>
  </ul>
</template>
```

```vue app/pages/index.vue
<script setup lang="ts">
const regras = '- Silêncio depois das 22h\n- Café até as 10h'
</script>

<template>
  <main>
    <Regulamento :texto="regras" />
  </main>
</template>
```

```bash
curl -s http://localhost:3000/ | grep -o '<li>[^<]*</li>'
```

```html Resposta
<li>Silêncio depois das 22h</li>
<li>Café até as 10h</li>
```

O código que separa as linhas ficou no servidor. Nos arquivos que vão para o navegador, em `.output/public/_nuxt`, ele não aparece. Se o componente usasse uma biblioteca de Markdown, ela também ficaria.

## O que uma ilha não faz

| | Componente comum | Ilha |
| --- | --- | --- |
| `@click`, `v-model` | Funciona | Não funciona |
| `useState`, Pinia, `inject` | Divide com a página | Isolada, não enxerga |
| `useRoute()` | A página atual | O endereço da própria ilha |
| Mudar uma prop | Atualiza na hora | Faz um **pedido ao servidor** |

Tudo de que ela precisa entra **por props**, e as props viajam no endereço do pedido. Mande pouco: um `id`, e não o objeto inteiro.

> [!nao] Segredo em prop
>
> As props aparecem no endereço, nos registros do servidor e nos caches. Trate também o que chega como **dado de fora**: qualquer pessoa pode chamar a ilha com outros valores.

## Uma peça viva dentro da ilha

Às vezes, no meio do texto há um botão. Marque-o com `nuxt-client`, depois de ligar a opção:

```ts nuxt.config.ts
export default defineNuxtConfig({
  experimental: {
    componentIslands: { selectiveClient: true },
  },
})
```

```vue app/components/Artigo.server.vue
<template>
  <article>
    <p>Texto longo, sem JavaScript</p>
    <BotaoCurtir nuxt-client />
  </article>
</template>
```

Só o código do botão vai para o navegador.

## Quando vale

> [!sim] Bom para
>
> Texto em Markdown, código colorido, tabela grande, rodapé com dados do CMS. Conteúdo que não reage e depende de uma biblioteca pesada.

> [!nao] Ruim para
>
> Qualquer coisa com clique, e páginas a que se chega navegando: cada ilha vira um pedido a mais na troca de página.

> [!atencao] Diferente do Next
>
> No [Next.js](/conceitos/server-components), componente de servidor é o padrão. No Nuxt, é a exceção, pedida pelo nome do arquivo. O recurso segue **experimental** no Nuxt 4, e o Nuxt 5 troca a implementação: `nuxt-client` passa a ser `v-load-client`. Antes de espalhar ilhas, tente a [hidratação tardia](/conceitos/hidratacao-tardia-no-nuxt).
