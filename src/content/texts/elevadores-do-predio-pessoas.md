> [!definicao]
>
> Uma **semente** é o número que dá partida no sorteio. O computador não sorteia de verdade: ele faz uma conta que parece bagunça. Com o mesmo número de partida, **a bagunça sai igual**.

> [!analogia] O baralho com receita
>
> Dois amigos têm baralhos novos, na mesma ordem. Os dois embaralham seguindo a mesma receita: corta no 20, passa três para baixo, corta no 11. No fim, **os baralhos estão embaralhados e idênticos**. A semente é a receita.

```animacao
baralho-com-receita-elevador
```

## Por que não usar Math.random

O `Math.random` não aceita semente. Se ele mostrasse uma falha às três da tarde, ninguém conseguiria vê-la de novo. Com semente, a falha tem endereço: "dia 7, às 8h50".

```ts src/dominio/dia.ts
import type { Pessoa, Predio } from './predio.ts'

/** Sorteio com semente: a mesma semente dá sempre a mesma sequência de números entre 0 e 1. */
export function sorteio(semente: number): () => number {
  let a = semente >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = Math.imul(a ^ (a >>> 15), a | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export const HORA = 3_600_000
/** O expediente começa às 8h. Cada momento tem a sua parte das pessoas e o seu costume. */
const momentos = [
  { de: 0, ate: 1, parte: 0.3, sobe: 0.9, desce: 0.02 }, // a entrada
  { de: 1, ate: 4, parte: 0.12, sobe: 0.3, desce: 0.3 },
  { de: 4, ate: 6, parte: 0.3, sobe: 0.45, desce: 0.45 }, // o almoço
  { de: 6, ate: 9, parte: 0.08, sobe: 0.3, desce: 0.3 },
  { de: 9, ate: 10, parte: 0.2, sobe: 0.02, desce: 0.9 }, // a saída
]

/** Inventa um dia inteiro de viagens. As pessoas nascem antes, e todas as estratégias recebem as mesmas. */
export function sortearDia(semente: number, predio: Predio, viagens: number): Pessoa[] {
  const sorte = sorteio(semente)
  const inteiro = (ate: number) => Math.floor(sorte() * ate)
  const andarAlto = () => 1 + inteiro(predio.andares - 1)
  const pessoas: Pessoa[] = []
  for (const m of momentos) {
    for (let i = Math.round(viagens * m.parte); i > 0; i--) {
      const jeito = sorte()
      const de = jeito < m.sobe ? 0 : andarAlto()
      let para = jeito >= m.sobe && jeito < m.sobe + m.desce ? 0 : andarAlto()
      if (para === de) para = de === 1 ? 2 : de - 1
      const chegada = m.de * HORA + inteiro((m.ate - m.de) * HORA)
      pessoas.push(criarPessoa(pessoas.length, de, para, chegada, 120_000 + inteiro(180_000)))
    }
  }
  return pessoas
}

export const criarPessoa = (id: number, de: number, para: number, chegada: number, paciencia = Infinity): Pessoa => ({
  id, de, para, chegada, paciencia,
  situacao: 'esperando', andar: de, cabine: null, embarque: 0, desembarque: 0, sairDaFila: () => {},
})
```

Para onde olhar:

- **`sorteio` é uma função que devolve outra função.** O número `a` fica guardado dentro dela, e cada chamada o empurra adiante.
- **`momentos` é uma tabela.** Para simular um hospital ou um prédio de moradia, mudam os números, e não o código.
- **Todas as pessoas nascem antes da simulação.** Se fossem sorteadas durante, uma regra mais rápida faria o sorteio andar em outra ordem, e cada uma enfrentaria um dia diferente. A comparação não valeria nada.

A conta do sorteio é conhecida como *mulberry32*. Ela serve para simular e para jogos. **Nunca para senhas**: quem descobre a semente descobre tudo.

## A cabine

A cabine é um objeto com estado e responsabilidade:

```ts src/dominio/cabine.ts
import type { Direcao, Paradas, Pessoa, Visao } from './predio.ts'

/** Uma cabine cuida do que é dela: onde está, quem leva e onde vai parar. */
export class Cabine implements Visao {
  readonly numero: number
  readonly capacidade: number
  andar = 0
  direcao: Direcao | 0 = 0
  estado: 'parada' | 'andando' | 'porta' = 'parada'
  quebrada = false
  paradas: Paradas
  #passageiros: Pessoa[] = []
  #reservas = new Set<Pessoa>()

  constructor(numero: number, capacidade: number, paradas: Paradas) {
    this.numero = numero
    this.capacidade = capacidade
    this.paradas = paradas
  }

  get dentro() {
    return this.#passageiros.length
  }

  get cheia() {
    return this.#passageiros.length >= this.capacidade
  }

  get reservas() {
    return this.#reservas.size
  }

  vaiA(andar: number) {
    for (const p of this.#reservas) if (p.para === andar) return true
    return this.leva((p) => p.para === andar)
  }

  reservar(pessoa: Pessoa) {
    pessoa.cabine?.esquecer(pessoa)
    pessoa.cabine = this
    this.#reservas.add(pessoa)
  }

  esquecer(pessoa: Pessoa) {
    pessoa.cabine = null
    this.#reservas.delete(pessoa)
  }

  reservadosEm(andar?: number) {
    return [...this.#reservas].filter((p) => andar === undefined || p.andar === andar)
  }

  esperadaEm(andar: number) {
    for (const p of this.#reservas) if (p.andar === andar) return true
    return false
  }

  receber(pessoa: Pessoa) {
    if (this.cheia) throw new Error(`cabine ${this.numero} passou da lotação`)
    this.#passageiros.push(pessoa)
    this.paradas.por(pessoa.para)
  }

  /** Tira de dentro quem atende à condição e devolve essa gente. */
  soltar(quem: (p: Pessoa) => boolean): Pessoa[] {
    const saindo = this.#passageiros.filter(quem)
    if (saindo.length > 0) this.#passageiros = this.#passageiros.filter((p) => !quem(p))
    return saindo
  }

  leva(quem: (p: Pessoa) => boolean) {
    return this.#passageiros.some(quem)
  }
}
```

