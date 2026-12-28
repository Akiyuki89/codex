> [!definicao]
>
> O **livro-razão** é o registro de todo dinheiro que entra e sai. Nas **partidas dobradas**, cada movimento aparece em duas contas ou mais, com sinais opostos, e a soma é **zero**. A **conciliação** confere esse livro com o extrato de outra empresa.

> [!analogia] A gangorra
>
> Na gangorra, um lado só sobe se o outro desce. Se os dois subirem, **alguma coisa quebrou**, e você vê de longe. O livro funciona assim: os R$ 10,00 que a operadora nos deve de um lado, e do outro os R$ 9,70 que devemos à loja e os R$ 0,30 da nossa taxa.

```animacao
gangorra-do-dinheiro-express
```

## Um movimento

| Conta | Centavos | Leitura |
| --- | --- | --- |
| `operadora` | +1.000 | A operadora nos deve |
| `lojista:padaria` | −970 | Nós devemos à padaria |
| `nossa-taxa` | −30 | O que ganhamos |
| **Soma** | **0** | Nada sumiu |

```ts src/dominio/livro.ts
import { RegraQuebrada, type Cobranca } from './cobranca.ts'

/** Positivo: alguém nos deve. Negativo: nós devemos a alguém. */
export type Linha = { conta: string; centavos: number }

/** Dinheiro não nasce nem some: o que sai de uma conta entra em outra, e a soma é zero. */
export function movimento(...linhas: Linha[]): Linha[] {
  const soma = linhas.reduce((total, l) => total + l.centavos, 0)
  if (soma !== 0 || !linhas.every((l) => Number.isSafeInteger(l.centavos)))
    throw new RegraQuebrada('desequilibrio', `O movimento soma ${soma}, e deveria somar zero`)
  return linhas.filter((l) => l.centavos !== 0)
}

const TAXA = 299 // 2,99%, em centésimos de um por cento

export const contaDoLojista = (id: string) => `lojista:${id}`

export function recebimento(c: Cobranca): Linha[] {
  const taxa = Math.round((c.centavos * TAXA) / 10_000)
  return movimento(
    { conta: 'operadora', centavos: c.centavos },
    { conta: contaDoLojista(c.lojista), centavos: -(c.centavos - taxa) },
    { conta: 'nossa-taxa', centavos: -taxa },
  )
}
```

- **Centavos inteiros.** Em JavaScript, `0.1 + 0.2` dá `0.30000000000000004`. Dinheiro não pode ter essa sobra.
- **A parte da loja é o resto.** Arredondamos só a taxa, e a loja fica com `total - taxa`. Se arredondássemos as duas partes, de vez em quando sobraria um centavo.

Duas proteções ficam no banco, naquele arquivo do [artigo da chave](/conceitos/cobrancas-com-express-idempotencia). Um gatilho atualiza `saldos` a cada lançamento, na mesma transação. Outros dois **proíbem** alterar ou apagar o livro: engano se corrige lançando o contrário, e a história fica completa.

## Andar pelas duas listas

Todo dia, a operadora publica o que cobrou. Queremos achar as diferenças sem carregar o dia inteiro na memória:

