> [!definicao]
>
> **Shadow DOM** é uma árvore **separada**, escondida dentro de um elemento. O CSS da página não a atinge, e o dela não escapa. O **`<slot>`** é a abertura por onde entra o conteúdo que o usuário da etiqueta escreveu.

> [!analogia] O apartamento
>
> As regras de decoração do vizinho não valem no seu apartamento: há **paredes**. A cor da sua sala também não pinta o corredor. Mas existe a **caixa de correio**: um espaço combinado por onde coisas de fora entram. É o slot.

```animacao
apartamento-com-paredes-js
```

## As paredes

```html paredes.html
<style>
  p { color: red }
</style>

<p>fora</p>
<cartao-sabor>uva</cartao-sabor>

<script>
  class CartaoSabor extends HTMLElement {
    connectedCallback() {
      const raiz = this.attachShadow({ mode: 'open' })
      raiz.innerHTML = `
        <style> p { color: purple } </style>
        <p>Sabor: <slot>sem nome</slot></p>
      `
    }
  }
  customElements.define('cartao-sabor', CartaoSabor)

  const cor = (el) => getComputedStyle(el).color
  const cartao = document.querySelector('cartao-sabor')
  console.log('fora:  ', cor(document.querySelector('p')))
  console.log('dentro:', cor(cartao.shadowRoot.querySelector('p')))
  console.log('parágrafos que a página enxerga:', document.querySelectorAll('p').length)
</script>
```

O resultado:

```text saída
fora:   rgb(255, 0, 0)
dentro: rgb(128, 0, 128)
parágrafos que a página enxerga: 1
```

Duas regras para `p`, e cada uma ficou do seu lado. Nem o `querySelectorAll` da página enxerga o de dentro.

(O `innerHTML` aqui só recebe texto **seu**, fixo no código. Por isso não é perigoso.)

## Slots com nome

```html slots.html
<aviso-da-loja>
  <strong slot="titulo">Promoção</strong>
  <p>Duas bolas pelo preço de uma.</p>
</aviso-da-loja>

<script>
  class AvisoDaLoja extends HTMLElement {
    connectedCallback() {
      this.attachShadow({ mode: 'open' }).innerHTML = `
        <header><slot name="titulo">Aviso</slot></header>
        <slot></slot>`
    }
  }
  customElements.define('aviso-da-loja', AvisoDaLoja)

  const slots = document.querySelector('aviso-da-loja').shadowRoot.querySelectorAll('slot')
  for (const s of slots) console.log(s.name || '(sem nome)', '←', s.assignedElements()[0].textContent)
</script>
```

O resultado:

```text saída
titulo ← Promoção
(sem nome) ← Duas bolas pelo preço de uma.
```

O conteúdo de quem usa foi para os lugares certos. Ele continua sendo da página, e o CSS **dela** vale para ele.

## Deixar personalizar

As paredes atrapalham quem quer mudar uma cor. Há duas portas oficiais:

| Porta | Quem fez escreve | Quem usa escreve |
| --- | --- | --- |
| Variável CSS | `color: var(--cor-do-cartao, purple)` | `cartao-sabor { --cor-do-cartao: teal }` |
| Parte com nome | `<p part="texto">` | `cartao-sabor::part(texto) { … }` |

Dentro, `:host` é a própria etiqueta: `:host { display: block }`. Sem isso, ela se comporta como um `<span>`.

> [!atencao] Nem sempre você quer paredes
>
> Com Shadow DOM, o CSS global do site não chega aos botões de dentro, e formulários e links por `#id` pedem cuidado extra. Um elemento personalizado funciona muito bem **sem** ele.
