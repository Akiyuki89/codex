> [!definicao]
>
> O Vue protege você do ataque mais comum das páginas, o **XSS**: alguém escreve um código num comentário, e ele **roda na tela dos outros**. A proteção vale até você **desligá-la**.

> [!analogia] A carta na recepção
>
> A recepcionista lê as cartas **em voz alta**, palavra por palavra. Se uma diz “entregue as chaves ao portador”, ela só lê a frase. O perigo é a funcionária que **obedece** ao que está escrito. As chaves duplas leem. O `v-html` obedece.

```animacao
carta-na-recepcao-vuejs
```

## A proteção que já existe

```vue ComentarioSeguro.vue
<script setup lang="ts">
const comentario = '<img src=x onerror="alert(1)">'
</script>

<template>
  <p>{{ comentario }}</p>
</template>
```

A tela mostra o texto, com os sinais e tudo. Nenhuma imagem é criada, nada roda. Isso vale para `{{ }}` e para atributos com `:`.

## A porta do v-html

O `v-html` coloca o texto **como HTML de verdade**. Com conteúdo de usuários, é um convite.

Se você precisa dele, por exemplo para um texto formatado que vem de um editor, passe antes por um **limpador**. O mais usado é o **DOMPurify**:

```ts limpar.ts
import DOMPurify from 'dompurify'

export function limpar(html: string): string {
  return DOMPurify.sanitize(html, { USE_PROFILES: { html: true } })
}
```

```vue TextoFormatado.vue
<script setup lang="ts">
import { computed } from 'vue'
import { limpar } from './limpar'

const { html } = defineProps<{ html: string }>()
const seguro = computed(() => limpar(html))
</script>

<template>
  <div v-html="seguro" />
</template>
```

Com isso, `<b>Oi</b><img src=x onerror="alert(1)">` vira `<b>Oi</b><img src="x">`: a formatação fica, o código sai.

## Links de usuários

O Vue **não** confere endereços. Um link `javascript:…` roda código quando clicado:

```ts linkSeguro.ts
export function linkSeguro(endereco: string): string | undefined {
  try {
    const url = new URL(endereco, window.location.origin)
    return ['http:', 'https:', 'mailto:'].includes(url.protocol) ? url.href : undefined
  } catch {
    return undefined
  }
}
```

Use `:href="linkSeguro(perfil.site)"`. Com `undefined`, o Vue remove o atributo.

## Outras portas

- **Template vindo de usuário**: nunca passe texto alheio para a opção `template` nem para o [`compile`](/conceitos/funcoes-de-renderizacao-no-vue). Um template é código.
- **`:style` com objeto do usuário**: ele pode cobrir a tela com um botão falso. Aceite só as propriedades que você conhece.
- **`v-bind="objeto"`** com dados de fora: pode trazer atributos que você não esperava.

## O que o navegador não guarda

| Ideia comum | A verdade |
| --- | --- |
| “O botão está escondido, ninguém apaga” | Qualquer um chama a API direto |
| “A [guarda de rota](/conceitos/guardas-de-rota-no-vue) protege a página” | Ela organiza a navegação. O **servidor** protege os dados |
| “A chave está no `.env`” | Tudo que começa com `VITE_` vai **dentro do arquivo público** |
| “O token está no `localStorage`” | Um XSS lê tudo o que há lá. Prefira [cookies `HttpOnly`](/conceitos/cookies-sessions-e-csrf) |

## Dependências

Um pacote roda com os mesmos poderes do seu código. Instale poucos, mantenha-os em dia e rode `npm audit` na integração contínua.

> [!atencao] A segunda barreira
>
> Uma **política de conteúdo**, a *CSP* (*Content Security Policy*), enviada pelo servidor impede código estranho de rodar mesmo se algo escapar. Os componentes `.vue` já compilados funcionam com uma CSP rígida.