```ts src/dominio/conciliacao.ts
import type { Cobranca, Resultado } from './cobranca.ts'

export type NoExtrato = { cobranca: string; situacao: Resultado; centavos: number }

export type Divergencia = { cobranca: string } & (
  | { tipo: 'aviso-perdido'; dela: NoExtrato }
  | { tipo: 'valor-diferente' | 'situacao-diferente' | 'so-na-operadora' | 'so-aqui' }
)

/** Anda pelas duas listas ao mesmo tempo. As duas precisam chegar em ordem de id. */
export async function* comparar(nossas: Iterable<Cobranca>, delas: AsyncIterable<NoExtrato>): AsyncGenerator<Divergencia> {
  const nossa = nossas[Symbol.iterator]()
  let aqui = nossa.next()

  for await (const dela of delas) {
    while (!aqui.done && aqui.value.id < dela.cobranca) {
      yield { cobranca: aqui.value.id, tipo: 'so-aqui' }
      aqui = nossa.next()
    }
    if (aqui.done || aqui.value.id !== dela.cobranca) {
      yield { cobranca: dela.cobranca, tipo: 'so-na-operadora' }
      continue
    }
    const { id, centavos, situacao } = aqui.value
    if (centavos !== dela.centavos) yield { cobranca: id, tipo: 'valor-diferente' }
    else if (situacao === 'pendente') yield { cobranca: id, tipo: 'aviso-perdido', dela }
    else if (situacao !== dela.situacao) yield { cobranca: id, tipo: 'situacao-diferente' }
    aqui = nossa.next()
  }
  for (; !aqui.done; aqui = nossa.next()) yield { cobranca: aqui.value.id, tipo: 'so-aqui' }
}
```

Imagine duas listas de chamada em ordem alfabética, uma em cada mão. Você olha o primeiro nome das duas. Se for igual, confere e avança as duas. Se uma estiver na frente, a outra tem um nome a mais. Você nunca volta, e só olha **um nome de cada lado** por vez.

Isso exige que as listas venham na mesma ordem. Nossos números são UUID versão 7, que começam pela hora em que nasceram. Ordenar pelo número é ordenar pelo tempo.

## O extrato, linha a linha

```ts src/infra/operadora-http.ts
import type { Operadora } from '../aplicacao/portas.ts'

/** Lê o extrato linha a linha, conforme chega. Um dia inteiro nunca ocupa a memória de uma vez. */
export function operadoraHttp(url: string): Operadora {
  return {
    async *extrato(desde, ate) {
      const res = await fetch(`${url}/extrato?${new URLSearchParams({ desde, ate })}`)
      if (!res.ok || !res.body) throw new Error(`O extrato respondeu ${res.status}`)
      let resto = ''
      for await (const pedaco of res.body.pipeThrough(new TextDecoderStream())) {
        const linhas = (resto + pedaco).split('\n')
        resto = linhas.pop()!
        for (const linha of linhas) yield JSON.parse(linha)
      }
      // Todo registro termina em quebra de linha. Sobra significa extrato cortado no meio.
      if (resto) throw new Error('O extrato chegou incompleto')
    },
  }
}
```

A última conferência importa. Um extrato cortado pela metade faria centenas de cobranças boas parecerem “só aqui”. O programa prefere parar.

## O que consertar sozinho

```ts src/aplicacao/conciliar.ts
import { comparar, type Divergencia } from '../dominio/conciliacao.ts'
import type { Cobrancas } from './cobrancas.ts'
import type { Cofre, Operadora } from './portas.ts'

type Pecas = { cofre: Cofre; operadora: Operadora; cobrancas: Pick<Cobrancas, 'concluir'> }

/** Os ids nascem em ordem de hora, então um instante também serve de marcador na lista. */
export function marcador(instante: number) {
  const hora = instante.toString(16).padStart(12, '0')
  return `${hora.slice(0, 8)}-${hora.slice(8)}`
}

/** Compara o extrato da operadora com as nossas cobranças e conserta o que tem conserto seguro. */
export function criarConciliacao({ cofre, operadora, cobrancas }: Pecas) {
  return async (desde: number, ate: number) => {
    const periodo = [marcador(desde), marcador(ate)] as const
    const nossas = cofre.ler((t) => t.cobrancas.entre(...periodo))
    const paraGente: Divergencia[] = []
    let corrigidas = 0

    for await (const d of comparar(nossas, operadora.extrato(...periodo))) {
      if (d.tipo !== 'aviso-perdido') paraGente.push(d)
      else if (await cobrancas.concluir(d.dela)) corrigidas++
    }
    return { corrigidas, paraGente }
  }
}
```

