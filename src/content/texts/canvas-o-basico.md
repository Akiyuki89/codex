> [!definicao]
>
> **`<canvas>`** é uma área da página onde você **pinta** com JavaScript: retângulos, linhas, textos, imagens. Serve para gráficos, jogos e edição de fotos.

> [!analogia] O quadro e a massinha
>
> O HTML é feito de **massinha**: cada peça continua separada, e dá para pegá-la. O canvas é um **quadro pintado**: depois que a tinta seca, não existe mais "a bola", só manchas de cor. Para mover a bola, pinta-se o fundo por cima e desenha-se a bola em outro lugar.

```animacao
quadro-ou-massinha-js
```

## Pintar

```html pintar.html
<canvas id="tela" width="200" height="100"></canvas>
<script>
  const ctx = tela.getContext('2d', { willReadFrequently: true })

  ctx.fillStyle = 'rgb(128, 0, 128)'
  ctx.fillRect(10, 10, 80, 50)

  ctx.beginPath()
  ctx.arc(140, 50, 30, 0, Math.PI * 2)
  ctx.fillStyle = 'rgb(0, 128, 0)'
  ctx.fill()

  const cor = (x, y) => [...ctx.getImageData(x, y, 1, 1).data].join()
  console.log('no retângulo:', cor(20, 20))
  console.log('no círculo:  ', cor(140, 50))
  console.log('no vazio:    ', cor(195, 95))
</script>
```

O resultado:

```text saída
no retângulo: 128,0,128,255
no círculo:   0,128,0,255
no vazio:     0,0,0,0
```

(O `willReadFrequently` só avisa que vamos **ler** as cores. Para apenas pintar, não precisa.)

Os quatro números são vermelho, verde, azul e opacidade. O ponto `(0, 0)` é o canto de **cima à esquerda**, e o `y` cresce **para baixo**.

| Comando | Faz |
| --- | --- |
| `fillRect(x, y, l, a)` | Retângulo cheio |
| `strokeRect(...)` | Só o contorno |
| `beginPath`, `moveTo`, `lineTo`, `stroke` | Linhas |
| `arc(x, y, raio, 0, 2π)` | Círculo |
| `fillText('uva', x, y)` | Texto |
| `drawImage(img, x, y)` | Imagem, vídeo ou outro canvas |
| `clearRect(x, y, l, a)` | Apagar |
| `save` e `restore` | Guardar e recuperar a configuração |

## Animar é apagar e pintar de novo

```js
let x = 0
function quadro() {
  ctx.clearRect(0, 0, tela.width, tela.height)
  ctx.fillRect(x, 40, 20, 20)
  x = (x + 2) % tela.width
  requestAnimationFrame(quadro)
}
requestAnimationFrame(quadro)
```

## Por que saiu borrado

Em telas de celular, um ponto do CSS vale dois ou três pontos de verdade. O canvas não sabe disso:

```html nitido.html
<canvas id="tela"></canvas>
<script>
  function preparar(largura, altura) {
    const escala = devicePixelRatio
    tela.style.width = `${largura}px`
    tela.style.height = `${altura}px`
    tela.width = largura * escala
    tela.height = altura * escala
    tela.getContext('2d').scale(escala, escala)
  }
  preparar(200, 100)
  console.log(tela.width, 'x', tela.height, 'pontos em', tela.style.width, 'de largura')
</script>
```

```text saída
400 x 200 pontos em 200px de largura
```

O **atributo** `width` é a quantidade de pontos. O **CSS** é o tamanho na tela.

> [!atencao] Quem não vê recebe nada
>
> Para um leitor de tela, o canvas é um buraco. Ponha um texto entre as etiquetas, `<canvas>Vendas subiram 20%</canvas>`, ou a tabela dos dados ao lado. E, se você precisa de poucas formas **clicáveis**, SVG é melhor.
