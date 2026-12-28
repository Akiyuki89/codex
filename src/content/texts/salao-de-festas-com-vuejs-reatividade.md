> [!definicao]
>
> **Reatividade** é o Vue anotar quem leu cada valor. Quando o valor muda, ele acorda **só quem leu**. A ferramenta é boa, mas depende de nós: se um componente lê tudo, tudo o acorda.

> [!analogia] O aviso no bolso
>
> Numa lanchonete, o atendente grita “pedido pronto!”, e o salão inteiro levanta a cabeça. Em outra, cada mesa recebe um **aparelhinho que vibra**. Só quem pediu se mexe, e o resto continua conversando. Queremos a segunda lanchonete.

```animacao
aviso-no-bolso-vuejs
```

## A primeira versão, que quase todo mundo escreve

Um componente, um objeto reativo com tudo dentro, e o desenho completo. Ela fica guardada para a comparação do final:

```vue medir/Ingenua.vue
<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { incomodo, montarProblema } from '../src/dominio/arrumacao.ts'
import type { Lugar, Mesa } from '../src/dominio/salao.ts'
import { arrumacaoInicial, criarFesta } from '../src/infra/festa-exemplo.ts'

// A primeira versão que quase todo mundo escreve: um componente, um objeto reativo, tudo desenhado.
const { convidados, regras } = criarFesta(Number(new URLSearchParams(location.search).get('convidados')) || 240)
const inicial = arrumacaoInicial({ convidados, regras })
const salao = reactive({
  convidados,
  mesas: inicial.filter((r) => r.alvo === 'mesa').map(({ id, valor }) => ({ id, ...(valor as Mesa), pessoas: Array<string | null>(10).fill(null) })),
})
for (const r of inicial) {
  if (r.alvo !== 'lugar') continue
  const { mesa, cadeira } = r.valor as Lugar
  salao.mesas.find((m) => m.id === mesa)!.pessoas[cadeira] = r.id
}

const camera = reactive({ x: 0, y: 0, zoom: 0.5 })
const porId = computed(() => new Map(salao.convidados.map((c) => [c.id, c])))
const pessoa = (id: string | null) => porId.value.get(id ?? '')
const mesaDe = (id: string) => salao.mesas.find((m) => m.pessoas.includes(id))
const problemas = computed(() => regras.filter((r) => (mesaDe(r.a) === mesaDe(r.b)) === (r.tipo === 'longe')))
const lado = (i: number, f: (a: number) => number) => 62 * f((i / 10) * 2 * Math.PI)
const cor = (id: string | null) => `hsl(${(Number(pessoa(id)?.familia.slice(1)) * 47) % 360} 60% 45%)`

function arrastar(e: PointerEvent, m: { x: number; y: number }) {
  const [inicio, de] = [e, { x: m.x, y: m.y }]
  const mover = (a: PointerEvent) => {
    m.x = de.x + (a.clientX - inicio.clientX) / camera.zoom
    m.y = de.y + (a.clientY - inicio.clientY) / camera.zoom
  }
  addEventListener('pointermove', mover)
  addEventListener('pointerup', () => removeEventListener('pointermove', mover), { once: true })
}

// Troca duas pessoas, soma a festa inteira de novo e desfaz se piorou. Na mesma thread da tela.
const trocas = ref(0)
function arrumar() {
  const problema = montarProblema({ convidados, regras }, salao.mesas.map((m) => m.pessoas))
  const { ocupante } = problema
  const fim = performance.now() + 3_000
  let custo = incomodo(problema)
  while (performance.now() < fim) {
    const [a, b] = [Math.floor(Math.random() * ocupante.length), Math.floor(Math.random() * ocupante.length)]
    ;[ocupante[a], ocupante[b]] = [ocupante[b], ocupante[a]]
    const novo = incomodo(problema)
    if (novo <= custo) custo = novo
    else [ocupante[a], ocupante[b]] = [ocupante[b], ocupante[a]]
    trocas.value++
  }
  salao.mesas.forEach((m, i) => m.pessoas.forEach((_, c) => (m.pessoas[c] = convidados[ocupante[i * 10 + c]]?.id ?? null)))
}
</script>

<template>
  <header><button @click="arrumar">Arrumar lugares</button><output>{{ trocas }}</output></header>
  <main>
    <svg @wheel.prevent="camera.zoom *= Math.exp(-$event.deltaY * 0.0015)">
      <g :transform="`translate(${camera.x} ${camera.y}) scale(${camera.zoom})`">
        <g v-for="m in salao.mesas" :key="m.id" class="mesa" :data-mesa="m.id" :transform="`translate(${m.x} ${m.y})`" @pointerdown="arrastar($event, m)">
          <circle r="44" />
          <text y="5">{{ m.nome }}</text>
          <g v-for="(quem, i) in m.pessoas" :key="i" class="cadeira" :transform="`translate(${lado(i, Math.cos)} ${lado(i, Math.sin)})`">
            <circle r="15" :style="{ fill: cor(quem) }" />
            <text y="28">{{ pessoa(quem)?.nome }}</text>
          </g>
        </g>
      </g>
    </svg>
    <aside>
      <h2>{{ problemas.length }} pedidos não atendidos</h2>
      <ul>
        <li v-for="r in problemas" :key="`${r.a} ${r.b}`">{{ pessoa(r.a)?.nome }} e {{ pessoa(r.b)?.nome }}</li>
      </ul>
    </aside>
  </main>
</template>
```

Ela não é boba: usa `computed`, `:key` e um `Map` para achar pessoas. O problema é a forma:

