> [!definicao]
>
> Quando você clica em um botão, clica também na caixa que o contém, no corpo da página e na janela. O evento faz uma viagem: **desce** da janela até o alvo (**captura**) e **sobe** de volta (**bubbling**, de "bolha").

> [!analogia] A bolha no copo
>
> Uma bolha nasce no **fundo** do copo e vai subindo. Ela passa por cada camada até a superfície. Quem está em qualquer altura a **vê passar**. Os ouvintes são essas pessoas, cada uma em uma altura.

```animacao
bolha-no-copo-js
```

## Ver a viagem

```html viagem.html
<div id="loja">
  <div id="cartao">
    <button id="botao">Comprar</button>
  </div>
</div>
<script>
  for (const id of ['loja', 'cartao', 'botao']) {
    const el = document.getElementById(id)
    el.addEventListener('click', () => console.log('subindo:', id))
    el.addEventListener('click', () => console.log('descendo:', id), { capture: true })
  }
  document.querySelector('#botao').click()
</script>
```

O resultado:

```text saída
descendo: loja
descendo: cartao
descendo: botao
subindo: botao
subindo: cartao
subindo: loja
```

**O caminho de um clique**

```fluxo
Descida (captura) | janela, loja, cartão
Alvo | o botão
Subida (bubbling) | cartão, loja, janela
```

Você vai usar a **subida** em 99% das vezes, e é o comportamento padrão.

## O susto clássico

Um cartão abre os detalhes ao ser clicado. Dentro dele há um botão de excluir:

```html susto.html
<div id="cartao">uva <button id="excluir">x</button></div>
<script>
  cartao.addEventListener('click', () => console.log('abrindo detalhes'))
  excluir.addEventListener('click', () => console.log('excluindo'))
  excluir.click()
</script>
```

O resultado:

```text saída
excluindo
abrindo detalhes
```

Excluiu **e** abriu os detalhes. A melhor correção é o cartão perguntar de onde veio:

```js
cartao.addEventListener('click', (e) => {
  if (e.target.closest('button')) return
  abrirDetalhes()
})
```

## Nem todos sobem

| Sobe | Não sobe | O parente que sobe |
| --- | --- | --- |
| `click`, `input`, `keydown`, `submit` | `focus`, `blur` | `focusin`, `focusout` |
| `pointerdown`, `change` | `mouseenter`, `mouseleave` | `mouseover`, `mouseout` |
| | `load`, `error` de imagens | Ouvir com `capture` |

> [!atencao] Sobe pela árvore do HTML, e não pela tela
>
> Um menu desenhado por cima de um cartão, com `position: absolute`, continua sendo **filho** dele se estiver dentro no HTML. O clique no menu chega ao cartão.
