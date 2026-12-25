> [!definicao]
>
> **Shadow DOM** é uma árvore **isolada** dentro de um elemento, com CSS próprio. Na forma **declarativa**, você a escreve no HTML, com `<template shadowrootmode>`, e o navegador a cria sem JavaScript.

```html-vivo
<style>
  p { color: tomato; }          /* o CSS da página */
</style>

<cartao-produto>
  <template shadowrootmode="open">
    <style>
      article { padding: 12px 18px; border: 2px solid teal; border-radius: 10px; }
      p { color: teal; }        /* só vale aqui dentro */
    </style>
    <article>
      <slot name="titulo"></slot>
      <p>Assado hoje</p>
    </article>
  </template>
  <strong slot="titulo">Pão de queijo</strong>
</cartao-produto>

<p>Este parágrafo está fora do componente.</p>
```

Os dois `<p>` têm regras diferentes, e **nenhuma vaza** para o outro lado.

## O que acontece

```fluxo
O navegador encontra o template
Cria a árvore isolada no elemento
Encaixa o título na vaga
Mostra tudo, antes do JavaScript
```

- **`shadowrootmode="open"`:** o JavaScript da página pode acessar o interior. Com `closed`, não.
- **`<slot name="titulo">`:** a vaga. Recebe o elemento que tem `slot="titulo"`.
- **O conteúdo da vaga:** continua sendo da **página**, e é o CSS dela que o estiliza.

## Por que declarativo?

Antes, o Shadow DOM só nascia com `attachShadow()`, no JavaScript. Em páginas geradas no servidor, o componente aparecia sem estilo até o script chegar. Agora ele vem pronto no HTML.

## O que atravessa o isolamento

- **Propriedades herdadas:** `color`, `font-family` e `line-height` entram, se você não as redefinir.
- **Variáveis do CSS:** `--cor` entra. É o jeito certo de deixar o componente personalizável.
- **`::part()`:** permite estilizar as partes que o componente marcar com `part="nome"`.

> [!atencao] Só funciona na leitura da página
>
> Se você inserir esse HTML com `innerHTML`, o `<template>` fica parado. Use `setHTMLUnsafe()`, e só com conteúdo em que você confia.

> [!nao] Isolar tudo
>
> O isolamento também atrapalha: um `<label>` de fora não alcança um campo de dentro pelo `for`. Use em peças que vão para páginas que você não controla.

## Suporte

Funciona em todos os navegadores desde fevereiro de 2024.
