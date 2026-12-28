> [!definicao]
>
> **Compilar** a tabela é gastar alguns milissegundos preparando o que será usado milhões de vezes. As perguntas que já têm resposta são respondidas agora. As outras viram funções curtas.

> [!analogia] O caderno do carteiro
>
> No primeiro dia, o carteiro lê cada envelope, procura a rua no mapa e anda. No segundo, ele já tem um caderno: **para cada rua, as casas na ordem**, sem as que estão vazias. O mapa continua na gaveta. Quando surge uma dúvida, é o mapa que manda.

```animacao
caderno-do-carteiro-typescript
```

## A versão para ler

```ts src/dominio/calculo.ts
import { type Centavos, type Pacote, centavos, pesoCobrado } from './medidas.ts'
import type { Condicao, Cotacao, Efeito, Tabela } from './regras.ts'

/** Se alguém criar um caso novo e esquecer de tratá-lo, o programa deixa de compilar aqui. */
export function impossivel(caso: never): never {
  throw new Error(`Caso não tratado: ${JSON.stringify(caso)}`)
}

export function vale(c: Condicao, pacote: Pacote): boolean {
  if ('todas' in c) return c.todas.every((uma) => vale(uma, pacote))
  if ('alguma' in c) return c.alguma.some((uma) => vale(uma, pacote))
  if ('nao' in c) return !vale(c.nao, pacote)
  switch (c.campo) {
    case 'uf':
      return c.em.includes(pacote.uf)
    case 'fragil':
      return pacote.fragil === c.igual
    case 'peso':
    case 'valor':
      return 'ate' in c ? pacote[c.campo] <= c.ate : pacote[c.campo] > c.acimaDe
    default:
      return impossivel(c)
  }
}

/** Devolve o preço novo, ou null quando o serviço não leva este pacote. */
export function aplicar(efeito: Efeito, preco: Centavos, pacote: Pacote): Centavos | null {
  switch (efeito.tipo) {
    case 'somar':
      return centavos(preco + efeito.valor)
    case 'porcentagem': {
      const base = efeito.sobre === 'frete' ? preco : pacote.valor
      return centavos(preco + Math.round((base * efeito.pontos) / 10_000))
    }
    case 'gratis':
      return centavos(0)
    case 'recusar':
      return null
    default:
      return impossivel(efeito)
  }
}

/** A regra escrita para ser lida. É a referência contra a qual a versão rápida é conferida. */
export function cotarLendo(tabela: Tabela, pacote: Pacote): Cotacao[] {
  const peso = pesoCobrado(pacote)
  return tabela.servicos.flatMap((servico) => {
    const destino = servico.destinos.find((d) => d.ufs.includes(pacote.uf))
    const faixa = destino?.faixas.find((f) => peso <= f.ate)
    if (!destino || !faixa) return []
    let preco: Centavos | null = faixa.preco
    const aplicadas: string[] = []
    for (const regra of servico.regras) {
      if (!vale(regra.quando, pacote)) continue
      preco = aplicar(regra.faca, preco, pacote)
      if (preco === null) return []
      aplicadas.push(regra.nome)
    }
    return [{ servico: servico.id, preco, prazoDias: destino.prazoDias, aplicadas }]
  })
}
```

`impossivel(c)` pede um valor do tipo **`never`**, que significa “nada chega aqui”. Enquanto todos os casos forem tratados, compila. Quem acrescentar um efeito e esquecer deste `switch` recebe o erro na hora, com o nome do caso que faltou.

Esta versão pergunta tudo, sempre. São doze serviços com quarenta regras cada: 480 perguntas por pacote, muitas com a mesma resposta para todo pacote de São Paulo.

## A versão rápida

