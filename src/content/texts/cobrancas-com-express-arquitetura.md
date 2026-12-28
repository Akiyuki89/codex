> [!definicao]
>
> **Arquitetura limpa** é deixar a regra do negócio no centro e tudo o que é ferramenta do lado de fora. O centro diz do que precisa por meio de **portas**, e as ferramentas se encaixam nelas.

> [!analogia] O campo muda, a regra não
>
> O futebol tem as mesmas regras na grama, na areia e na quadra da escola. Gol é gol. O regulamento **não menciona** o tipo de piso, e por isso serve para todos. Aqui, o regulamento é o domínio, e o Express e o SQLite são o gramado do dia.

```animacao
campo-muda-regra-nao-express
```

## Quem pode conhecer quem

| Camada | Pergunta que responde | Pode importar |
| --- | --- | --- |
| Domínio | O que é permitido? | Nada de fora dele |
| Aplicação | Em que ordem as coisas acontecem? | O domínio |
| Infra e HTTP | Com que ferramenta? | As duas de cima |

Um jeito rápido de conferir: abra `src/dominio` e leia os `import`. Nenhum sai da pasta.

## A regra da cobrança

Uma cobrança nasce `pendente` e termina `paga` ou `recusada`. Depois disso, não muda mais.

```ts src/dominio/cobranca.ts
export type Resultado = 'paga' | 'recusada'

export type Cobranca = {
  id: string
  lojista: string
  centavos: number
  descricao: string
  situacao: 'pendente' | Resultado
}

export class RegraQuebrada extends Error {
  readonly motivo: 'inexistente' | 'chave-reaproveitada' | 'conflito' | 'desequilibrio'
  constructor(motivo: RegraQuebrada['motivo'], mensagem: string) {
    super(mensagem)
    this.motivo = motivo
  }
}

/** Devolve a cobrança concluída, ou null se este mesmo resultado já tinha chegado antes. */
export function concluir(c: Cobranca, resultado: Resultado, centavos: number): Cobranca | null {
  if (centavos !== c.centavos)
    throw new RegraQuebrada('conflito', `A cobrança ${c.id} é de ${c.centavos} centavos, e o aviso diz ${centavos}`)
  if (c.situacao === resultado) return null
  if (c.situacao !== 'pendente') throw new RegraQuebrada('conflito', `A cobrança ${c.id} já está ${c.situacao}`)
  return { ...c, situacao: resultado }
}
```

O detalhe que evita prejuízo é o `null`. Avisos de pagamento chegam **repetidos** na vida real. Receber “paga” de novo não é erro, e também não pode somar dinheiro outra vez. O `null` diz: “já sei, nada a fazer”.

## As portas

```ts src/aplicacao/portas.ts
import type { Cobranca } from '../dominio/cobranca.ts'
import type { NoExtrato } from '../dominio/conciliacao.ts'
import type { Linha } from '../dominio/livro.ts'

/** Tudo o que acontece dentro do trabalho é gravado junto, ou nada é. */
export interface Cofre {
  transacao<T>(trabalho: (t: Tabelas) => T): Promise<T>
  ler<T>(consulta: (t: Tabelas) => T): T
}

export interface Tabelas {
  cobrancas: {
    criar(c: Cobranca): void
    buscar(id: string): Cobranca | undefined
    mudarSituacao(c: Cobranca): void
    entre(desde: string, ate: string): Iterable<Cobranca>
  }
  chaves: {
    buscar(lojista: string, chave: string): { conteudo: string; cobranca: string } | undefined
    guardar(lojista: string, chave: string, conteudo: string, cobranca: string): void
  }
  livro: {
    lancar(movimento: string, linhas: Linha[]): void
    saldo(conta: string): number
  }
  saida: {
    por(m: Pick<Mensagem, 'destino' | 'tipo' | 'corpo'>): void
    /** Empresta mensagens até `devolverEm`. Quem não devolver a tempo perde a vez. */
    pegar(pedido: { agora: number; devolverEm: number; limite: number; menos: string[] }): Mensagem[]
    apagar(id: number): void
    adiar(id: number, para: number | null, erro: string): void
  }
}

export type Mensagem = { id: number; destino: string; tipo: 'cobrar' | 'avisar'; corpo: string; tentativas: number }

export interface Carteiro {
  /** Só termina bem se o destino confirmou que recebeu. */
  entregar(m: Mensagem): Promise<void>
}

export interface Operadora {
  extrato(desde: string, ate: string): AsyncIterable<NoExtrato>
}

export type Relogio = () => number
```

Duas promessas merecem calma:

