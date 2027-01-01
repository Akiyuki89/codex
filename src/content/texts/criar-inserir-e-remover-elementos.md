> [!definicao]
>
> São três passos: **criar** o elemento com `createElement`, **preencher** e **inserir** em algum lugar da árvore. Para tirar, `remove()`.

> [!analogia] A vitrine e o depósito
>
> Um pote montado no **depósito** existe, mas o cliente não vê. Só quando vai para a **vitrine** ele aparece. E um pote só está em **um** lugar: se você o leva para a vitrine da rua, ele some da de dentro.

```animacao
deposito-e-vitrine-js
```

## Criar e pôr na página

```html criar.html
<ul id="lista"><li>uva</li></ul>
<script>
  const lista = document.querySelector('#lista')

  const li = document.createElement('li')
  li.textContent = 'coco'
  li.className = 'novo'
  console.log('na página?', li.isConnected)

  lista.append(li)
  console.log('na página?', li.isConnected)
  console.log(lista.innerHTML)
</script>
```

O resultado:

```text saída
na página? false
na página? true
<li>uva</li><li class="novo">coco</li>
```

## Onde colocar

```html onde.html
<p>texto</p>
<script>
  const p = document.querySelector('p')
  p.before('[antes]')
  p.prepend('[começo]')
  p.append('[fim]')
  p.after('[depois]')
  console.log(document.body.firstChild.data + p.outerHTML + p.nextSibling.data)
</script>
```

O resultado:

```text saída
[antes]<p>[começo]texto[fim]</p>[depois]
```

| Método | Lugar |
| --- | --- |
| `pai.append(x)` | Dentro, no fim |
| `pai.prepend(x)` | Dentro, no começo |
| `el.before(x)` e `el.after(x)` | Ao lado dele |
| `el.replaceWith(x)` | No lugar dele |
| `el.remove()` | Tira da página |

Todos aceitam **vários** itens e também texto puro. `appendChild`, mais antigo, aceita um só.

## Desenhar uma lista inteira

```html desenhar.html
<ul id="lista"><li>carregando…</li></ul>
<script>
  function desenhar(sabores) {
    const itens = sabores.map((s) => {
      const li = document.createElement('li')
      li.textContent = s
      return li
    })
    document.querySelector('#lista').replaceChildren(...itens)
  }

  desenhar(['uva', 'coco', 'menta'])
  desenhar(['figo'])
  console.log(document.querySelector('#lista').innerHTML)
</script>
```

O resultado:

```text saída
<li>figo</li>
```

`replaceChildren` tira os antigos e põe os novos em um gesto só. É o esquema de quase toda tela: **os dados mudaram, desenhe de novo**.

## Mudar de lugar e copiar

```html mover.html
<div id="a"><b>uva</b></div>
<div id="b"></div>
<script>
  const b = document.querySelector('b')
  document.querySelector('#b').append(b)
  document.querySelector('#a').append(b.cloneNode(true))
  console.log(document.querySelectorAll('b').length)
  console.log(document.querySelector('#a').innerHTML)
</script>
```

O resultado:

```text saída
2
<b>uva</b>
```

`append` **moveu** o original. `cloneNode(true)` fez uma cópia com tudo que havia dentro, menos os ouvintes de evento.

> [!atencao] Inserir um por um em um laço grande
>
> Mil `append` seguidos ainda são rápidos, desde que você não **leia** medidas da tela entre eles. Monte a lista toda e insira de uma vez.