Para onde olhar:

- **`#passageiros` e `#reservas` são privados.** De fora, ninguém põe uma pessoa na cabine sem passar por `receber`, que confere a lotação.
- **A reserva tem dono dos dois lados.** A cabine sabe quem espera por ela, e a pessoa sabe qual cabine vem. `reservar` e `esquecer` mudam os dois juntos.
- **`vaiA` olha também as reservas.** É o que permite a uma das regras juntar quem vai para o mesmo andar.

Repare no que a cabine **não** sabe: que horas são, qual regra está em uso e o que existe nos andares. Isso é assunto da simulação.

## Juntar as peças

Um arquivo pequeno liga os contratos às estruturas de verdade:

```ts src/montar.ts
import type { Estruturas, Predio } from './dominio/predio.ts'
import { Arvore } from './estruturas/arvore.ts'
import { FilaDePrioridade } from './estruturas/fila-de-prioridade.ts'
import { ListaLigada } from './estruturas/lista-ligada.ts'

export const estruturas: Estruturas = {
  agenda: () => new FilaDePrioridade(),
  fila: () => new ListaLigada(),
  paradas: () => new Arvore(),
}

export const predio: Predio = { andares: 20, cabines: 4, capacidade: 10 }
export const VIAGENS = 2000
```

## Ver o prédio

```ts src/ver.ts
import { HORA, sortearDia } from './dominio/dia.ts'
import { estrategias } from './dominio/estrategias.ts'
import { Simulacao } from './dominio/simulacao.ts'
import { estruturas, predio, VIAGENS } from './montar.ts'

// node src/ver.ts <semente> <hora> <estratégia>
const [semente = '7', hora = '08:40', nome = 'varredura'] = process.argv.slice(2)
const [h = 8, m = 0] = hora.split(':').map(Number)
const estrategia = estrategias.find((e) => e.nome === nome)
if (!estrategia) throw new Error(`Estratégias: ${estrategias.map((e) => e.nome).join(', ')}`)

const simulacao = new Simulacao(predio, estrategia, estruturas, sortearDia(Number(semente), predio, VIAGENS))
const ate = (h - 8) * HORA + m * 60_000
while (simulacao.agora < ate && simulacao.passo());

const seta = { '1': '↑', '0': ' ', '-1': '↓' }
for (let andar = predio.andares - 1; andar >= 0; andar--) {
  const pocos = simulacao.cabines.map((c) => (c.andar === andar ? `[${String(c.dentro).padStart(2)}${seta[c.direcao]}]` : '  |  '))
  console.log(String(andar).padStart(2), pocos.join(' '), '☺'.repeat(simulacao.filas[andar]!.tamanho))
}
console.log(`\nsemente ${semente}, ${hora}, ${nome}: ${simulacao.eventos} acontecimentos, impressão ${simulacao.digital.toString(16)}`)
```

```bash
node src/ver.ts 7 08:50 varredura
```

O final do desenho, sem os andares vazios do meio:

```text
14   |     |   [ 0↓]   |
13   |   [ 2↑]   |     |
 3 [ 3↑]   |     |     |
 0   |     |     |     |   ☺☺☺☺

semente 7, 08:50, varredura: 3718 acontecimentos, impressão b853ab25
```

Cada `[ 3↑]` é uma cabine com três pessoas, subindo. Cada `☺` é alguém esperando. Rode de novo e o desenho será o mesmo, até a última letra da impressão.

Trocando a regra para `"mais perto"`, o mesmo minuto mostra **35 pessoas no térreo**. O motivo está no artigo das estratégias.

> [!nao] Usar um sorteio só para tudo
>
> Se um dia você sortear também as quebras com a mesma função, acrescentar uma quebra muda todas as pessoas seguintes. Dê uma semente a cada assunto.

> [!atencao] Dia sorteado é dia médio
>
> Os momentos do dia foram inventados por nós. Num prédio real, eles sairiam da contagem de pessoas na portaria. A regra vencedora pode mudar com o costume do lugar.
