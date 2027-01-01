> [!definicao]
>
> As operações mais comuns com a página, agrupadas pelo que você quer fazer.

> [!analogia] O controle remoto
>
> São sessenta botões, e você usa oito. Aqui estão os oito, com **fita colorida**, e os outros logo embaixo.

```animacao
controle-com-fita-js
```

## Achar

| Quero | Escreva |
| --- | --- |
| Um | `document.querySelector('#total')` |
| Todos | `document.querySelectorAll('.item')` |
| Dentro de outro | `lista.querySelector('li')` |
| O ancestral mais próximo | `botao.closest('.cartao')` |
| Ver se combina | `el.matches(':checked')` |
| Vizinhos | `el.nextElementSibling`, `el.parentElement`, `el.children` |

## Mudar

| Quero | Escreva |
| --- | --- |
| Texto | `el.textContent = 'R$ 16'` |
| Classe | `el.classList.add('ativo')`, `remove`, `toggle`, `contains` |
| Atributo | `el.setAttribute('aria-expanded', 'true')`, `toggleAttribute('hidden')` |
| Dado próprio | `el.dataset.id` lê `data-id` |
| Estilo | `el.style.width = '50%'` |
| Variável do CSS | `el.style.setProperty('--cor', 'teal')` |
| Valor de um campo | `campo.value`, `caixa.checked` |

## Criar, pôr e tirar

```js
const li = document.createElement('li')
li.textContent = nome
lista.append(li)               // no fim; prepend, no começo
item.before(li)                // antes; after, depois
velho.replaceWith(li)
li.remove()
lista.replaceChildren(...novos)   // troca tudo
const copia = molde.content.cloneNode(true)   // de um <template>
```

## Ouvir

```js
const controle = new AbortController()

botao.addEventListener('click', (e) => {
  e.preventDefault()           // não faça o de sempre
  e.stopPropagation()          // não suba
}, { once: true, passive: true, signal: controle.signal })

controle.abort()               // solta todos de uma vez
```

Um ouvinte para muitos itens:

```js
lista.addEventListener('click', (e) => {
  const item = e.target.closest('[data-id]')
  if (item) abrir(item.dataset.id)
})
```

| Grupo | Eventos |
| --- | --- |
| Ponteiro | `click`, `dblclick`, `pointerdown`, `pointermove`, `pointerup`, `contextmenu` |
| Teclado | `keydown`, `keyup`: veja `e.key`, `e.ctrlKey` |
| Formulário | `submit`, `input`, `change`, `invalid`, `reset` |
| Foco | `focusin` e `focusout` sobem; `focus` e `blur`, não |
| Página | `DOMContentLoaded`, `load`, `visibilitychange`, `pagehide` |
| Janela | `resize`, `scroll`, `popstate`, `online`, `offline`, `storage` |

## Formulários

```js
form.addEventListener('submit', async (e) => {
  e.preventDefault()
  const dados = Object.fromEntries(new FormData(form))
  await fetch('/pedidos', { method: 'POST', body: new FormData(form) })
})
campo.setCustomValidity('Esse nome já existe')
form.reportValidity()
```

## Medir e observar

| Quero | Use |
| --- | --- |
| Posição e tamanho | `el.getBoundingClientRect()` |
| Ir até lá | `el.scrollIntoView({ behavior: 'smooth' })` |
| Apareceu na tela | `IntersectionObserver` |
| Mudou de tamanho | `ResizeObserver` |
| Mudou por dentro | `MutationObserver` |

## Guardar no navegador

```js
localStorage.setItem('tema', JSON.stringify(tema))
const tema = JSON.parse(localStorage.getItem('tema') ?? '"claro"')
```

> [!atencao] null é o mais comum
>
> `Cannot read properties of null (reading 'addEventListener')`: o seletor não achou nada. Ou o nome está errado, ou o script rodou **antes** do HTML. Use `defer` ou `type="module"`.