| O que ela faz | O preço com 2 mil pessoas |
| --- | --- |
| Lê `m.x` de todas as mesas no mesmo componente | Um arrasto refaz 200 mesas e 2 mil cadeiras |
| `reactive` até o fundo | Cada leitura passa por um intermediário, o *proxy* |
| Calcula no clique do botão | A tela para até a conta acabar |

## O que os componentes dividem

`provide` põe um objeto à disposição de todos os componentes de dentro, e `inject` o apanha. Assim ninguém passa dez propriedades de mão em mão.

```ts src/ui/oficina.ts
import { inject, provide, shallowReactive, shallowRef, type InjectionKey } from 'vue'
import type { Editor } from '../aplicacao/editor.ts'
import type { Estado } from '../aplicacao/portas.ts'
import type { Vista } from '../aplicacao/replica.ts'
import type { Camera, Ponto } from '../dominio/camera.ts'
import type { Convidado, Festa } from '../dominio/salao.ts'

export type Nucleo = { editor: Editor; vista: Vista; estado: Estado; festa: Festa }

export const PARADO: Ponto = { x: 0, y: 0 }

/** Tudo o que os componentes dividem. Map e Set reativos avisam por chave: mexer na mesa 3 só acorda a mesa 3. */
function criarOficina(nucleo: Nucleo) {
  return {
    ...nucleo,
    pessoas: new Map<string, Convidado>(nucleo.festa.convidados.map((c) => [c.id, c])),
    camera: shallowRef<Camera>({ x: 0, y: 0, zoom: 0.5 }),
    noAr: shallowRef<string | null>(null), // a mesa que está sendo arrastada
    passeio: shallowRef<Ponto>(PARADO), // quantos pontos da tela ela já andou
    naMao: shallowReactive(new Set<string>()), // o convidado escolhido para trocar de lugar
  }
}

const chave: InjectionKey<ReturnType<typeof criarOficina>> = Symbol('oficina')

export function abrirOficina(nucleo: Nucleo) {
  const oficina = criarOficina(nucleo)
  provide(chave, oficina)
  return oficina
}

export function useOficina() {
  const oficina = inject(chave)
  if (!oficina) throw new Error('Use dentro de <App>')
  return oficina
}
```

- **`shallowRef`** avisa quando o valor inteiro é trocado. Serve para a câmera, que sempre é trocada por outra.
- **`shallowReactive`** num `Map` avisa **por chave**. Os valores de dentro ficam comuns, sem *proxy*.
- **`pessoas`** é um `Map` sem reatividade nenhuma. Os nomes não mudam, então ninguém precisa escutar.

## Uma mesa

```vue src/ui/MesaDesenho.vue
<script setup lang="ts">
import { computed } from 'vue'
import { useOficina } from './oficina.ts'

const { id, comNomes } = defineProps<{ id: string; comNomes: boolean }>()
const { vista, pessoas, noAr, naMao } = useOficina()

const mesa = computed(() => vista.mesas.get(id)!)
const cadeiras = computed(() =>
  (vista.assentos.get(id) ?? []).map((quem, i, todas) => {
    const angulo = (i / todas.length) * 2 * Math.PI
    const pessoa = quem ? pessoas.get(quem) : undefined
    return { x: 62 * Math.cos(angulo), y: 62 * Math.sin(angulo), quem, pessoa, cor: `hsl(${(Number(pessoa?.familia.slice(1)) * 47) % 360} 60% 45%)` }
  }),
)
</script>

<template>
  <g
    :class="{ mesa: true, saiu: noAr === id }"
    :data-mesa="id"
    :transform="`translate(${mesa.x} ${mesa.y})`"
    tabindex="0"
    role="group"
    :aria-label="`${mesa.nome}. Setas movem, Delete tira.`"
  >
    <circle r="44" />
    <text y="5">{{ mesa.nome }}</text>
    <template v-for="(c, i) in cadeiras" :key="i">
      <circle
        :class="{ cadeira: true, 'na-mao': c.quem && naMao.has(c.quem) }"
        :data-cadeira="i"
        :data-quem="c.quem"
        :cx="c.x"
        :cy="c.y"
        r="15"
        :style="c.pessoa && { fill: c.cor }"
      />
      <text v-if="comNomes && c.pessoa" class="nome" :x="c.x" :y="c.y + 3">{{ c.pessoa.nome }}</text>
    </template>
  </g>
</template>
```

Ela recebe só o `id`. As leituras são dela, e por isso os avisos também:

| O que mudou | Quem acorda |
| --- | --- |
| A mesa 3 andou | A mesa 3 e a conta de quais mesas estão à vista |
| Duas pessoas trocaram de mesa | As duas mesas e o painel lateral |
| Você escolheu um convidado | As mesas à vista conferem se é com elas |

A última linha é honesta: o conjunto `naMao` também avisa por chave, mas o `noAr` é um valor só, e toda mesa o lê. São umas oitenta conferências rápidas, duas vezes por arrasto. **Não vale complicar.**

> [!nao] Passar o objeto inteiro
>
> `<MesaDesenho :mesa="m" :pessoas="lista" />` com um objeto novo a cada desenho faz o Vue achar que tudo mudou. Passe o `id`, que é um texto e só muda quando muda de verdade.

> [!atencao] Raso exige disciplina
>
> Com `shallowReactive`, escrever `vista.mesas.get('m3').x = 10` não avisa ninguém. É preciso trocar a mesa inteira com `set`. Aqui isso é regra: um objeto do salão nunca é alterado, só substituído.
