> [!definicao]
>
> O projeto é um **simulador**: um programa que imita um prédio com elevadores, pessoas chegando, filas e portas abrindo. Ele existe para responder a uma pergunta que custaria caro testar no prédio de verdade: **qual regra de atendimento é melhor?**

> [!analogia] O jogo de tabuleiro
>
> Perdeu o peão? Joga-se com uma tampinha, e o jogo continua igual, porque **as regras estão no manual, e não no plástico**. Aqui também: as regras do prédio ficam de um lado, as peças que guardam os dados ficam do outro, e dá para trocar as peças no meio do campeonato.

```animacao
regras-e-pecas-elevador
```

## O que o programa faz

- Inventa um dia de trabalho: entrada às 8h, almoço, saída às 17h.
- Move quatro cabines de dez lugares por vinte andares.
- Faz as pessoas esperarem, entrarem, descerem ou desistirem e irem pela escada.
- Quebra cabines com gente dentro e as conserta depois.
- Compara três regras de atendimento e mostra o placar.

## Os perigos

| Perigo | Solução no projeto |
| --- | --- |
| A cabine vai sempre ao andar mais próximo e **esquece** quem está longe | Regra de varredura, e um teste que mede a espera do esquecido |
| Duas coisas acontecem na mesma hora e a ordem muda conforme a peça usada | Desempate por ordem de marcação |
| A cabine quebra e quem ela ia buscar espera para sempre | Reservas com dono, refeitas na quebra |
| Um aviso antigo tira da fila quem já embarcou | Conferir a situação antes de obedecer ao aviso |
| Simular cem dias demora demais | Pular de acontecimento em acontecimento, com a estrutura certa para achar o próximo |

O segundo e o quarto são os traiçoeiros. O programa não quebra: ele dá um resultado errado com cara de certo.

## As camadas

```ramos
Quem conhece quem
montar | escolhe as peças concretas
dominio | regras do prédio e contratos
dominio | não importa nenhuma estrutura
estruturas | monte, lista ligada e árvore
estruturas | não sabem que existe elevador
```

```arvore
elevadores/
  package.json # comandos
  tsconfig.json # conferência de tipos
  src/
    dominio/
      predio.ts # contratos e tempos
      cabine.ts # o que cada cabine cuida
      dia.ts # sorteio das pessoas
      simulacao.ts # os acontecimentos
      estrategias.ts # as três regras
      resultado.ts # o placar
    estruturas/
      fila-de-prioridade.ts
      lista-ligada.ts
      arvore.ts
    montar.ts # junta tudo
    ver.ts # desenha o prédio
    comparar.ts # campeonato
  medir/
    ingenuas.ts # as peças com vetor
    medir.ts # cronômetro
  testes/
    estruturas.test.ts
    simulacao.test.ts
```

## Os contratos

Um **contrato** diz o que uma peça sabe fazer, sem dizer como. Em TypeScript ele se chama `interface`:

```ts src/dominio/predio.ts
import type { Cabine } from './cabine.ts'

export type Direcao = 1 | -1

export interface Predio {
  andares: number
  cabines: number
  capacidade: number
}

/** Quanto demora cada coisa, em milissegundos inteiros. */
export const TEMPO = { andar: 1500, arrancar: 1500, porta: 4000, passar: 1000 }

export interface Pessoa {
  readonly id: number
  readonly de: number
  readonly para: number
  readonly chegada: number
  /** Quanto tempo ela espera antes de ir pela escada. */
  readonly paciencia: number
  situacao: 'esperando' | 'dentro' | 'chegou' | 'desistiu'
  andar: number
  /** A cabine que ficou de vir buscar. */
  cabine: Cabine | null
  embarque: number
  desembarque: number
  sairDaFila: () => void
}

export const direcaoDe = (p: Pessoa): Direcao => (p.para > p.andar ? 1 : -1)

// O que a simulação pede às estruturas de dados. Quem monta o programa escolhe quais.
export interface Agenda<T> {
  marcar(quando: number, valor: T): void
  tirar(): { quando: number; valor: T } | null
}
export interface Fila<T> extends Iterable<T> {
  readonly tamanho: number
  entrar(valor: T): () => void
}
export interface Paradas {
  por(andar: number): void
  tirar(andar: number): void
  tem(andar: number): boolean
  acima(andar: number): number | null
  abaixo(andar: number): number | null
}
export interface Estruturas {
  agenda<T>(): Agenda<T>
  fila<T>(): Fila<T>
  paradas(): Paradas
}

/** O que uma estratégia pode ver de uma cabine. Ela olha, e não mexe. */
export interface Visao {
  readonly numero: number
  readonly andar: number
  readonly direcao: Direcao | 0
  readonly dentro: number
  /** Gente que ainda vai embarcar nela. */
  readonly reservas: number
  /** Alguém que ela leva, ou que reservou lugar, vai descer aqui? */
  vaiA(andar: number): boolean
  readonly capacidade: number
  readonly paradas: Pick<Paradas, 'tem' | 'acima' | 'abaixo'>
}
```

Repare em três coisas:

- **Tempo em milissegundos inteiros.** Somar 1,5 segundo muitas vezes, em ordens diferentes, pode dar finais diferentes na última casa. Com inteiros, isso não acontece.
- **`entrar` devolve uma função.** Quem entra na fila recebe o próprio jeito de sair dela. O [artigo das filas](/conceitos/elevadores-do-predio-filas-e-paradas) mostra por quê.
- **`Visao` é tudo `readonly`.** A regra de atendimento olha a cabine e responde. Quem mexe na cabine é a simulação.

## Os três jeitos de programar, juntos

| Jeito | Onde aparece | Por que ali |
| --- | --- | --- |
| Orientado a objetos | `Cabine`, `Simulacao` | Há um estado que muda, e alguém precisa cuidar dele |
| Funcional | `estrategias.ts`, `resultado.ts` | Entra informação, sai resposta, nada muda no caminho |
| Imperativo | `fila-de-prioridade.ts` | Mover itens passo a passo, no lugar, é o trabalho em si |

## Rodar

O Node 26 executa TypeScript direto: ele apaga os tipos e roda o que sobra. O `tsc` entra só para conferir.

```json package.json
{
  "name": "elevadores",
  "private": true,
  "type": "module",
  "engines": {
    "node": ">=24"
  },
  "scripts": {
    "conferir": "tsc",
    "ver": "node src/ver.ts",
    "comparar": "node src/comparar.ts",
    "test": "node --test testes/*.test.ts",
    "medir": "node medir/medir.ts"
  },
  "devDependencies": {
    "@types/node": "^26.6.12",
    "typescript": "^7.1.2"
  }
}
```

```json tsconfig.json
{
  "compilerOptions": {
    "target": "esnext",
    "module": "nodenext",
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "noEmit": true,
    "erasableSyntaxOnly": true,
    "allowImportingTsExtensions": true,
    "verbatimModuleSyntax": true,
    "types": ["node"]
  },
  "include": ["src", "testes", "medir"]
}
```

```bash
npm install
npm run conferir
npm test
npm run comparar
```

`erasableSyntaxOnly` avisa quando usamos algo que o Node não consegue apenas apagar, como `enum`.

> [!nao] Rodar sem conferir
>
> O Node ignora os tipos: um número no lugar de um texto passa sem aviso. Quem reclama é o `tsc`. Os dois comandos andam juntos.

> [!atencao] Um simulador não é o prédio
>
> Aqui ninguém segura a porta para um amigo, e toda cabine acelera do mesmo jeito. O resultado serve para **comparar regras entre si**. Para prometer segundos a um morador, seria preciso medir o prédio e acertar os tempos.
