> [!definicao]
>
> Uma **diretiva** é um atributo especial, que começa com **`v-`**, e dá uma ordem ao Vue sobre aquele elemento: “mostre se…”, “repita para cada…”, “escute quando…”.

> [!analogia] As placas de trânsito
>
> A placa não dirige o carro. Ela **dá uma instrução** para quem passa: pare, vire, siga devagar. Cada diretiva é uma placa pregada num elemento, e o Vue é o motorista que obedece.

```animacao
placas-na-estrada-vuejs
```

## A anatomia

```text
v-on:submit.prevent="enviar"
│    │      │        │
│    │      │        └ valor: uma expressão em JavaScript
│    │      └ modificador
│    └ argumento
└ nome da diretiva
```

Nem toda diretiva tem todas as partes. `v-else`, por exemplo, é só o nome.

## As do dia a dia

| Diretiva | Atalho | Faz |
| --- | --- | --- |
| [`v-bind`](/conceitos/v-bind) | `:` | Liga um atributo a um dado |
| [`v-on`](/conceitos/eventos-no-vue) | `@` | Escuta um evento |
| [`v-model`](/conceitos/v-model) | | Liga um campo a um dado, nos dois sentidos |
| [`v-if`](/conceitos/v-if-e-v-show), `v-else-if`, `v-else` | | Põe ou tira da página |
| [`v-show`](/conceitos/v-if-e-v-show) | | Mostra ou esconde |
| [`v-for`](/conceitos/v-for-e-key) | | Repete para cada item |
| [`v-slot`](/conceitos/slots-no-vue) | `#` | Escolhe o encaixe do conteúdo |

## v-html: HTML de verdade

As [chaves duplas](/conceitos/interpolacao-no-vue) mostram tags como texto. Para o navegador interpretá-las, existe o `v-html`:

```vue DescricaoRica.vue
<script setup lang="ts">
const descricao = 'Gosta de <strong>luz indireta</strong>.'
</script>

<template>
  <p v-html="descricao"></p>
</template>
```

```html Resultado
<p>Gosta de <strong>luz indireta</strong>.</p>
```

> [!nao] Conteúdo de visitantes no v-html
>
> Se o texto veio de um comentário, um `<img onerror=…>` ali dentro **executa código** no navegador dos outros. Use `v-html` só com conteúdo seu ou limpo antes. Veja [segurança](/conceitos/seguranca-no-vue).

## As raras

- **`v-text="nome"`** faz o mesmo que `{{ nome }}`, ocupando o elemento inteiro.
- **`v-pre`** pula a compilação daquele trecho. Serve para mostrar as chaves na tela, como numa página que ensina Vue.
- **`v-cloak`** ajuda a esconder o template cru enquanto o Vue carrega, em páginas sem build. Em projetos com Vite, não é preciso.
- **`v-once`** desenha uma vez e **nunca mais atualiza** aquele pedaço.
- **`v-memo`** só atualiza quando um dos valores da lista muda. É para [listas enormes](/conceitos/listas-grandes-no-vue).

```vue PrecoDeAbertura.vue
<script setup lang="ts">
import { ref } from 'vue'

const preco = ref(35)
</script>

<template>
  <p v-once>Preço ao abrir: {{ preco }}</p>
  <p>Preço agora: {{ preco }}</p>
  <code v-pre>{{ preco }}</code>
  <button @click="preco += 5">Subir</button>
</template>
```

```html Depois de um clique
<p>Preço ao abrir: 35</p>
<p>Preço agora: 40</p>
<code>{{ preco }}</code>
<button>Subir</button>
```

## Criar a sua

Você pode inventar diretivas, como `v-foco` para pôr o cursor num campo. Isso está em [diretivas personalizadas](/conceitos/diretivas-personalizadas-no-vue).

> [!atencao] O valor é JavaScript
>
> Entre as aspas de uma diretiva vai código. `v-if="false"` é falso. Já `aberto="false"`, sem diretiva, é a **palavra** “false”, e um texto preenchido conta como verdadeiro.
