> [!definicao]
>
> Uma **estratégia** é uma regra que pode ser trocada sem mexer em quem a usa. Aqui ela responde a três perguntas: qual cabine busca esta pessoa, para onde a cabine vai agora e quem pode entrar.

> [!analogia] O cortador de grama
>
> Dá para cortar indo sempre ao **tufo mais próximo**. O canto do fundo nunca chega. Ou dá para ir **até o muro e voltar**, em linha. Parece menos esperto, e o quintal inteiro fica pronto.

```animacao
cortador-de-grama-elevador
```

## As três regras

```ts src/dominio/estrategias.ts
import { type Direcao, type Pessoa, type Visao, direcaoDe } from './predio.ts'

/** Uma estratégia são três perguntas respondidas por funções puras. */
export interface Estrategia {
  nome: string
  /** A pessoa digita o destino na entrada e só pode embarcar na cabine indicada. */
  marcaCabine: boolean
  escolher(pessoa: Pessoa, cabines: readonly Visao[]): number
  proxima(cabine: Visao): number | null
  aceita(pessoa: Pessoa, cabine: Visao): boolean
}

/** Índice do menor custo. No empate, o primeiro. */
function menor(cabines: readonly Visao[], custo: (c: Visao) => number): number {
  let [melhor, menorCusto] = [0, Infinity]
  for (const c of cabines) {
    const quanto = custo(c)
    if (quanto < menorCusto) [melhor, menorCusto] = [c.numero, quanto]
  }
  return melhor
}

const distancia = (c: Visao, andar: number) => Math.abs(c.andar - andar)

/** Vai sempre à parada mais próxima. Parece esperto, e esquece quem mora longe. */
export const maisPerto: Estrategia = {
  nome: 'mais perto',
  marcaCabine: false,
  escolher: (p, cabines) => menor(cabines, (c) => distancia(c, p.andar)),
  proxima({ andar, paradas }) {
    const [acima, abaixo] = [paradas.acima(andar), paradas.abaixo(andar)]
    if (acima === null || abaixo === null) return acima ?? abaixo
    return acima - andar <= andar - abaixo ? acima : abaixo
  },
  aceita: () => true,
}

/** Sobe até o fim dos pedidos, depois desce. É o que o seu prédio faz. */
function seguir({ andar, direcao, paradas }: Visao): number | null {
  const [acima, abaixo] = [paradas.acima(andar), paradas.abaixo(andar)]
  return direcao === -1 ? (abaixo ?? acima) : (acima ?? abaixo)
}

/** Só entra quem vai para o mesmo lado, a não ser que a viagem termine aqui. */
function mesmoLado(p: Pessoa, c: Visao): boolean {
  if (c.direcao === 0 || direcaoDe(p) === c.direcao) return true
  return (c.direcao === 1 ? c.paradas.acima(c.andar) : c.paradas.abaixo(c.andar)) === null
}

/** Quantos andares a cabine ainda roda até passar aqui indo para o lado certo. */
function volta(c: Visao, andar: number, lado: Direcao): number {
  if (c.direcao === 0) return distancia(c, andar)
  const naFrente = (andar - c.andar) * c.direcao > 0
  if (naFrente && lado === c.direcao) return distancia(c, andar)
  const adiante = (a: number) => (c.direcao === 1 ? c.paradas.acima(a) : c.paradas.abaixo(a))
  let fim = c.andar // onde ela vai virar
  for (let a = adiante(fim); a !== null; a = adiante(a)) fim = a
  return Math.abs(fim - c.andar) + Math.abs(fim - andar)
}

// Custos medidos em andares: quanto dá para rodar no tempo de uma viagem inteira e de uma parada.
const VIAGEM = 40
const PARADA = 8

const cheia = (c: Visao) => (c.dentro >= c.capacidade ? VIAGEM : 0)

export const varredura: Estrategia = {
  nome: 'varredura',
  marcaCabine: false,
  escolher: (p, cabines) => menor(cabines, (c) => volta(c, p.andar, direcaoDe(p)) + cheia(c)),
  proxima: seguir,
  aceita: mesmoLado,
}

/** Cada parada nova custa tempo a todos que estão dentro. Por isso junta quem vai para o mesmo andar. */
export const porDestino: Estrategia = {
  nome: 'por destino',
  marcaCabine: true,
  escolher: (p, cabines) =>
    menor(cabines, (c) => {
      const viagensNaFrente = Math.floor((c.dentro + c.reservas) / c.capacidade)
      return volta(c, p.andar, direcaoDe(p)) + VIAGEM * viagensNaFrente + (c.vaiA(p.para) ? 0 : PARADA)
    }),
  proxima: seguir,
  aceita: mesmoLado,
}

export const estrategias = [maisPerto, varredura, porDestino]
```

Para onde olhar:

- **Nenhuma função muda nada.** Recebem a visão da cabine e devolvem uma resposta. Dá para testar cada uma sem simular um dia.
- **`seguir` e `mesmoLado` são usadas por duas regras.** Funções soltas se combinam sem herança.
- **`volta`** calcula o caminho de verdade: se a cabine está subindo e a pessoa quer descer, ela primeiro vai até a última parada, depois vira.
- **`VIAGEM` e `PARADA` são palpites conferidos.** Testamos `PARADA` com 8, 16 e 24. Com 8, as esperas foram menores nos dois movimentos.

Esse jeito de separar a regra é o padrão [Strategy](/conceitos/strategy).

## O placar

