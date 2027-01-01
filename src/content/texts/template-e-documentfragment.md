> [!definicao]
>
> **`<template>`** é um pedaço de HTML que o navegador lê e **não mostra**. Ele serve de molde: você faz uma **cópia**, preenche e põe na página. O que sai do molde é um **DocumentFragment**, uma caixa invisível que carrega vários elementos juntos.

> [!analogia] O carimbo e a bandeja
>
> O carimbo fica na gaveta, e ninguém o vê (`template`). Cada vez que precisa de uma ficha, você **carimba** um papel novo e escreve o nome. Para levar dez fichas ao balcão, usa uma **bandeja**. No balcão ficam as fichas, e a bandeja volta: é o fragmento.

```animacao
carimbo-e-bandeja-js
```

## O molde

```html molde.html
<ul id="lista"></ul>

<template id="molde">
  <li><b class="nome"></b> <span class="preco"></span></li>
</template>

<script>
  const lista = document.querySelector('#lista')
  const molde = document.querySelector('#molde')
  const sabores = [{ nome: 'uva', preco: 8 }, { nome: 'coco', preco: 9 }]

  for (const s of sabores) {
    const copia = molde.content.cloneNode(true)
    copia.querySelector('.nome').textContent = s.nome
    copia.querySelector('.preco').textContent = `R$ ${s.preco}`
    lista.append(copia)
  }

  console.log(lista.textContent.replace(/\s+/g, ' ').trim())
  console.log('li na página:', document.querySelectorAll('li').length)
</script>
```

O resultado:

```text saída
uva R$ 8 coco R$ 9
li na página: 2
```

São dois `li`, e não três: o do molde **não conta**, porque vive em `molde.content`, fora da página.

Repare no que ficou bom: o desenho está no HTML, onde se lê melhor, e os textos entram com `textContent`, sem risco.

## A bandeja some

```html bandeja.html
<ul></ul>
<script>
  const bandeja = document.createDocumentFragment()
  for (const s of ['uva', 'coco']) {
    const li = document.createElement('li')
    li.textContent = s
    bandeja.append(li)
  }
  console.log('antes: ', bandeja.childNodes.length)
  document.querySelector('ul').append(bandeja)
  console.log('depois:', bandeja.childNodes.length, document.querySelector('ul').children.length)
</script>
```

O resultado:

```text saída
antes:  2
depois: 0 2
```

Os filhos passaram para a lista, e a bandeja ficou vazia. Por isso uma cópia do molde só pode ser inserida **uma vez**.

## Qual usar

| Situação | Melhor |
| --- | --- |
| Um elemento pequeno | `createElement` |
| Um cartão com dez etiquetas | `<template>` |
| Vários elementos de uma vez | `append(...lista)` ou fragmento |
| Tela grande que muda o tempo todo | Um framework |

> [!atencao] cloneNode esquece os ouvintes
>
> O clone leva etiquetas e atributos, e **não** leva o que foi ligado com `addEventListener`. Ligue na cópia, antes de inserir, ou use delegação na lista.
