> [!definicao]
>
> A **câmera** diz que pedaço do salão a tela mostra. Aproximar não muda nenhuma mesa: muda a câmera. As contas são duas, e estão no domínio porque não precisam de tela.

> [!analogia] A folha do retroprojetor
>
> A professora põe a planta no retroprojetor. Para testar outra posição, ela não redesenha nada: coloca **uma folha transparente por cima**, com uma mesa só, e desliza a folha. A planta de baixo fica quieta. Gostou? Aí sim ela passa a caneta.

```animacao
folha-do-retroprojetor-vuejs
```

## Duas contas

```ts src/dominio/camera.ts
/** O que a tela mostra do salão: um ponto de partida e um aumento. */
export type Camera = { x: number; y: number; zoom: number }
export type Ponto = { x: number; y: number }

export const paraSalao = (c: Camera, tela: Ponto): Ponto => ({ x: (tela.x - c.x) / c.zoom, y: (tela.y - c.y) / c.zoom })

/** Aproxima mantendo parado o ponto que está embaixo do dedo. */
export function aproximar(c: Camera, fator: number, tela: Ponto): Camera {
  const zoom = Math.min(4, Math.max(0.1, c.zoom * fator))
  const fixo = paraSalao(c, tela)
  return { zoom, x: tela.x - fixo.x * zoom, y: tela.y - fixo.y * zoom }
}
```

`paraSalao` responde “que ponto da festa está embaixo do dedo?”. `aproximar` guarda esse ponto, muda o aumento e **devolve o ponto ao mesmo lugar**. Sem isso, o zoom foge para o canto.

## Só o que aparece

```vue src/ui/MesasVisiveis.vue
<script setup lang="ts">
import { computed } from 'vue'
import { paraSalao } from '../dominio/camera.ts'
import MesaDesenho from './MesaDesenho.vue'
import { useOficina } from './oficina.ts'

const { largura, altura } = defineProps<{ largura: number; altura: number }>()
const { vista, camera } = useOficina()
const FOLGA = 110 // o tamanho de uma mesa com cadeiras, para ela não sumir antes da hora

const visiveis = computed(() => {
  const inicio = paraSalao(camera.value, { x: 0, y: 0 })
  const fim = paraSalao(camera.value, { x: largura, y: altura })
  return [...vista.mesas].flatMap(([id, { x, y }]) =>
    x > inicio.x - FOLGA && x < fim.x + FOLGA && y > inicio.y - FOLGA && y < fim.y + FOLGA ? [id] : [],
  )
})
// De longe ninguém lê nome nenhum. Este valor só muda ao cruzar a linha.
const comNomes = computed(() => camera.value.zoom > 1.1)
</script>

<template>
  <MesaDesenho v-for="id in visiveis" :key="id" :id="id" :com-nomes="comNomes" />
</template>
```

Com dois mil convidados, a tela mostra umas oitenta das duzentas mesas. De longe, os nomes também não entram: seriam textos que ninguém consegue ler.

## O salão

