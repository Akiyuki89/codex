> [!definicao]
>
> Arrumar os lugares é um problema de **otimização**: entre muitas respostas possíveis, achar uma boa. Só dez pessoas em duas mesas de cinco já dão 126 divisões diferentes. Com dois mil convidados, o número não cabe em nenhum computador. Então não procuramos a melhor. Procuramos **uma muito boa, depressa**.

> [!analogia] O arroz no pote
>
> O arroz não coube no pote. Você **chacoalha forte**, e os grãos pulam para todo lado. Depois chacoalha cada vez mais fraco, e eles se encaixam. Se começasse fraco, ficariam buracos no meio. Se nunca parasse, nada assentaria. O nome disso é **recozimento simulado**, *simulated annealing*.

```animacao
arroz-no-pote-vuejs
```

## O que é uma festa ruim

Damos pontos de incômodo. Quanto menos, melhor:

| Situação | Pontos |
| --- | --- |
| Duas pessoas brigadas na mesma mesa | 50 |
| Duas pessoas que pediram para ficar juntas, separadas | 20 |
| Dois parentes em mesas diferentes | 1 |

Os pesos são uma **decisão de quem organiza**, e não do computador. Eles ficam no topo do arquivo, com nome.

## A conta

```ts src/dominio/arrumacao.ts
import type { Convidado, Regra } from './salao.ts'

const LONGE = 50 // briga na mesma mesa: evite quase a qualquer preço
const PERTO = -20 // pesos negativos querem a mesma mesa
const FAMILIA = -1

/**
 * O salão em números. Cadeira e convidado viram posições em listas de inteiros:
 * é o formato que o processador percorre mais rápido e que passa para outra thread sem cópia.
 */
export type Problema = {
  mesaDaCadeira: Int32Array
  ocupante: Int32Array // convidado de cada cadeira, ou -1
  inicio: Int32Array // as relações do convidado g vão de inicio[g] até inicio[g + 1]
  vizinho: Int32Array
  peso: Int32Array
}

export function montarProblema({ convidados, regras }: { convidados: Convidado[]; regras: Regra[] }, assentos: (string | null)[][]): Problema {
  const numero = new Map(convidados.map((c, i) => [c.id, i]))
  const relacoes = convidados.map(() => new Map<number, number>())
  const ligar = (a: number, b: number, peso: number) => {
    relacoes[a].set(b, (relacoes[a].get(b) ?? 0) + peso)
    relacoes[b].set(a, (relacoes[b].get(a) ?? 0) + peso)
  }
  for (const r of regras) ligar(numero.get(r.a)!, numero.get(r.b)!, r.tipo === 'longe' ? LONGE : PERTO)
  for (const familia of Map.groupBy(convidados, (c) => c.familia).values()) {
    familia.forEach((a, i) => familia.slice(i + 1).forEach((b) => ligar(numero.get(a.id)!, numero.get(b.id)!, FAMILIA)))
  }
  const inicio = [0]
  for (const r of relacoes) inicio.push(inicio.at(-1)! + r.size)
  return {
    mesaDaCadeira: Int32Array.from(assentos.flatMap((mesa, m) => mesa.map(() => m))),
    ocupante: Int32Array.from(assentos.flat().map((id) => (id === null ? -1 : numero.get(id)!))),
    inicio: Int32Array.from(inicio),
    vizinho: Int32Array.from(relacoes.flatMap((r) => [...r.keys()])),
    peso: Int32Array.from(relacoes.flatMap((r) => [...r.values()])),
  }
}

/** Zero é a festa perfeita: ninguém brigado junto, ninguém querido separado. */
export function incomodo({ mesaDaCadeira, ocupante, inicio, vizinho, peso }: Problema): number {
  const mesaDe = new Int32Array(inicio.length - 1).fill(-1)
  ocupante.forEach((g, cadeira) => g >= 0 && (mesaDe[g] = mesaDaCadeira[cadeira]))
  let total = 0
  for (let g = 0; g < mesaDe.length; g++) {
    for (let i = inicio[g]; i < inicio[g + 1]; i++) {
      const juntos = mesaDe[g] >= 0 && mesaDe[g] === mesaDe[vizinho[i]]
      if (peso[i] > 0 ? juntos : !juntos) total += Math.abs(peso[i])
    }
  }
  return total / 2 // cada relação foi vista dos dois lados
}

/**
 * Troca duas cadeiras ao acaso, milhões de vezes. No começo aceita até trocas ruins, para não
 * empacar cedo; aos poucos fica exigente. Devolve a vez de tempos em tempos para quem chamou.
 */
export function* arrumar(p: Problema, passos: number, semente = 1, porVez = 100_000): Generator<{ feito: number; custo: number }> {
  const { mesaDaCadeira, ocupante, inicio, vizinho, peso } = p
  const mesaDe = new Int32Array(inicio.length - 1).fill(-1)
  ocupante.forEach((g, cadeira) => g >= 0 && (mesaDe[g] = mesaDaCadeira[cadeira]))
  let custo = incomodo(p)
  let menor = custo
  const melhor = ocupante.slice()

  let estado = semente >>> 0 // sorteio com semente: a mesma festa dá sempre o mesmo resultado
  const sortear = () => ((estado = (Math.imul(estado, 1_664_525) + 1_013_904_223) >>> 0) / 4_294_967_296)

  /** Quanto o incômodo muda se `g` trocar de mesa. Olha só os conhecidos dele, e não a festa inteira. */
  const efeito = (g: number, de: number, para: number, exceto: number) => {
    if (g < 0) return 0
    let soma = 0
    for (let i = inicio[g]; i < inicio[g + 1]; i++) {
      if (vizinho[i] === exceto) continue
      const mesa = mesaDe[vizinho[i]]
      if (mesa === para) soma += peso[i]
      else if (mesa === de) soma -= peso[i]
    }
    return soma
  }

  for (let passo = 1; passo <= passos; passo++) {
    const a = Math.floor(sortear() * ocupante.length)
    const b = Math.floor(sortear() * ocupante.length)
    const [mesaA, mesaB, ga, gb] = [mesaDaCadeira[a], mesaDaCadeira[b], ocupante[a], ocupante[b]]
    if (mesaA !== mesaB && (ga >= 0 || gb >= 0)) {
      const mudanca = efeito(ga, mesaA, mesaB, gb) + efeito(gb, mesaB, mesaA, ga)
      const temperatura = 0.1 ** (passo / passos) // de 1 até 0,1
      if (mudanca <= 0 || sortear() < Math.exp(-mudanca / temperatura)) {
        ocupante[a] = gb
        ocupante[b] = ga
        if (ga >= 0) mesaDe[ga] = mesaB
        if (gb >= 0) mesaDe[gb] = mesaA
        custo += mudanca
        if (custo < menor) {
          menor = custo
          melhor.set(ocupante)
        }
      }
    }
    if (passo % porVez === 0) yield { feito: passo / passos, custo: menor }
  }
  ocupante.set(melhor)
}
```

