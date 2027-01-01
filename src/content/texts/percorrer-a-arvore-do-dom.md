> [!definicao]
>
> Cada elemento sabe quem é o seu **pai**, os seus **filhos** e os seus **irmãos**. Com isso, dá para caminhar pela árvore a partir de qualquer ponto.

> [!analogia] A árvore da família
>
> "Quem é a **mãe** do Léo?" "Quem são os **filhos** dela?" "Quem vem **depois** dele?" Você não precisa da lista de todos os moradores da cidade: começa no Léo e vai pelos parentes.

```animacao
parentes-do-leo-js
```

## Para todo lado

```html parentes.html
<ul id="lista">
  <li>uva</li>
  <li id="meio">coco</li>
  <li>menta</li>
</ul>
<script>
  const meio = document.querySelector('#meio')

  console.log('pai:    ', meio.parentElement.id)
  console.log('antes:  ', meio.previousElementSibling.textContent)
  console.log('depois: ', meio.nextElementSibling.textContent)
  console.log('filhos: ', meio.parentElement.children.length)
  console.log('fim:    ', meio.nextElementSibling.nextElementSibling)
</script>
```

O resultado:

```text saída
pai:     lista
antes:   uva
depois:  menta
filhos:  3
fim:     null
```

Quando acaba, a resposta é `null`.

## Os textos também estão na árvore

```html textos.html
<ul id="lista">
  <li>uva</li>
</ul>
<script>
  const ul = document.querySelector('#lista')
  console.log('childNodes:', ul.childNodes.length, '| children:', ul.children.length)
  console.log(ul.firstChild.nodeName, JSON.stringify(ul.firstChild.data))
  console.log(ul.firstElementChild.nodeName)
</script>
```

O resultado:

```text saída
childNodes: 3 | children: 1
#text "\n  "
LI
```

As quebras de linha entre as etiquetas são **nós de texto**. Por isso `firstChild` costuma dar um susto. Fique com os que têm **Element** no nome:

| Conta os textos | Só elementos |
| --- | --- |
| `childNodes` | `children` |
| `firstChild` | `firstElementChild` |
| `nextSibling` | `nextElementSibling` |
| `parentNode` | `parentElement` |

## Passar por todos, em qualquer profundidade

```html todos.html
<div id="a"><p>um <b>dois</b></p><i>três</i></div>
<script>
  function mostrar(el, nivel = 0) {
    console.log('  '.repeat(nivel) + el.tagName.toLowerCase())
    for (const filho of el.children) mostrar(filho, nivel + 1)
  }
  mostrar(document.querySelector('#a'))
</script>
```

O resultado:

```text saída
div
  p
    b
  i
```

A função chama a si mesma para cada filho: é a **recursão** combinando com a árvore.

> [!atencao] Caminho frágil
>
> `botao.parentElement.parentElement.children[2]` quebra no dia em que alguém puser uma `<div>` no meio. Prefira `botao.closest('.cartao').querySelector('.preco')`, que descreve **o que** você quer, e não quantos passos dar.