```ts src/dominio/compilar.ts
import { aplicar } from './calculo.ts'
import { type Centavos, type Pacote, UFS, type Uf, centavos, pesoCobrado } from './medidas.ts'
import type { Condicao, Cotacao, Regra, Servico, Tabela } from './regras.ts'

type Teste = (pacote: Pacote) => boolean
export type Calculadora = (pacote: Pacote) => Cotacao[]

/** Responde já o que só depende do estado. O que sobra vira uma função curta. */
function simplificar(c: Condicao, uf: Uf): boolean | Teste {
  if ('todas' in c) return juntar(c.todas, uf, false)
  if ('alguma' in c) return juntar(c.alguma, uf, true)
  if ('nao' in c) {
    const dentro = simplificar(c.nao, uf)
    return typeof dentro === 'boolean' ? !dentro : (p) => !dentro(p)
  }
  if (c.campo === 'uf') return c.em.includes(uf)
  if (c.campo === 'fragil') return c.igual ? (p) => p.fragil : (p) => !p.fragil
  const { campo } = c
  if ('ate' in c) {
    const { ate } = c
    return (p) => p[campo] <= ate
  }
  const { acimaDe } = c
  return (p) => p[campo] > acimaDe
}

/** `decide` é a resposta que encerra a conversa: um falso em "todas", um verdadeiro em "alguma". */
function juntar(condicoes: readonly Condicao[], uf: Uf, decide: boolean): boolean | Teste {
  const testes: Teste[] = []
  for (const c of condicoes) {
    const s = simplificar(c, uf)
    if (s === decide) return decide
    if (typeof s !== 'boolean') testes.push(s)
  }
  if (testes.length === 0) return !decide
  return testes.reduce((a, b) => (decide ? (p) => a(p) || b(p) : (p) => a(p) && b(p)))
}

interface Plano {
  servico: string
  prazoDias: number
  limites: Uint32Array
  precos: Uint32Array
  passos: { regra: Regra; testar: Teste | null }[]
}

function planejar(servico: Servico, uf: Uf): Plano[] {
  const destino = servico.destinos.find((d) => d.ufs.includes(uf))
  if (!destino) return []
  const passos = servico.regras.flatMap((regra) => {
    const teste = simplificar(regra.quando, uf)
    return teste === false ? [] : [{ regra, testar: teste === true ? null : teste }]
  })
  // Recusou sem condição: o serviço nem entra no plano deste estado.
  if (passos.some((p) => p.testar === null && p.regra.faca.tipo === 'recusar')) return []
  return [{
    servico: servico.id,
    prazoDias: destino.prazoDias,
    limites: Uint32Array.from(destino.faixas, (f) => f.ate),
    precos: Uint32Array.from(destino.faixas, (f) => f.preco),
    passos,
  }]
}

/** Primeira faixa em que o peso cabe, cortando a lista ao meio a cada passo. */
function achar(limites: Uint32Array, peso: number): number {
  let [inicio, fim] = [0, limites.length]
  while (inicio < fim) {
    const meio = (inicio + fim) >>> 1
    if (limites[meio]! < peso) inicio = meio + 1
    else fim = meio
  }
  return inicio
}

export function compilar(tabela: Tabela): Calculadora {
  const planos = Object.fromEntries(UFS.map((uf) => [uf, tabela.servicos.flatMap((s) => planejar(s, uf))])) as Record<Uf, Plano[]>

  return (pacote) => {
    const peso = pesoCobrado(pacote)
    const cotacoes: Cotacao[] = []
    proximo: for (const { servico, prazoDias, limites, precos, passos } of planos[pacote.uf]) {
      const i = achar(limites, peso)
      if (i === limites.length) continue
      let preco: Centavos | null = centavos(precos[i]!)
      const aplicadas: string[] = []
      for (const { regra, testar } of passos) {
        if (testar && !testar(pacote)) continue
        preco = aplicar(regra.faca, preco, pacote)
        if (preco === null) continue proximo
        aplicadas.push(regra.nome)
      }
      cotacoes.push({ servico, preco, prazoDias, aplicadas })
    }
    return cotacoes
  }
}
```

Três ideias:

**1. Responder antes o que já se sabe.** Existem só 27 estados. Para cada um, a pergunta sobre `uf` vira verdadeiro ou falso na preparação. Uma regra que nunca vale para o Acre some do plano do Acre. Isso se chama *avaliação parcial*.

**2. Funções feitas sob medida.** Em vez de reler `{ campo: 'peso', ate: 1000 }` a cada pacote, `simplificar` devolve uma função que só compara um número. A pergunta “qual é o campo?” foi feita uma vez.

**3. Cortar ao meio.** Com trinta faixas em ordem, `achar` compara com a do meio e descarta metade. Cinco comparações no lugar de até trinta. As faixas moram num `Uint32Array`, uma fila compacta de números inteiros.

A primeira tentativa fazia só a ideia 1 e parte da 2: chamava a função `vale` para o que sobrava. O ganho foi de 1,7 vez. Escrever uma função curta para cada comparação levou a cerca de 4,5 vezes. **Medir** mostrou que o custo estava em reler a regra, e não em fazer a conta.

## Como confiar na rápida

A versão para ler continua no projeto com um emprego: ser a **referência**.

```ts testes/motor.test.ts
test('a versão compilada dá o mesmo resultado que a versão escrita para ser lida', () => {
  const tabela = tabelaGrande()
  const cotar = compilar(tabela)
  for (const p of sortearPacotes(20_000)) assert.deepEqual(cotar(p), cotarLendo(tabela, p))
})
```

Vinte mil pacotes sorteados, com regras também sorteadas, e as duas têm de concordar em tudo: preço, prazo e lista de regras aplicadas. O sorteio usa semente, então uma falha se repete igual na próxima vez.

> [!nao] Gerar código com `new Function`
>
> Montar o texto de uma função e executá-lo pode render mais alguns por cento. Também transforma a tabela de preços em **programa**: quem conseguir escrever nela passa a mandar no servidor. Closures chegam perto, sem abrir essa porta.

> [!atencao] Um detalhe que pode surpreender
>
> A busca ao meio exige faixas **em ordem crescente**. Se alguém escrever fora de ordem, as duas versões dão respostas diferentes, e o esquema atual não confere isso. Está nos desafios do último artigo.