São três partes:

1. **`montarProblema`** troca nomes por números. Os conhecidos do convidado 7 ficam lado a lado em `vizinho`, de `inicio[7]` até `inicio[8]`. Ler números vizinhos na memória é o que o processador faz melhor.
2. **`incomodo`** soma a festa inteira. Serve para começar e para o teste conferir.
3. **`arrumar`** sorteia duas cadeiras e pergunta: trocar melhora? O `efeito` responde olhando **só os conhecidos** das duas pessoas.

O `function*` é um *gerador*: uma função que para no meio, entrega um valor e continua depois. A cada cem mil trocas ela conta quanto andou.

## Por que olhar só os vizinhos

| Jeito de avaliar uma troca | O que percorre |
| --- | --- |
| Somar a festa de novo | Todas as relações de 2 mil pessoas |
| Só o efeito da troca | Umas seis relações de cada um dos dois |

Na medição final, o primeiro jeito testou cerca de **15 mil** trocas em 3 segundos. O segundo testou **10 milhões** em menos de 1 segundo. Parte da distância é do processador lento da página, que não atinge o worker, mas ela não chega nem perto de explicar tudo.

## Aceitar o pior ajuda?

Medimos seis sorteios de cada, com e sem a fase de chacoalhar forte. Os valores são o incômodo médio no fim:

| Festa e número de trocas | Só aceita o que melhora | Com recozimento |
| --- | --- | --- |
| 240 pessoas, 3 milhões | 181 | **147** |
| 2 mil pessoas, 3 milhões | **1727** | 1879 |
| 2 mil pessoas, 10 milhões | 1576 | **1524** |

A linha do meio surpreende. Com **pouco tempo**, chacoalhar é desperdício, e a versão teimosa ganha. Com tempo, o recozimento passa à frente. Como a conta não trava a tela, demos a ela 10 milhões de trocas.

## O painel

Ele mostra o que falta resolver e traz o caminho sem mouse: escolher a pessoa, escolher a mesa, sentar.

```vue src/ui/Painel.vue
<script setup lang="ts">
import { computed, ref } from 'vue'
import { quebradas } from '../dominio/salao.ts'
import { useOficina } from './oficina.ts'

const { editor, vista, festa, pessoas } = useOficina()

const problemas = computed(() => quebradas(festa.regras, vista.mesaDe))
const emPe = computed(() => festa.convidados.filter((c) => !vista.mesaDe.has(c.id)))
const comVaga = computed(() => [...vista.assentos].filter(([, cadeiras]) => cadeiras.includes(null)))

const quem = ref('')
// Uma lista de sugestões com todo mundo seria a maior parte do HTML da página.
const sugestoes = computed(() => {
  const busca = quem.value.toLocaleLowerCase()
  return busca.length < 2 ? [] : festa.convidados.filter((c) => c.nome.toLocaleLowerCase().startsWith(busca)).slice(0, 20)
})
const mesa = ref('')
function sentar() {
  const pessoa = festa.convidados.find((c) => c.nome === quem.value)
  const cadeira = vista.assentos.get(mesa.value)?.indexOf(null) ?? -1
  if (pessoa && cadeira >= 0) editor.sentar(pessoa.id, { mesa: mesa.value, cadeira })
}
</script>

<template>
  <aside>
    <form @submit.prevent="sentar">
      <label>Convidado <input v-model="quem" list="convidados" required /></label>
      <datalist id="convidados"><option v-for="c in sugestoes" :key="c.id" :value="c.nome" /></datalist>
      <label>
        Mesa com vaga
        <select v-model="mesa" required>
          <option v-for="[id] in comVaga" :key="id" :value="id">{{ vista.mesas.get(id)?.nome }}</option>
        </select>
      </label>
      <button>Sentar</button>
    </form>
    <h2>{{ problemas.length }} pedidos não atendidos</h2>
    <ul>
      <li v-for="r in problemas.slice(0, 30)" :key="`${r.a} ${r.b}`">
        {{ pessoas.get(r.a)?.nome }} {{ r.tipo === 'longe' ? 'está perto de' : 'está longe de' }} {{ pessoas.get(r.b)?.nome }}
      </li>
    </ul>
    <h2>{{ emPe.length }} em pé</h2>
    <ul><li v-for="c in emPe.slice(0, 30)" :key="c.id">{{ c.nome }}</li></ul>
  </aside>
</template>
```

O `quebradas` é a mesma função que os testes usam. Como está num `computed`, só refaz quando alguém muda de mesa. Arrastar uma mesa não a acorda.

> [!nao] Confiar só na conta rápida
>
> Somar diferenças milhões de vezes é ótimo até um sinal trocado estragar tudo em silêncio. Por isso um teste compara o total acumulado com o `incomodo` calculado do zero. Eles precisam ser **iguais**, não parecidos.

> [!atencao] O que ela não garante
>
> O resultado é bom, mas ninguém prova que é o melhor. Na festa de dois mil, todos os pedidos foram atendidos, e ainda assim cerca de duas em cada três famílias ficaram divididas entre mesas. Famílias de seis em mesas de dez não se encaixam sem sobra.
