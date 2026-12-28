> [!definicao]
>
> Medir desempenho é responder a duas perguntas: **quanto tempo leva** e **de quem é a culpa**. Para a segunda, troca-se uma peça de cada vez e deixa-se o resto igual.

> [!analogia] O chuveiro fraco
>
> O banho está fraco. Troca-se o chuveiro: igual. Troca-se o cano: igual. O **registro da rua** estava meio fechado. Depois de abri-lo, aí sim, o chuveiro novo faz diferença.

```animacao
registro-meio-fechado-elevador
```

## A versão com vetor

Os mesmos contratos, atendidos com o que todo mundo usa primeiro:

```ts medir/ingenuas.ts
import type { Agenda, Estruturas, Fila, Paradas } from '../src/dominio/predio.ts'

/** As mesmas três peças feitas com vetor comum. Respondem igual, por outro caminho. */
class AgendaEmVetor<T> implements Agenda<T> {
  #itens: { quando: number; valor: T }[] = []
  marcar(quando: number, valor: T) {
    this.#itens.push({ quando, valor })
  }
  tirar() {
    if (this.#itens.length === 0) return null
    let menor = 0
    for (let i = 1; i < this.#itens.length; i++) if (this.#itens[i]!.quando < this.#itens[menor]!.quando) menor = i
    return this.#itens.splice(menor, 1)[0]!
  }
}

class FilaEmVetor<T> implements Fila<T> {
  #itens: T[] = []
  get tamanho() {
    return this.#itens.length
  }
  entrar(valor: T) {
    this.#itens.push(valor)
    return () => void this.#itens.splice(this.#itens.indexOf(valor), 1)
  }
  [Symbol.iterator]() {
    return [...this.#itens][Symbol.iterator]() // cópia: alguém pode sair durante a visita
  }
}

class ParadasEmVetor implements Paradas {
  #andares: number[] = []
  por(andar: number) {
    if (!this.tem(andar)) this.#andares.push(andar)
  }
  tirar(andar: number) {
    this.#andares = this.#andares.filter((a) => a !== andar)
  }
  tem(andar: number) {
    return this.#andares.includes(andar)
  }
  acima(andar: number) {
    const lista = this.#andares.filter((a) => a > andar)
    return lista.length ? Math.min(...lista) : null
  }
  abaixo(andar: number) {
    const lista = this.#andares.filter((a) => a < andar)
    return lista.length ? Math.max(...lista) : null
  }
}

export const ingenuas: Estruturas = {
  agenda: () => new AgendaEmVetor(),
  fila: () => new FilaEmVetor(),
  paradas: () => new ParadasEmVetor(),
}
```

Não é um espantalho. É um código curto e correto, e os testes dependem dele.

## O cronômetro

```ts medir/medir.ts
import { sortearDia } from '../src/dominio/dia.ts'
import { varredura } from '../src/dominio/estrategias.ts'
import type { Estruturas, Predio } from '../src/dominio/predio.ts'
import { rodar } from '../src/dominio/resultado.ts'
import { Simulacao } from '../src/dominio/simulacao.ts'
import { estruturas } from '../src/montar.ts'
import { ingenuas } from './ingenuas.ts'

const versoes: Record<string, Estruturas> = {
  'tudo com vetor': ingenuas,
  'troca só a agenda': { ...ingenuas, agenda: estruturas.agenda },
  'troca só a fila': { ...ingenuas, fila: estruturas.fila },
  'troca só as paradas': { ...ingenuas, paradas: estruturas.paradas },
  'troca agenda e paradas': { ...estruturas, fila: ingenuas.fila },
  'as três peças': estruturas,
}
const casos: [string, Predio, number][] = [
  ['prédio comum: 20 andares, 2.000 viagens', { andares: 20, cabines: 4, capacidade: 10 }, 2_000],
  ['torre: 60 andares, 20.000 viagens', { andares: 60, cabines: 24, capacidade: 16 }, 20_000],
]

const mediana = (n: number[]) => n.toSorted((a, b) => a - b)[n.length >> 1]!

for (const [titulo, predio, viagens] of casos) {
  const tabela: Record<string, unknown> = {}
  const digitais = new Set<number>()
  for (const [nome, pecas] of Object.entries(versoes)) {
    const tempos: number[] = []
    let acontecimentos = 0
    // Ao menos três voltas, e três segundos: medida curta engana.
    for (let volta = 0, total = 0; volta < 4 || total < 3000; volta++) {
      const pessoas = sortearDia(1, predio, viagens)
      const inicio = performance.now()
      const r = rodar(new Simulacao(predio, varredura, pecas, pessoas), pessoas)
      const demorou = performance.now() - inicio
      total += demorou
      if (volta > 0) tempos.push(demorou) // a primeira é aquecimento
      digitais.add(r.digital)
      acontecimentos = r.eventos
    }
    tabela[nome] = { 'ms por dia simulado': Math.round(mediana(tempos) * 10) / 10, acontecimentos }
  }
  console.log(`\n${titulo} (${digitais.size === 1 ? 'mesma impressão digital nas seis' : 'AS VERSÕES DISCORDAM'})`)
  console.table(tabela)
}
```