```ts src/dominio/resultado.ts
import type { Pessoa } from './predio.ts'
import type { Simulacao } from './simulacao.ts'

export interface Resultado {
  espera: number
  p95: number
  maior: number
  viagem: number
  desistencias: number
  andares: number
  eventos: number
  digital: number
}

const segundos = (ms: number) => Math.round(ms / 100) / 10

/** Roda até o fim e resume. Quem desistiu não entra na média: por isso a coluna ao lado existe. */
export function rodar(simulacao: Simulacao, pessoas: readonly Pessoa[]): Resultado {
  const limite = 1000 + pessoas.length * 1000 // um dia normal gasta menos de 20 por pessoa
  while (simulacao.passo()) if (simulacao.eventos > limite) throw new Error('A simulação não sai do lugar')
  const entregues = pessoas.filter((p) => p.situacao === 'chegou')
  const esperas = entregues.map((p) => p.embarque - p.chegada).sort((a, b) => a - b)
  const media = (lista: number[]) => lista.reduce((total, n) => total + n, 0) / Math.max(1, lista.length)
  return {
    espera: segundos(media(esperas)),
    p95: segundos(esperas[Math.floor(esperas.length * 0.95)] ?? 0),
    maior: segundos(esperas.at(-1) ?? 0),
    viagem: segundos(media(entregues.map((p) => p.desembarque - p.chegada))),
    desistencias: pessoas.filter((p) => p.situacao === 'desistiu').length,
    andares: simulacao.andaresRodados,
    eventos: simulacao.eventos,
    digital: simulacao.digital,
  }
}
```

O limite dentro de `rodar` parece excesso de zelo. Ele nasceu de um susto, contado no [próximo artigo](/conceitos/elevadores-do-predio-falhas-e-testes).

```ts src/comparar.ts
import { sortearDia } from './dominio/dia.ts'
import { estrategias } from './dominio/estrategias.ts'
import { rodar } from './dominio/resultado.ts'
import { Simulacao } from './dominio/simulacao.ts'
import { estruturas, predio, VIAGENS } from './montar.ts'

const dias = Number(process.argv[2] ?? 30)
const viagens = Number(process.argv[3] ?? VIAGENS)
const media = (lista: number[]) => Math.round((lista.reduce((a, b) => a + b, 0) / lista.length) * 10) / 10

console.log(`${dias} dias, ${viagens} viagens por dia, ${predio.cabines} cabines\n`)
console.table(
  Object.fromEntries(
    estrategias.map((estrategia) => {
      // O dia 1 é o mesmo dia 1 para todas: a semente é o número do dia.
      const r = Array.from({ length: dias }, (_, dia) => {
        const pessoas = sortearDia(dia + 1, predio, viagens)
        return rodar(new Simulacao(predio, estrategia, estruturas, pessoas), pessoas)
      })
      return [
        estrategia.nome,
        {
          'espera (s)': media(r.map((d) => d.espera)),
          '95% até (s)': media(r.map((d) => d.p95)),
          'maior (s)': Math.max(...r.map((d) => d.maior)),
          'porta a porta (s)': media(r.map((d) => d.viagem)),
          'desistências/dia': media(r.map((d) => d.desistencias)),
          'andares/dia': Math.round(media(r.map((d) => d.andares))),
        },
      ]
    }),
  ),
)
```

```bash
node src/comparar.ts 30 2000
node src/comparar.ts 30 4000
```

Trinta dias, quatro cabines. No **dia comum**, com 2.000 viagens:

| Regra | Espera média | 95% esperam até | Porta a porta | Desistem por dia |
| --- | --- | --- | --- | --- |
| Mais perto | 23,7 s | 162,6 s | 122,9 s | 569,7 |
| Varredura | 11,9 s | 37,5 s | 43,7 s | 0,2 |
| Por destino | 14,5 s | 50,4 s | 47,1 s | 0,3 |

No **dia lotado**, com 4.000 viagens:

| Regra | Espera média | 95% esperam até | Porta a porta | Desistem por dia |
| --- | --- | --- | --- | --- |
| Mais perto | 29,8 s | 206,4 s | 145,7 s | 1.508,5 |
| Varredura | 39,9 s | 146,5 s | 76,6 s | 90,3 |
| Por destino | 29,9 s | 103,2 s | 67,6 s | 17,4 |

"Porta a porta" vai da chegada ao andar até descer no destino.

## O que os números contam

**A média engana.** No dia lotado, "mais perto" tem a menor espera média, por um fio. Só que ela conta apenas quem embarcou, e 1.508 pessoas foram pela escada. Por isso o placar tem a coluna das desistências. Uma média sem dizer quem ficou de fora é meia informação.

**Por destino perde no dia comum.** Ela reserva a cabine certa e faz a pessoa esperar por ela, mesmo com outra aberta ao lado. Com pouca gente, esse cuidado só atrasa.

**E ganha no dia lotado.** Juntar quem vai para o mesmo andar corta paradas. Com as cabines cheias, cada parada a menos libera a cabine mais cedo, e as desistências caem de 90 para 17.

Não há regra melhor em tudo. Há a melhor para um movimento.

> [!nao] Comparar em dias diferentes
>
> Rodar uma regra na segunda e outra na sexta mede a sexta. Aqui a semente é o número do dia, e as três enfrentam os mesmos trinta.

> [!atencao] O que "mais perto" tem de bom
>
> Ela roda menos: 13.056 andares por dia, contra 16.143 da varredura. Parte disso é economia, e parte é porque quase seiscentas pessoas não foram levadas. Separar as duas coisas exigiria outra medição.
