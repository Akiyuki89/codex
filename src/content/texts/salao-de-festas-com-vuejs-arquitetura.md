> [!definicao]
>
> **Arquitetura limpa** é deixar a regra do negócio no centro e as ferramentas em volta. A pergunta “estes dois podem sentar juntos?” não depende do Vue. Então o arquivo que responde **não importa o Vue**.

> [!analogia] O molde da costureira
>
> A costureira guarda o molde em papel pardo. O mesmo molde serve para algodão, linho ou seda, e ela testa antes num **pano barato**. O molde não muda porque o tecido mudou. Aqui o domínio é o molde, o Vue é a seda e os testes são o pano barato.

```animacao
molde-de-papel-pardo-vuejs
```

## Quem conhece quem

| Camada | Pergunta que responde | Pode conhecer |
| --- | --- | --- |
| `dominio` | O que é um lugar? Este pedido foi atendido? | Ninguém |
| `aplicacao` | O que acontece ao trocar, desfazer, arrumar? | O domínio |
| `infra` e `ui` | Com que ferramenta? | As duas de cima |
| `main.ts` | Quem se liga a quem? | Todos |

## As regras da festa

```ts src/dominio/salao.ts
export type Mesa = { nome: string; x: number; y: number; cadeiras: number }
export type Lugar = { mesa: string; cadeira: number }
export type Convidado = { id: string; nome: string; familia: string }
export type Regra = { a: string; b: string; tipo: 'longe' | 'perto' }
export type Festa = { convidados: Convidado[]; regras: Regra[] }

/** Tudo o que muda no salão é uma mesa ou o lugar de alguém. Nulo quer dizer "não existe" ou "em pé". */
export type Mudanca =
  | { alvo: 'mesa'; id: string; de: Mesa | null; para: Mesa | null }
  | { alvo: 'lugar'; id: string; de: Lugar | null; para: Lugar | null }

export const igual = (a: Mesa | Lugar | null, b: Mesa | Lugar | null) => JSON.stringify(a) === JSON.stringify(b)

export const inverter = (mudancas: Mudanca[]): Mudanca[] =>
  mudancas.toReversed().map((m) => ({ ...m, de: m.para, para: m.de }) as Mudanca)

/** Regras que a arrumação atual desrespeita. `mesaDe` diz a mesa de cada convidado sentado. */
export function quebradas(regras: Regra[], mesaDe: ReadonlyMap<string, string>): Regra[] {
  return regras.filter(({ a, b, tipo }) => {
    const [mesaA, mesaB] = [mesaDe.get(a), mesaDe.get(b)]
    if (!mesaA || !mesaB) return false
    return tipo === 'longe' ? mesaA === mesaB : mesaA !== mesaB
  })
}
```

Repare na `Mudanca`: ela leva o `de` e o `para`. **Inverter os dois é desfazer.** O `toReversed` também inverte a ordem, porque a última coisa feita é a primeira a voltar.

## As portas

Uma **porta** é uma lista do que a aplicação precisa do mundo, sem dizer quem faz. São três: conversar com outras abas, calcular e guardar.

```ts src/aplicacao/portas.ts
import type { Problema } from '../dominio/arrumacao.ts'
import type { Registro } from './replica.ts'

/** A conversa entre as abas abertas. */
export interface Canal {
  contar(novos: Registro[]): void
  /** Pede às outras abas tudo o que elas sabem. */
  perguntar(): void
  ouvir(aoReceber: (novos: Registro[]) => void, aoPerguntarem: () => Registro[]): void
}

/** Quem faz a conta demorada, longe da tela. Devolve os ocupantes de cada cadeira. */
export interface Arrumador {
  arrumar(problema: Problema, aoAndar: (feito: number, custo: number) => void, parar: AbortSignal): Promise<Int32Array>
}

export interface Caderno {
  ler(): Registro[]
  guardar(tudo: () => Registro[]): void
}

/** O que os botões mostram. */
export type Estado = { desfazer: boolean; refazer: boolean; andamento: number | null; aviso: string }
```

O `Arrumador` recebe um `AbortSignal`, o jeito padrão do JavaScript de dizer “desisti”. Nada ali diz “worker”. Nos testes, quem cumpre essa porta é uma função de uma linha.

## A montagem

```ts src/main.ts
import { createApp, shallowReactive } from 'vue'
import { criarEditor } from './aplicacao/editor.ts'
import type { Estado } from './aplicacao/portas.ts'
import { criarReplica, type Vista } from './aplicacao/replica.ts'
import { arrumadorNoWorker } from './infra/arrumador-worker.ts'
import { cadernoLocal } from './infra/caderno-local.ts'
import { canalEntreAbas } from './infra/canal-abas.ts'
import { arrumacaoInicial, criarFesta } from './infra/festa-exemplo.ts'
import App from './ui/App.vue'
import './ui/salao.css'

// O único arquivo que conhece todas as peças. É aqui que mapas comuns viram mapas que avisam a tela.
const vista: Vista = {
  mesas: shallowReactive(new Map()),
  assentos: shallowReactive(new Map()),
  mesaDe: shallowReactive(new Map()),
}
const estado = shallowReactive<Estado>({ desfazer: false, refazer: false, andamento: null, aviso: '' })
const festa = criarFesta(Number(new URLSearchParams(location.search).get('convidados')) || 240)

const editor = criarEditor({
  festa,
  vista,
  estado,
  replica: criarReplica(crypto.randomUUID(), vista),
  canal: canalEntreAbas(),
  arrumador: arrumadorNoWorker(10_000_000),
  caderno: cadernoLocal(),
})
editor.abrir(arrumacaoInicial(festa))
createApp(App, { nucleo: { editor, vista, estado, festa } }).mount('#app')
```