Para onde olhar:

- **`{ ...ingenuas, agenda: estruturas.agenda }`** troca uma peça e deixa as outras. Os contratos do primeiro artigo pagam a conta aqui.
- **A primeira volta é jogada fora.** O motor do JavaScript otimiza o código enquanto ele roda, e a primeira vez é sempre mais lenta.
- **Cada versão roda por pelo menos três segundos**, e fica a mediana, o valor do meio. Nossa primeira medida tinha só três voltas na torre, e numa rodada ela disse que as três peças juntas não ajudavam. Era ruído.
- **As impressões digitais são comparadas.** Uma versão rápida que simula outro dia não ganhou nada.

```bash
npm run medir
```

## Os resultados

Milissegundos para simular um dia, com Node 26 num computador de 16 processadores lógicos. A impressão digital foi a mesma nas seis versões.

| Versão | Prédio comum, 2.000 viagens | Torre, 20.000 viagens |
| --- | --- | --- |
| Tudo com vetor | 31,2 | 2.689,4 |
| Troca só a agenda | 4,5 | 148,9 |
| Troca só a fila | 28,8 | 2.700,5 |
| Troca só as paradas | 27,4 | 2.732,2 |
| Troca agenda e paradas | 3,7 | 88,9 |
| As três peças | 3,6 | 87,3 |

É a última de três rodadas. As outras duas contam a mesma história, com variações de até 15% em quase todas as linhas.

**A agenda era quase tudo.** Com dez vezes mais viagens, a versão com vetor ficou 86 vezes mais lenta: há dez vezes mais acontecimentos, e cada um olha uma agenda dez vezes maior. Com as três peças, o tempo cresceu 24 vezes.

**Fila e paradas, sozinhas, não ajudaram.** Na torre, a diferença ficou dentro do ruído. O tempo delas estava escondido atrás do gargalo.

**Depois da agenda, a árvore apareceu.** De 149 para 89 na torre. É um ganho real, e teria sido fácil descartá-lo cedo demais.

**A lista ligada continuou sem fazer diferença.** De 88,9 para 87,3 é ruído. As filas do nosso prédio são curtas, e em fila curta o vetor resolve.

## O que ficou de fora

- **Núcleos do processador.** Cada dia é independente, então dias diferentes poderiam rodar em paralelo. Cem dias com três regras já levam cerca de 1,5 segundo, e não valeu a complicação.
- **Peso, energia e aceleração.** A cabine leva o mesmo tempo por andar, vazia ou cheia.
- **Uma tela.** O desenho em texto basta para investigar um minuto suspeito.

## Entregar

O programa não tem dependências para rodar. Só o Node, na versão 24 ou mais nova, e a pasta `src`. Não há etapa de construção: o que está no repositório é o que executa. As duas dependências do `package.json` servem apenas para conferir os tipos.

- [ ] `npm run conferir` sem nenhuma linha de erro
- [ ] `npm test` com os dez testes verdes
- [ ] `npm run medir` com a mesma impressão digital nas seis versões
- [ ] Tempos de `TEMPO` medidos com cronômetro no prédio real
- [ ] Tabela `momentos` feita com a contagem da portaria
- [ ] Resultado apresentado sempre com a coluna das desistências
- [ ] Semente anotada junto de cada resultado

## Para ir além

1. **Chamar as pessoas uma a uma.** Em vez de marcar as 20 mil chegadas de manhã, marque só a próxima, e cada chegada marca a seguinte. A agenda encolhe. Meça se o vetor volta a servir.
2. **Uma quarta regra.** Mande as cabines vazias esperarem no térreo antes das 8h e no alto antes das 17h. Quanto cai a espera da entrada?
3. **Voltar no tempo.** Com a semente e o número do acontecimento, dá para refazer qualquer instante. Faça o `ver.ts` andar para a frente e para trás com as setas do teclado.

> [!nao] Otimizar pelo palpite
>
> Se tivéssemos começado pela fila, que parece o centro do problema, o resultado seria zero, e talvez a conclusão de que estruturas de dados não importam.

> [!atencao] Quase 30 milissegundos já eram bons
>
> Para simular um dia num prédio comum, a versão com vetor serve. O esforço se paga porque queremos comparar centenas de dias. Sem essa necessidade, o código mais curto venceria.
