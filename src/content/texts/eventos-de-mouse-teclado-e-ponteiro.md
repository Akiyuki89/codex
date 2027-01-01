> [!definicao]
>
> O navegador avisa cada movimento de quem usa a página. Os eventos **`pointer`** reúnem mouse, toque e caneta. Os eventos **`key`** contam as teclas.

> [!analogia] O balcão com uma campainha só
>
> Antes, a loja tinha uma campainha para quem chegava **a pé**, outra para **bicicleta** e outra para **carro**, e alguém sempre ficava sem atendimento. Trocaram por **uma** só, que informa como a pessoa veio. É o que os eventos de ponteiro fizeram.

```animacao
campainha-unica-js
```

## Ponteiro

```html ponteiro.html
<div id="area" style="width: 200px; height: 100px">área</div>
<script>
  for (const tipo of ['pointerdown', 'pointerup', 'click']) {
    area.addEventListener(tipo, (e) => {
      console.log(tipo, e.pointerType, `x=${e.offsetX} y=${e.offsetY}`, `botão=${e.button}`)
    })
  }
</script>
```

```text saída
pointerdown mouse x=30 y=20 botão=0
pointerup mouse x=30 y=20 botão=0
click mouse x=30 y=20 botão=0
```

Com o dedo, `pointerType` seria `touch`, e o código é **o mesmo**.

| Evento | Quando |
| --- | --- |
| `pointerdown`, `pointerup` | Apertou, soltou |
| `pointermove` | Andou |
| `pointerenter`, `pointerleave` | Entrou e saiu do elemento |
| `pointercancel` | O sistema tomou o gesto, por exemplo para rolar |
| `click`, `dblclick`, `contextmenu` | Clique, duplo, botão direito |
| `wheel` | Roda do mouse |

Para "a pessoa acionou isto", use sempre **`click`** em um `<button>`: ele também responde a Enter e Espaço.

## Teclado

```html teclado.html
<input id="campo">
<script>
  campo.addEventListener('keydown', (e) => {
    console.log(`key=${e.key} code=${e.code} shift=${e.shiftKey}`)
  })
</script>
```

Digitando `a`, depois Shift+A, depois a seta para a esquerda:

```text saída
key=a code=KeyA shift=false
key=Shift code=ShiftLeft shift=true
key=A code=KeyA shift=true
key=ArrowLeft code=ArrowLeft shift=false
```

`key` é o **resultado** (a letra). `code` é a **tecla física**, igual em qualquer idioma de teclado. Para texto e atalhos use `key`. Para jogos com WASD, `code`.

## Um atalho bem feito

```html atalho.html
<input id="campo">
<script>
  addEventListener('keydown', (e) => {
    if (e.repeat) return
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
      e.preventDefault()
      console.log('salvando')
      return
    }
    const digitando = e.target.closest('input, textarea, [contenteditable]')
    if (e.key === '/' && !digitando) console.log('abrir busca')
  })
</script>
```

Apertando `/` fora do campo, Ctrl+S, e `/` dentro do campo:

```text saída
abrir busca
salvando
```

A última barra não abriu a busca, porque a pessoa estava escrevendo. `metaKey` é o Command do Mac. E `repeat` evita disparar sem parar com a tecla segurada.

> [!atencao] Para saber o que foi digitado, use input
>
> `keydown` não percebe texto **colado**, ditado por voz nem corrigido pelo celular. No Android, `key` muitas vezes vem como `Unidentified`. O evento `input` cobre todos os casos.
