> [!definicao]
>
> A câmera se move numa **órbita**: gira em volta da peça, sobe, desce e chega perto. Três números dizem onde ela está: giro, altura e distância.

> [!analogia] O globo da professora
>
> O globo da escola gira com um peteleco e **vai parando** sozinho. Ele não sai do suporte: o eixo não deixa. Tanto faz quem empurrou, o aluno alto ou o baixo. O globo só sente o empurrão.

```animacao
globo-da-professora-threejs
```

## A conta da câmera

```ts src/nucleo/orbita.ts
/** De onde se olha: giro e altura em radianos, distância em metros. */
export type Olhar = { giro: number; altura: number; distancia: number }

const limites = { altura: [0.05, 1.35], distancia: [1, 3] } as const
const prender = (valor: number, [minimo, maximo]: readonly [number, number]) => Math.min(Math.max(valor, minimo), maximo)

export const frente: Olhar = { giro: 0.6, altura: 0.35, distancia: 1.5 }

export function mover(olhar: Olhar, { giro = 0, altura = 0, zoom = 1 }): Olhar {
  return {
    giro: olhar.giro + giro,
    altura: prender(olhar.altura + altura, limites.altura),
    distancia: prender(olhar.distancia * zoom, limites.distancia),
  }
}

/** Anda uma parte do caminho até o alvo. O mesmo tempo dá o mesmo resultado a 30 ou a 120 quadros por segundo. */
export function aproximar(atual: Olhar, alvo: Olhar, segundos: number): Olhar {
  const parte = 1 - Math.exp(-10 * segundos)
  const perto = (de: number, para: number) => (Math.abs(para - de) < 0.001 ? para : de + (para - de) * parte)
  return { giro: perto(atual.giro, alvo.giro), altura: perto(atual.altura, alvo.altura), distancia: perto(atual.distancia, alvo.distancia) }
}

export const chegou = (a: Olhar, b: Olhar) => a.giro === b.giro && a.altura === b.altura && a.distancia === b.distancia

export const posicao = ({ giro, altura, distancia }: Olhar) => ({
  x: Math.sin(giro) * Math.cos(altura) * distancia,
  y: Math.sin(altura) * distancia,
  z: Math.cos(giro) * Math.cos(altura) * distancia,
})
```

São funções puras: recebem um olhar e devolvem outro. O arquivo não importa nada, e por isso os testes rodam em um milissegundo.

Os limites evitam três situações feias: ver a peça por baixo do chão, passar por cima do topo e entrar dentro da cúpula.

## O deslize que não depende da tela

A primeira ideia seria andar 15% do caminho a cada quadro. Numa tela de 120 quadros por segundo, o giro terminaria na metade do tempo.

Com `Math.exp(-10 * segundos)`, o que conta é o **tempo que passou**. Um teste compara 6 quadros a 30 por segundo com 24 quadros a 120, e o resultado é o mesmo.

A função também sabe terminar. Quando falta menos de um milésimo, ela pula para o destino. Sem isso, a câmera chegaria cada vez mais perto e a página nunca pararia de desenhar.

## Três entradas, um pedido

```ts src/pagina/gestos.ts
import type { Palco } from '../cena/palco.ts'

const PASSO = Math.PI / 12
const teclas: Record<string, Parameters<Palco['girar']>[0]> = {
  ArrowLeft: { giro: -PASSO },
  ArrowRight: { giro: PASSO },
  ArrowUp: { altura: PASSO / 2 },
  ArrowDown: { altura: -PASSO / 2 },
  '+': { zoom: 0.85 },
  '-': { zoom: 1.18 },
}

/** Mouse, dedo e teclado viram o mesmo pedido: girar ou aproximar. */
export function ligarGestos(canvas: HTMLCanvasElement, girar: Palco['girar']) {
  const dedos = new Map<number, { x: number; y: number }>()
  const abertura = () => {
    const [a, b] = [...dedos.values()]
    return a && b ? Math.hypot(a.x - b.x, a.y - b.y) : 0
  }
  const solta = (e: PointerEvent) => dedos.delete(e.pointerId)

  canvas.addEventListener('pointerdown', (e) => {
    canvas.setPointerCapture(e.pointerId)
    dedos.set(e.pointerId, { x: e.clientX, y: e.clientY })
  })
  canvas.addEventListener('pointermove', (e) => {
    const antes = dedos.get(e.pointerId)
    if (!antes) return
    const aberturaAntes = abertura()
    dedos.set(e.pointerId, { x: e.clientX, y: e.clientY })
    if (dedos.size === 2) girar({ zoom: aberturaAntes / abertura() })
    else girar({ giro: (antes.x - e.clientX) * 0.008, altura: (e.clientY - antes.y) * 0.005 })
  })
  canvas.addEventListener('pointerup', solta)
  canvas.addEventListener('pointercancel', solta)
  // Pinça no touchpad chega como roda com Ctrl. A roda sozinha continua rolando a página.
  canvas.addEventListener('wheel', (e) => {
    if (!e.ctrlKey) return
    e.preventDefault()
    girar({ zoom: Math.exp(e.deltaY * 0.01) })
  }, { passive: false })
  canvas.addEventListener('keydown', (e) => {
    const movimento = teclas[e.key]
    if (!movimento) return
    e.preventDefault()
    girar(movimento)
  })
}
```

| Gesto | O que faz |
| --- | --- |
| Arrastar com mouse ou dedo | Gira e muda a altura |
| Pinça com dois dedos | Aproxima e afasta |
| Pinça no touchpad | Aproxima e afasta |
| Setas | Giram e mudam a altura |
| `+` e `-` | Aproximam e afastam |

## O dedo que queria rolar a página

No celular, a vitrine ocupa a largura inteira. Se ela pegasse **todo** gesto, a pessoa ficaria presa: tentaria descer a página e giraria a luminária.

O CSS resolve com uma linha, `touch-action: pan-y`. O movimento vertical do dedo continua sendo da página. O horizontal é nosso. O mesmo vale para a roda do mouse: sozinha, ela rola a página.

> [!nao] Usar só o `OrbitControls`
>
> O Three.js traz um controle pronto, muito bom. Ele não cuida sozinho do teclado nem do pedido de menos movimento, e pega a roda do mouse. Para um protótipo, use. Para uma loja, confira esses três pontos antes.

> [!atencao] E quem usa leitor de tela?
>
> O `canvas` tem um rótulo que explica o que é e quais teclas funcionam. Girar uma imagem não ajuda quem não a vê. O que ajuda é a informação em texto: cor, acabamento, medidas. Os botões de opção já dizem a parte principal.
