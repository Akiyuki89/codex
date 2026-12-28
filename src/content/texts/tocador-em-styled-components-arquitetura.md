> [!definicao]
>
> **Arquitetura limpa** aqui é uma divisão de assuntos. O **núcleo** sabe o que é tocar, pausar e repetir. O **estilo** sabe de cores e tamanhos. A **tela** junta os dois. O núcleo não conhece os outros.

> [!analogia] O furo do fone
>
> O aparelho de som tem um furo redondo. Ele não quer saber se você plugou um fone barato, uma caixa grande ou o som do carro. Ele manda a música pelo furo. O nosso `Som` é esse furo: no navegador, atende o `<audio>`; no servidor, ninguém; no teste, um **aparelho de mentira** que anota tudo.

```animacao
furo-do-fone-styled
```

## Quem conhece quem

| Pasta | Pergunta que responde | Pode usar |
| --- | --- | --- |
| `nucleo/` | Acabou a música, e agora? | Ninguém |
| `estilo/` | Que cores e movimentos existem? | A biblioteca de estilo |
| `pecas/` | Como é um botão? | O estilo |
| `telas/` | Onde cada coisa fica? | Todas as de cima |
| `navegador/`, `servidor/` | Em que lugar isto roda? | Todas |

## As regras

```ts src/nucleo/fila.ts
/** As regras do tocador. Nada aqui sabe de React, de estilo ou de som. */
export type Faixa = { id: string; titulo: string; artista: string; segundos: number; tom: number }
export type Repetir = 'nao' | 'tudo' | 'uma'
export type Estado = { fila: readonly Faixa[]; atual: number; tocando: boolean; repetir: Repetir; aviso: string }

export type Acao =
  | { tipo: 'tocar'; indice?: number }
  | { tipo: 'pausar'; aviso?: string }
  | { tipo: 'proxima' }
  | { tipo: 'anterior'; ouvidos: number }
  | { tipo: 'acabou' }
  | { tipo: 'repetir' }

const seguinte: Record<Repetir, Repetir> = { nao: 'tudo', tudo: 'uma', uma: 'nao' }

export const inicio = (fila: readonly Faixa[]): Estado => ({ fila, atual: 0, tocando: false, repetir: 'nao', aviso: '' })

export function mudar(estado: Estado, acao: Acao): Estado {
  const ultima = estado.fila.length - 1
  const ir = (atual: number): Estado => ({ ...estado, atual, tocando: true, aviso: '' })
  switch (acao.tipo) {
    case 'tocar':
      return ir(acao.indice ?? estado.atual)
    case 'pausar':
      return { ...estado, tocando: false, aviso: acao.aviso ?? '' }
    case 'proxima':
      return ir(estado.atual === ultima ? 0 : estado.atual + 1)
    case 'anterior':
      // Como nos aparelhos: depois de três segundos, "anterior" volta ao começo da mesma música.
      return ir(acao.ouvidos > 3 || estado.atual === 0 ? estado.atual : estado.atual - 1)
    case 'acabou':
      if (estado.repetir === 'uma') return ir(estado.atual)
      if (estado.atual < ultima) return ir(estado.atual + 1)
      return estado.repetir === 'tudo' ? ir(0) : { ...estado, tocando: false }
    case 'repetir':
      return { ...estado, repetir: seguinte[estado.repetir] }
  }
}

export const relogio = (segundos: number) => `${Math.floor(segundos / 60)}:${String(Math.floor(segundos % 60)).padStart(2, '0')}`
```

Não há `async`, `document` nem hora. Dê um estado e uma ação, e sai outro estado. O caso “acabou a última música com repetir ligado” se testa em um milésimo de segundo, sem ouvir nada.

## O tocador