| Diferença | O que é | Quem resolve |
| --- | --- | --- |
| `aviso-perdido` | Ela concluiu, e nós seguimos pendentes | O programa, pela mesma função do webhook |
| `valor-diferente` | Os valores não batem | Uma pessoa |
| `situacao-diferente` | Uma diz paga, a outra recusada | Uma pessoa |
| `so-na-operadora` | Cobrança que nunca pedimos | Uma pessoa, com pressa |
| `so-aqui` | Ela não conhece a cobrança | Uma pessoa |

O programa é um processo à parte, chamado por um agendador:

```ts src/conciliar.ts
import { lerConfig } from './config.ts'
import { montar } from './montar.ts'

const HORA = 3_600_000
const { conciliar, banco } = montar(lerConfig())
// A última hora fica de fora: o aviso dela ainda pode estar a caminho.
const { corrigidas, paraGente } = await conciliar(Date.now() - 25 * HORA, Date.now() - HORA)
banco.close()

console.log(`Avisos perdidos e corrigidos: ${corrigidas}`)
if (paraGente.length > 0) {
  console.table(paraGente)
  process.exitCode = 1 // quem agenda a tarefa percebe a falha e chama alguém
}
```

Os recados que ele deixa na caixa de saída são entregues pelo servidor, que faz a ronda a cada meio segundo.

## A regra, testada sozinha

```ts testes/regras.test.ts
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { concluir, type Cobranca } from '../src/dominio/cobranca.ts'
import { comparar, type NoExtrato } from '../src/dominio/conciliacao.ts'
import { movimento, recebimento } from '../src/dominio/livro.ts'

const pendente: Cobranca = { id: 'c1', lojista: 'padaria', centavos: 1_000, descricao: 'Bolo', situacao: 'pendente' }

test('o livro recusa movimento que não soma zero', () => {
  assert.throws(() => movimento({ conta: 'a', centavos: 10 }, { conta: 'b', centavos: -9 }), { motivo: 'desequilibrio' })
})

test('de 1 centavo a 100 reais, a taxa arredondada nunca desequilibra o livro', () => {
  for (let centavos = 1; centavos <= 10_000; centavos++) recebimento({ ...pendente, centavos })
})

test('o mesmo resultado duas vezes não muda nada, e o contrário é conflito', () => {
  const paga = concluir(pendente, 'paga', 1_000)!
  assert.equal(concluir(paga, 'paga', 1_000), null)
  assert.throws(() => concluir(paga, 'recusada', 1_000), { motivo: 'conflito' })
  assert.throws(() => concluir(pendente, 'paga', 999), { motivo: 'conflito' })
})

test('a conciliação aponta cada tipo de diferença', async () => {
  const nossas = ['a', 'b', 'c', 'e'].map((id): Cobranca => ({ ...pendente, id, situacao: id === 'c' ? 'pendente' : 'paga' }))
  async function* extrato(): AsyncGenerator<NoExtrato> {
    yield { cobranca: 'a', situacao: 'paga', centavos: 1_000 }
    yield { cobranca: 'b', situacao: 'paga', centavos: 900 }
    yield { cobranca: 'c', situacao: 'paga', centavos: 1_000 }
    yield { cobranca: 'd', situacao: 'paga', centavos: 500 }
  }
  const achadas = (await Array.fromAsync(comparar(nossas, extrato()))).map((d) => `${d.cobranca} ${d.tipo}`)
  assert.deepEqual(achadas, ['b valor-diferente', 'c aviso-perdido', 'd so-na-operadora', 'e so-aqui'])
})
```

> [!nao] Guardar só o saldo
>
> Uma coluna `saldo` que sobe e desce responde rápido e não explica nada. Quando a loja perguntar “por que R$ 4.812,30?”, só o livro tem a resposta. O saldo aqui é um **resumo** do livro, e pode ser refeito a partir dele.

> [!atencao] O estorno
>
> Devolver dinheiro é outro movimento, com os sinais trocados, e não uma cobrança que volta a ser pendente. Ficou de fora para o projeto caber na leitura, e é o primeiro desafio do último artigo.