O detalhe mais importante do projeto está no começo. A aplicação pede uma `Vista`: três `Map` comuns. O `main.ts` entrega três `Map` **reativos**, que avisam a tela quando mudam. Quem escreve neles nem fica sabendo.

| Onde | O que recebe | O que acontece ao mudar |
| --- | --- | --- |
| Testes | `new Map()` | Nada, só muda |
| Navegador | `shallowReactive(new Map())` | A mesa certa se redesenha |

## A festa de mentira

Enquanto não há lista de verdade, um adaptador inventa uma, sempre igual. Assim todo mundo mede a mesma festa:

```ts src/infra/festa-exemplo.ts
import type { Registro } from '../aplicacao/replica.ts'
import type { Festa, Regra } from '../dominio/salao.ts'

const NOMES = ['Ana', 'Beto', 'Caio', 'Dora', 'Elis', 'Fábio', 'Gil', 'Hugo', 'Iara', 'João', 'Lia', 'Malu']

/** Uma festa de mentira, sempre igual, para qualquer número de convidados. Famílias de seis. */
export function criarFesta(quantos: number): Festa {
  const convidados = Array.from({ length: quantos }, (_, i) => ({
    id: `c${i}`,
    nome: `${NOMES[i % NOMES.length]} ${Math.floor(i / 6) + 1}`,
    familia: `f${Math.floor(i / 6)}`,
  }))
  const outro = (i: number, salto: number) => `c${(i * salto + 7) % quantos}`
  const regras = convidados.flatMap(({ id }, i): Regra[] => {
    if (i % 3 === 0 && outro(i, 13) !== id) return [{ a: id, b: outro(i, 13), tipo: 'longe' }]
    if (i % 7 === 0 && outro(i, 29) !== id) return [{ a: id, b: outro(i, 29), tipo: 'perto' }]
    return []
  })
  return { convidados, regras }
}

/** Mesas de dez em fileiras, e as pessoas sentadas na ordem em que confirmaram presença. */
export function arrumacaoInicial({ convidados }: Festa): Registro[] {
  const carimbo = { hora: 0, aba: '' }
  const quantas = Math.ceil(convidados.length / 10)
  const porFileira = Math.ceil(Math.sqrt(quantas * 1.6))
  const mesas = Array.from({ length: quantas }, (_, m): Registro => {
    const valor = { nome: `Mesa ${m + 1}`, x: 120 + (m % porFileira) * 190, y: 120 + Math.floor(m / porFileira) * 190, cadeiras: 10 }
    return { alvo: 'mesa', id: `m${m}`, valor, ...carimbo }
  })
  const lugares = convidados.map(({ id }, i): Registro => {
    const embaralhado = (i * 37) % convidados.length
    return { alvo: 'lugar', id, valor: { mesa: `m${Math.floor(embaralhado / 10)}`, cadeira: embaralhado % 10 }, ...carimbo }
  })
  return [...mesas, ...lugares]
}
```

## A tela de fora

O `App.vue` só tem botões. Cada um chama uma função do editor, e nenhum decide nada:

```vue src/ui/App.vue
<script setup lang="ts">
import { onMounted, onUnmounted, useTemplateRef } from 'vue'
import { abrirOficina, type Nucleo } from './oficina.ts'
import Painel from './Painel.vue'
import Salao from './Salao.vue'

const props = defineProps<{ nucleo: Nucleo }>()
const { editor, estado, vista } = abrirOficina(props.nucleo)
const salao = useTemplateRef('salao')

function novaMesa() {
  const { x, y } = salao.value!.centro()
  editor.porMesa({ nome: `Mesa ${vista.mesas.size + 1}`, x, y, cadeiras: 10 })
}
function atalho(e: KeyboardEvent) {
  if (!(e.ctrlKey || e.metaKey) || e.key.toLowerCase() !== 'z' || e.target instanceof HTMLInputElement) return
  e.preventDefault()
  if (e.shiftKey) editor.refazer()
  else editor.desfazer()
}
onMounted(() => addEventListener('keydown', atalho))
onUnmounted(() => removeEventListener('keydown', atalho))
</script>

<template>
  <header>
    <h1>Salão de festas</h1>
    <button :disabled="!estado.desfazer" @click="editor.desfazer">Desfazer</button>
    <button :disabled="!estado.refazer" @click="editor.refazer">Refazer</button>
    <button @click="novaMesa">Nova mesa</button>
    <button aria-label="Afastar" @click="salao?.aproximar(0.8)">−</button>
    <button aria-label="Aproximar" @click="salao?.aproximar(1.25)">+</button>
    <button v-if="estado.andamento === null" @click="editor.arrumar">Arrumar lugares</button>
    <template v-else>
      <progress :value="estado.andamento" aria-label="Arrumando" />
      <button @click="editor.cancelar">Cancelar</button>
    </template>
    <output role="status">{{ estado.aviso }}</output>
  </header>
  <main>
    <Salao ref="salao" />
    <Painel />
  </main>
</template>
```

O `<output role="status">` é lido em voz alta pelo leitor de tela quando o aviso muda. O atalho ignora campos de texto, onde Ctrl+Z já tem outro sentido.

> [!nao] Importar o Vue em todo lugar
>
> Um `ref` dentro da regra parece inofensivo. Meses depois, a mesma conta precisa rodar num worker ou num servidor, e ela arrasta o Vue junto. Se o arquivo não desenha nada, desconfie do `import` do Vue.

> [!atencao] Nem todo projeto pede isso
>
> Um formulário com uma lista fica melhor com [um composable](/conceitos/estado-compartilhado-no-vue) e nada mais. Aqui há conta pesada, histórico e abas que discutem. Sem isso, estas pastas só atrapalham.