- **`transacao`** recebe uma função e grava tudo o que ela fizer **de uma vez**. Se algo falhar no meio, nada fica. O nome técnico é *transação*, o mesmo de [transações no Express](/conceitos/transacoes-no-express).
- **`pegar`** não tira a mensagem da caixa. Ela **empresta** até uma hora marcada. Se quem pegou morrer, a mensagem volta a ficar disponível.

## O caso de uso

```ts src/aplicacao/cobrancas.ts
import { concluir, RegraQuebrada, type Cobranca, type Resultado } from '../dominio/cobranca.ts'
import { contaDoLojista, recebimento } from '../dominio/livro.ts'
import type { Cofre } from './portas.ts'

type Pecas = { cofre: Cofre; novoId: () => string; tocarCampainha: () => void }
type Pedido = { lojista: string; chave: string; centavos: number; descricao: string }

export function criarCobrancas({ cofre, novoId, tocarCampainha }: Pecas) {
  return {
    /** Anota a intenção. Quem fala com a operadora é o entregador, depois. */
    async cobrar({ lojista, chave, centavos, descricao }: Pedido) {
      const conteudo = JSON.stringify([centavos, descricao])
      const resposta = await cofre.transacao((t) => {
        const antiga = t.chaves.buscar(lojista, chave)
        if (antiga) {
          if (antiga.conteudo !== conteudo)
            throw new RegraQuebrada('chave-reaproveitada', 'Esta chave já foi usada com outros dados')
          return { cobranca: t.cobrancas.buscar(antiga.cobranca)!, repetida: true }
        }
        const cobranca: Cobranca = { id: novoId(), lojista, centavos, descricao, situacao: 'pendente' }
        t.cobrancas.criar(cobranca)
        t.chaves.guardar(lojista, chave, conteudo, cobranca.id)
        t.saida.por({ destino: 'operadora', tipo: 'cobrar', corpo: JSON.stringify({ cobranca: cobranca.id, centavos }) })
        return { cobranca, repetida: false }
      })
      if (!resposta.repetida) tocarCampainha()
      return resposta
    },

    /** Recebe o resultado da operadora. Pode chegar duas vezes, e só a primeira conta. */
    async concluir(aviso: { cobranca: string; situacao: Resultado; centavos: number }) {
      const mudou = await cofre.transacao((t) => {
        const atual = t.cobrancas.buscar(aviso.cobranca)
        if (!atual) throw new RegraQuebrada('inexistente', `Não existe a cobrança ${aviso.cobranca}`)
        const nova = concluir(atual, aviso.situacao, aviso.centavos)
        if (!nova) return false
        t.cobrancas.mudarSituacao(nova)
        if (nova.situacao === 'paga') t.livro.lancar(nova.id, recebimento(nova))
        t.saida.por({
          destino: contaDoLojista(nova.lojista),
          tipo: 'avisar',
          corpo: JSON.stringify({ cobranca: nova.id, situacao: nova.situacao, centavos: nova.centavos }),
        })
        return true
      })
      if (mudou) tocarCampainha()
      return mudou
    },

    buscar(lojista: string, id: string) {
      const cobranca = cofre.ler((t) => t.cobrancas.buscar(id))
      // A cobrança de outra loja responde igual à que não existe, para não dar pistas.
      if (cobranca?.lojista !== lojista) throw new RegraQuebrada('inexistente', `Não existe a cobrança ${id}`)
      return cobranca
    },

    /** Quanto devemos ao lojista. No livro, dívida nossa é número negativo. */
    saldo: (lojista: string) => 0 - cofre.ler((t) => t.livro.saldo(contaDoLojista(lojista))),
  }
}

export type Cobrancas = ReturnType<typeof criarCobrancas>
```

Leia `cobrar` em voz alta: procura a chave, cria a cobrança, guarda a chave, deixa o recado. São três gravações dentro de **uma** transação. Não existe o instante em que a cobrança está no banco e o recado não está.

`concluir` tem o mesmo desenho: muda a situação, lança no livro e deixa o recado para a loja, tudo junto.

> [!nao] Passar `req` e `res` para o caso de uso
>
> Quando a regra recebe o objeto do Express, ela só pode ser chamada por uma rota. Aqui `concluir` é usada por **dois** caminhos: o webhook e a conciliação diária, que nem tem servidor HTTP.

> [!atencao] O preço das camadas
>
> São mais arquivos e mais nomes para aprender. Num cadastro de três telas, isso atrapalha. Compensa quando há dinheiro, regra que muda e mais de um jeito de entrar no sistema, que é o caso daqui.