```vue src/ui/Salao.vue
<script setup lang="ts">
import { onMounted, onUnmounted, shallowRef, useTemplateRef } from 'vue'
import { aproximar, paraSalao, type Ponto } from '../dominio/camera.ts'
import type { Lugar } from '../dominio/salao.ts'
import MesaNoAr from './MesaNoAr.vue'
import MesasVisiveis from './MesasVisiveis.vue'
import { PARADO, useOficina } from './oficina.ts'

const { editor, vista, camera, noAr, passeio, naMao } = useOficina()
const tela = useTemplateRef('tela')
const tamanho = shallowRef({ largura: 0, altura: 0 })

const medidor = new ResizeObserver(([{ contentRect: r }]) => (tamanho.value = { largura: r.width, altura: r.height }))
onMounted(() => medidor.observe(tela.value!))
onUnmounted(() => medidor.disconnect())

const ponto = (e: MouseEvent): Ponto => {
  const { left, top } = tela.value!.getBoundingClientRect()
  return { x: e.clientX - left, y: e.clientY - top }
}

/** Um ouvinte só para o salão inteiro: descobre pelo elemento o que foi tocado. */
function achar(x: number, y: number) {
  const alvo = document.elementFromPoint(x, y)
  const cadeira = alvo?.closest<SVGElement>('[data-cadeira]')
  const mesa = alvo?.closest<SVGElement>('[data-mesa]')?.dataset.mesa
  const lugar: Lugar | null = cadeira && mesa ? { mesa, cadeira: Number(cadeira.dataset.cadeira) } : null
  return { mesa, lugar, quem: cadeira?.dataset.quem }
}

function apertar(e: PointerEvent) {
  if (e.button !== 0) return
  const { mesa, lugar, quem } = achar(e.clientX, e.clientY)
  const [jaNaMao] = naMao
  if (lugar && jaNaMao) return sentar(jaNaMao, lugar) // segundo toque: solta aqui
  naMao.clear()
  if (quem) naMao.add(quem)

  const cameraNoInicio = camera.value
  const fim = new AbortController()
  const mover = (agora: PointerEvent) => {
    const [dx, dy] = [agora.clientX - e.clientX, agora.clientY - e.clientY]
    if (lugar) return // é um convidado: a troca acontece ao soltar
    if (mesa) {
      noAr.value = mesa
      passeio.value = { x: dx, y: dy }
    } else camera.value = { ...cameraNoInicio, x: cameraNoInicio.x + dx, y: cameraNoInicio.y + dy }
  }
  addEventListener('pointermove', mover, { signal: fim.signal })
  const pousar = () => {
    fim.abort()
    noAr.value = null
    passeio.value = PARADO
  }
  addEventListener('pointercancel', pousar, { signal: fim.signal })
  addEventListener(
    'pointerup',
    (solto) => {
      const chao = noAr.value && vista.mesas.get(noAr.value)
      const { x, y } = passeio.value
      // Uma mudança só, por mais longo que seja o caminho.
      if (noAr.value && chao) editor.moverMesa(noAr.value, chao.x + x / camera.value.zoom, chao.y + y / camera.value.zoom)
      pousar()
      const chegada = achar(solto.clientX, solto.clientY)
      if (quem && chegada.lugar && chegada.quem !== quem) sentar(quem, chegada.lugar)
    },
    { signal: fim.signal },
  )
}

function sentar(quem: string, lugar: Lugar) {
  editor.sentar(quem, lugar)
  naMao.clear()
}

function teclar(e: KeyboardEvent) {
  const id = (e.target as SVGElement).dataset.mesa
  const mesa = id && vista.mesas.get(id)
  if (!mesa) return
  const passos: Record<string, [number, number]> = { ArrowLeft: [-10, 0], ArrowRight: [10, 0], ArrowUp: [0, -10], ArrowDown: [0, 10] }
  const passo = passos[e.key]
  if (passo) editor.moverMesa(id, mesa.x + passo[0], mesa.y + passo[1])
  else if (e.key === 'Delete') editor.tirarMesa(id)
  else return
  e.preventDefault()
}

const rolar = (e: WheelEvent) => (camera.value = aproximar(camera.value, Math.exp(-e.deltaY * 0.0015), ponto(e)))
defineExpose({
  aproximar: (fator: number) => (camera.value = aproximar(camera.value, fator, { x: tamanho.value.largura / 2, y: tamanho.value.altura / 2 })),
  centro: () => paraSalao(camera.value, { x: tamanho.value.largura / 2, y: tamanho.value.altura / 2 }),
})
</script>

<template>
  <svg ref="tela" @pointerdown="apertar" @wheel.prevent="rolar" @keydown="teclar">
    <g :transform="`translate(${camera.x} ${camera.y}) scale(${camera.zoom})`">
      <MesasVisiveis v-bind="tamanho" />
    </g>
  </svg>
  <MesaNoAr v-if="noAr && vista.mesas.has(noAr)" :id="noAr" />
</template>
```

Siga nesta ordem:

1. **Um ouvinte só.** Em vez de dois mil cliques registrados, o `svg` escuta tudo e `achar` descobre o que foi tocado pelo `data-mesa` e pelo `data-cadeira`.
2. **`apertar`** decide: cadeira escolhe um convidado, mesa começa um arrasto, chão vazio move a câmera.
3. **`pointerup`** é o único momento em que o editor é chamado.
4. **`teclar`** atende quem não usa mouse: setas movem, Delete tira.

## A folha transparente

```vue src/ui/MesaNoAr.vue
<script setup lang="ts">
import MesaDesenho from './MesaDesenho.vue'
import { useOficina } from './oficina.ts'

defineProps<{ id: string }>()
const { camera, passeio } = useOficina()
</script>

<template>
  <!-- Uma folha transparente por cima do salão, com uma mesa só. Quem anda é a folha: nada é redesenhado. -->
  <svg class="no-ar" aria-hidden="true" :style="{ transform: `translate(${passeio.x}px, ${passeio.y}px)` }">
    <g :transform="`translate(${camera.x} ${camera.y}) scale(${camera.zoom})`">
      <MesaDesenho :id="id" :com-nomes="false" />
    </g>
  </svg>
</template>
```

Esta peça nasceu de uma medição. O desenho anterior mudava a mesa dentro do próprio salão, e cada movimento custava cerca de **20 ms** no processador lento. O código do Vue gastava só **meio milissegundo**. O resto era o navegador repintando o `svg` inteiro.

Com a mesa numa camada separada, o navegador só desliza a camada, e o movimento caiu para cerca de **8 ms**. O `will-change: transform` no CSS é o pedido para criar essa camada.

| Tentativa | Por movimento |
| --- | --- |
| Mesa movida dentro do salão | cerca de 20 ms |
| `will-change` na mesa, ainda dentro do `svg` | igual |
| Cadeiras sem grupo próprio, e a mesa em outro `svg` | cerca de 14 ms |
| O outro `svg` inteiro desliza | cerca de 8 ms |

> [!nao] Otimizar sem olhar
>
> Poderíamos passar dias mexendo em `computed` para melhorar aquele meio milissegundo. O gravador de desempenho do navegador mostrou que o tempo estava em *Paint* e *Layout*, longe do nosso código.

> [!atencao] O zoom ainda repinta tudo
>
> Aproximar muda o tamanho de tudo o que está à vista, e não há camada que evite isso. Custa cerca de 19 ms por passo no processador lento. Muito além de alguns milhares de formas na tela, o caminho é [canvas](/conceitos/svg-e-canvas).
