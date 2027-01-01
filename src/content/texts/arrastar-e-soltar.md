> [!definicao]
>
> Há dois recursos com o mesmo nome em português. Com **eventos de ponteiro**, você move um elemento pela tela. Com a **API de arrastar** (`dragover`, `drop`), você recebe algo vindo de fora, como um **arquivo**.

> [!analogia] Empurrar e entregar
>
> Empurrar uma cadeira pela sala é uma coisa: sua mão vai junto o tempo todo. **Entregar um pacote** em um balcão é outra: o balcão precisa dizer "**pode pôr aqui**", ou o entregador leva embora. O `dragover` é o balcão dizendo que aceita.

```animacao
empurrar-ou-entregar-js
```

## Mover com o ponteiro

```html mover.html
<style>
  #pote { position: absolute; left: 0; top: 0; width: 80px; height: 80px; touch-action: none }
</style>
<div id="pote">uva</div>
<script>
  let inicio = null

  pote.addEventListener('pointerdown', (e) => {
    inicio = { x: e.clientX - pote.offsetLeft, y: e.clientY - pote.offsetTop }
    pote.setPointerCapture(e.pointerId)
  })
  pote.addEventListener('pointermove', (e) => {
    if (!inicio) return
    pote.style.left = `${e.clientX - inicio.x}px`
    pote.style.top = `${e.clientY - inicio.y}px`
  })
  const parar = () => (inicio = null)
  pote.addEventListener('pointerup', parar)
  pote.addEventListener('pointercancel', parar)
</script>
```

Apertando no meio do pote, indo 200 para a direita e 100 para baixo, e soltando:

```text saída
[ '200px', '100px' ]
```

Três detalhes fazem funcionar:

| Detalhe | Sem ele |
| --- | --- |
| Guardar onde a pessoa apertou | O pote pula para o canto do cursor |
| `setPointerCapture` | Ao mover rápido, o cursor escapa e o pote fica para trás |
| `touch-action: none` no CSS | No celular, a página rola em vez de arrastar |

## Receber um arquivo

```html soltar.html
<div id="zona" style="height: 100px">Solte aqui</div>
<script>
  zona.addEventListener('dragover', (e) => e.preventDefault())
  zona.addEventListener('drop', (e) => {
    e.preventDefault()
    for (const arquivo of e.dataTransfer.files) {
      console.log(arquivo.name, arquivo.size, 'bytes')
    }
  })
</script>
```

```text saída
precos.csv 12 bytes
```

O `preventDefault` no **`dragover`** é o "pode pôr aqui". Sem ele, o `drop` não acontece, e o navegador abre o arquivo no lugar da sua página.

> [!nao] E o atributo draggable?
>
> `draggable="true"` usa a API antiga dentro da própria página. Ela não funciona bem com toque. Para reordenar listas, prefira o ponteiro ou uma biblioteca.

> [!atencao] Nem todo mundo consegue arrastar
>
> Quem usa teclado, leitor de tela ou tem tremor nas mãos precisa de outro caminho: botões "subir" e "descer", ou um "escolher arquivo" ao lado da área.