```ts src/nucleo/tocador.ts
import { inicio, mudar, type Acao, type Estado, type Faixa } from './fila.ts'

/** O que o tocador precisa de um aparelho de som. */
export interface Som {
  /** Rejeita com NotAllowedError quando o navegador ainda não deixa tocar. */
  tocar(faixa: Faixa, doComeco: boolean): Promise<void>
  pausar(): void
  irPara(segundos: number): void
  quandoAndar(avisar: (segundos: number) => void): void
  quandoAcabar(avisar: () => void): void
}

export type Tocador = ReturnType<typeof criarTocador>

export function criarTocador(som: Som, fila: readonly Faixa[]) {
  let estado = inicio(fila)
  let ouvidos = 0
  let pedido = 0
  const telas = new Set<() => void>()
  const ponteiros = new Set<(segundos: number) => void>()

  function andar(segundos: number) {
    ouvidos = segundos
    for (const avisar of ponteiros) avisar(segundos)
  }

  async function fazer(acao: Acao) {
    const antes = estado
    estado = mudar(estado, acao)
    for (const avisar of telas) avisar()
    if (acao.tipo === 'repetir') return
    if (!estado.tocando) return som.pausar()

    const doComeco = acao.tipo !== 'tocar' || antes.atual !== estado.atual
    if (doComeco) andar(0)
    const meu = ++pedido
    try {
      await som.tocar(estado.fila[estado.atual]!, doComeco)
    } catch (erro) {
      // Quem aperta "próxima" três vezes interrompe as duas primeiras. Só a última conta.
      if (meu !== pedido || !estado.tocando) return
      const bloqueado = erro instanceof Error && erro.name === 'NotAllowedError'
      await fazer({ tipo: 'pausar', aviso: bloqueado ? 'Aperte tocar para liberar o som.' : 'Não deu para tocar esta música.' })
    }
  }

  som.quandoAndar(andar)
  som.quandoAcabar(() => void fazer({ tipo: 'acabou' }))

  return {
    ler: (): Estado => estado,
    assinar: (avisar: () => void) => (telas.add(avisar), () => void telas.delete(avisar)),
    /** Caminho separado: anda várias vezes por segundo e não pode redesenhar a tela. */
    seguirPonteiro: (avisar: (segundos: number) => void) => (ponteiros.add(avisar), avisar(ouvidos), () => void ponteiros.delete(avisar)),
    tocarOuPausar: () => fazer({ tipo: estado.tocando ? 'pausar' : 'tocar' }),
    escolher: (indice: number) => fazer({ tipo: 'tocar', indice }),
    proxima: () => fazer({ tipo: 'proxima' }),
    anterior: () => fazer({ tipo: 'anterior', ouvidos }),
    trocarRepetir: () => fazer({ tipo: 'repetir' }),
    irPara(segundos: number) {
      som.irPara(segundos)
      andar(segundos)
    },
  }
}
```

Olhe três coisas:

- **Dois tipos de aviso.** `assinar` serve às telas e dispara quando muda a música ou o botão. `seguirPonteiro` dispara várias vezes por segundo e fala só com a barra. Misturar os dois faria a tela inteira se redesenhar quatro vezes por segundo.
- **O número do pedido.** O navegador **rejeita** o `play()` da música que foi interrompida. Quem aperta “próxima” três vezes gera dois erros que não querem dizer nada. Só o erro do último pedido interessa.
- **`NotAllowedError`.** Os navegadores não deixam uma página fazer barulho antes de a pessoa mexer nela. O tocador volta para “tocar” e explica, em vez de fingir que está tocando.

## Do núcleo ao React

O React já tem a peça que liga uma fonte externa à tela:

```tsx
const { fila, atual, tocando } = useSyncExternalStore(tocador.assinar, tocador.ler, tocador.ler)
```

O primeiro argumento é como assinar. O segundo é como ler no navegador. O terceiro é como ler **no servidor**. Não é preciso instalar um gerenciador de estado.

> [!nao] Guardar a música no `useState` da tela
>
> Funciona até a pessoa abrir outra tela: o componente some, e a música para. O som é do aplicativo, e a tela só olha para ele.

> [!atencao] Vale para telas simples?
>
> Um formulário de contato não precisa disto. Aqui há um aparelho externo que falha, avisa e se atropela. Separá-lo permitiu provocar cada falha num teste, sem caixa de som.
