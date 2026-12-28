> [!definicao]
>
> Um **disjuntor** (*circuit breaker*, em inglês) para de chamar um serviço que falha várias vezes seguidas. Passado um tempo, deixa passar uma tentativa. Se ela der certo, tudo volta ao normal.

> [!analogia] O vizinho que não atende
>
> Você liga para o vizinho e deixa tocar **cinco vezes**, não cinquenta. Tenta de novo dali a pouco. Se ninguém atende na terceira, ele deve ter viajado: você **para de ligar** e tenta outro dia.

```animacao
vizinho-ao-telefone-api-tempo
```

## Estações de mentira

Para testar falhas, precisamos de estações que falhem quando mandamos:

```ts ferramentas/estacoes-falsas.ts
import { createServer } from 'node:http'

export type Humor = 'boa' | 'lenta' | 'muda' | 'quebrada' | 'maluca' | 'instavel'

/** Estações de mentira. Cada uma tem um humor, que o teste muda na hora. */
export function criarEstacoes(humores: Record<string, Humor> = {}) {
  const pedidos = new Map<string, number>()
  const servidor = createServer(async (req, res) => {
    const nome = (req.url ?? '/').slice(1)
    const vezes = (pedidos.get(nome) ?? 0) + 1
    pedidos.set(nome, vezes)
    const humor = humores[nome] ?? 'boa'
    const numero = Number(nome.replace(/\D/g, '')) || 1
    if (humor === 'muda') return // nunca responde
    if (humor === 'quebrada' || (humor === 'instavel' && vezes % 2 === 1)) return void res.writeHead(500).end()
    await new Promise((r) => setTimeout(r, humor === 'lenta' ? 2000 : 20 + numero * 5))
    res.writeHead(200, { 'content-type': 'application/json' }).end(
      JSON.stringify({
        temperatura: humor === 'maluca' ? 999 : 15 + (numero % 20),
        umidade: 40 + (numero % 50),
        vento: numero % 30,
        medidaEm: new Date(Math.floor(Date.now() / 60_000) * 60_000).toISOString(), // uma medida por minuto
      }),
    )
  })
  return { servidor, pedidos, humores }
}

if (import.meta.main) {
  const problemas: Record<string, Humor> = { e07: 'muda', e13: 'quebrada', e21: 'instavel', e34: 'instavel' }
  const { servidor, pedidos } = criarEstacoes(process.env.PROBLEMAS === 'não' ? {} : problemas)
  servidor.listen(8095, '127.0.0.1', () => console.log('Estações em http://127.0.0.1:8095'))
  process.once('SIGTERM', () => {
    console.log(pedidos.values().reduce((soma, n) => soma + n, 0)) // quantos pedidos receberam ao todo
    process.exit(0)
  })
}
```

Os humores cobrem o que acontece de verdade: `muda` aceita a conexão e nunca responde, `quebrada` dá erro na hora, `instavel` falha uma vez sim, outra não, e `maluca` manda 999 graus com toda a educação.

A pior é a muda. Erro rápido é notícia. **Silêncio** segura uma conexão, um pedido e um cliente.

## A conversa

```ts src/infra/estacoes.ts
import { setTimeout as esperar } from 'node:timers/promises'
import type { Fonte } from '../aplicacao/consulta.ts'
import { lerLeitura, type Leitura } from '../dominio/leitura.ts'
import { Disjuntor } from './disjuntor.ts'

const MAIOR_RESPOSTA = 10_000 // bytes

/** Conversa com as estações por HTTP, com prazo, uma segunda chance e disjuntor. */
export class EstacoesHttp implements Fonte {
  readonly #base: string
  readonly #prazo: number
  readonly #disjuntores = new Map<string, Disjuntor>()

  constructor(base: string, prazo = 700) {
    this.#base = base
    this.#prazo = prazo
  }

  ler(estacao: string): Promise<Leitura> {
    const disjuntor = this.#disjuntores.getOrInsertComputed(estacao, () => new Disjuntor())
    return disjuntor.chamar(async () => {
      const limite = AbortSignal.timeout(this.#prazo) // um prazo só, para as duas tentativas
      try {
        return await this.#tentar(estacao, limite)
      } catch (erro) {
        if (limite.aborted) throw new Error('estação não respondeu')
        await esperar(30 + Math.random() * 70) // pausa sorteada: nem todos voltam juntos
        return this.#tentar(estacao, limite)
      }
    })
  }

  async #tentar(estacao: string, signal: AbortSignal): Promise<Leitura> {
    const resposta = await fetch(`${this.#base}/${encodeURIComponent(estacao)}`, { signal })
    if (!resposta.ok) {
      await resposta.body?.cancel() // devolve a conexão
      throw new Error(`estação respondeu ${resposta.status}`)
    }
    let texto = ''
    const leitor = new TextDecoder()
    for await (const pedaco of resposta.body ?? []) {
      texto += leitor.decode(pedaco, { stream: true })
      if (texto.length > MAIOR_RESPOSTA) throw new Error('resposta grande demais')
    }
    return lerLeitura(estacao, JSON.parse(texto))
  }
}
```

Para onde olhar:

- **`AbortSignal.timeout`** é criado uma vez, antes das duas tentativas. Se cada uma tivesse o seu prazo, o pior caso dobraria sem ninguém perceber.
- **O prazo cobre também a leitura do corpo.** Uma estação pode mandar o começo da resposta e parar no meio.
- **A pausa é sorteada.** Se quarenta estações piscam juntas, voltar todas no mesmo instante seria outra pancada. Essa variação tem nome: *jitter*.
- **`MAIOR_RESPOSTA`** impede que uma estação com defeito encha a memória do servidor.
- **`body?.cancel()`** larga a resposta de erro sem lê-la, para a conexão não ficar presa.

Repetir só é seguro porque estamos **lendo**. Repetir um pedido que cobra um cartão pode cobrar duas vezes.

## Parar de insistir

```ts src/infra/disjuntor.ts
/** Depois de algumas falhas seguidas, para de tentar por um tempo. Uma tentativa de teste decide a volta. */
export class Disjuntor {
  #falhas = 0
  #abertoAte = 0
  readonly #limite: number
  readonly #pausa: number
  readonly #agora: () => number

  constructor({ limite = 3, pausa = 15_000, agora = Date.now } = {}) {
    this.#limite = limite
    this.#pausa = pausa
    this.#agora = agora
  }

  async chamar<T>(acao: () => Promise<T>): Promise<T> {
    if (this.#agora() < this.#abertoAte) throw new Error('estação em pausa')
    try {
      const resultado = await acao()
      this.#falhas = 0
      return resultado
    } catch (erro) {
      if (++this.#falhas >= this.#limite) this.#abertoAte = this.#agora() + this.#pausa
      throw erro
    }
  }
}
```

Sem ele, cada pedido esperaria a estação muda até o fim do prazo, para sempre. Com ele, os três primeiros esperam e os seguintes recebem na hora "estação em pausa".

**A vida do disjuntor**

```fluxo
Fechado | os pedidos passam
Três falhas seguidas | ele abre
Aberto por 15 segundos | recusa na hora, sem rede
Acabou a pausa | uma tentativa passa
Deu certo, fecha | falhou, abre de novo
```

O contador de falhas não zera quando a pausa acaba. Por isso, na volta, **uma** falha já basta para abrir outra vez.

Muitos disjuntores precisam de um terceiro estado para garantir que só um pedido faça o teste. Aqui isso vem de graça: a camada de cima nunca mantém duas conversas com a mesma estação, como mostra o [artigo da gaveta](/conceitos/api-do-tempo-frescor).

> [!nao] Um disjuntor para todas
>
> Se as quarenta dividissem o mesmo, três falhas da estação 13 calariam as outras 39. Cada estação tem o seu.

> [!atencao] Três e quinze são palpites
>
> Disjuntor nervoso demais tira do ar uma estação que só tropeçou. Lento demais, não protege. O número certo vem de olhar as falhas reais por algumas semanas.
