> [!definicao]
>
> **Arquitetura limpa** é manter a regra do negócio separada das ferramentas. Neste projeto há uma curiosidade: a regra **roda dentro do Redis**, para ninguém se intrometer, mas está escrita sem nenhum comando dele.

> [!analogia] O juiz e o bandeirinha
>
> O juiz conhece a regra do impedimento. O bandeirinha corre, olha a linha e levanta a bandeira. Se o jogo mudar de estádio, **a regra é a mesma**. Aqui, `regras.lua` é o juiz: recebe os fatos e apita. `leilao.lua` é o bandeirinha: busca os fatos e anota o resultado.

```animacao
juiz-e-bandeirinha-redis
```

## O dilema

Projetos comuns deixam a regra no Node.js e usam o banco só para guardar. Num leilão, isso abre uma brecha: entre ler o preço e gravar o novo, outra pessoa dá um lance.

Temos então dois desejos que brigam:

- A regra deveria morar **longe** do Redis, para ser lida e testada sozinha.
- A decisão precisa acontecer **dentro** do Redis, para ninguém passar na frente.

A saída é separar o **lugar onde roda** do **que ela conhece**.

| Camada | Arquivo | Pode conhecer |
| --- | --- | --- |
| Domínio | `regras.lua`, `leilao.ts` | Ninguém |
| Aplicação | `portas.ts`, `casa.ts` | O domínio |
| Infraestrutura | `leilao.lua` e a pasta `infra` | As duas de cima |

## A regra

```lua src/dominio/regras.lua
-- Só regras. Nada aqui conhece Redis, rede ou relógio: a hora chega como número.
local regras = {}

-- O próximo lance precisa subir o passo do lote ou 5%, o que for maior.
function regras.minimo(lote)
  if lote.lider == '' then return lote.valor end
  return lote.valor + math.max(lote.passo, math.ceil(lote.valor / 20))
end

function regras.venceu(lote, agora)
  return lote.situacao == 'aberto' and agora >= lote.fecha
end

-- Devolve o veredito e, só quando o lance vale, o que muda no lote.
function regras.julgar(lote, pessoa, centavos, agora)
  if not lote then return 'inexistente' end
  if lote.lider == pessoa then
    -- A resposta anterior se perdeu e o pedido voltou: o lance já está valendo.
    return centavos == lote.valor and 'repetido' or 'ja-lidera'
  end
  if lote.situacao ~= 'aberto' or agora >= lote.fecha then return 'encerrado' end
  if centavos < regras.minimo(lote) then return 'baixo' end
  return 'aceito', {
    valor = centavos,
    lider = pessoa,
    lances = lote.lances + 1,
    fecha = math.max(lote.fecha, agora + lote.prorroga),
  }
end
```

Procure um `redis.call` nesse arquivo. Não há. Três detalhes:

- **A hora entra como número.** O teste finge que são 23h59 sem esperar a noite.
- **O preço está em centavos**, sempre inteiro. Dinheiro com vírgula acumula erro de arredondamento.
- **Repetir o próprio lance não é erro.** Se a internet cair depois do lance e a pessoa tentar de novo, ela ouve “está valendo”.

## Os nomes em TypeScript

```ts src/dominio/leilao.ts
export type Lote = {
  id: string
  valor: number // em centavos
  lider: string
  lances: number
  fecha: number
  situacao: 'aberto' | 'encerrado'
}

export type NovoLote = { id: string; inicial: number; passo: number; duracao: number; prorroga?: number }
export type Descricao = { titulo: string; texto: string }
export type Venda = { lote: string; pessoa: string; centavos: number }

const FRASES = {
  inexistente: 'Esse lote não existe',
  encerrado: 'O martelo já bateu',
  baixo: 'Outra pessoa já ofereceu mais',
  'ja-lidera': 'O maior lance já é seu',
  devagar: 'Calma: muitos lances no mesmo segundo',
}
export type Motivo = keyof typeof FRASES
export type Veredito = Motivo | 'aceito' | 'repetido'

export class LanceRecusado extends Error {
  readonly motivo: Motivo
  readonly minimo: number
  constructor(motivo: Motivo, minimo: number) {
    super(FRASES[motivo])
    this.motivo = motivo
    this.minimo = minimo
  }
}
```

## As portas

Uma **porta** é a lista do que o leilão precisa, sem dizer quem vai fazer.

```ts src/aplicacao/portas.ts
import type { Descricao, Lote, NovoLote, Venda, Veredito } from '../dominio/leilao.ts'

export interface Leiloes {
  abrir(lote: NovoLote): Promise<void>
  ler(id: string): Promise<Lote | undefined>
  ranking(id: string, quantos: number): Promise<{ pessoa: string; centavos: number }[]>
  /** Julga e grava num passo só, sem ninguém no meio. */
  darLance(id: string, pessoa: string, centavos: number): Promise<{ veredito: Veredito; minimo: number }>
  vencidos(): Promise<string[]>
  /** Devolve false se o lote ganhou mais tempo ou se outro já bateu o martelo. */
  encerrar(id: string): Promise<boolean>
}

export interface Catalogo {
  descrever(id: string): Promise<Descricao | null>
}

export interface Cobrancas {
  /** A mesma chave, repetida, cobra uma vez só. */
  cobrar(pedido: { chave: string; pessoa: string; centavos: number }): Promise<void>
}

export interface FilaDeVendas {
  /** Entrega uma venda de cada vez. Se `tratar` falhar, ela volta depois. */
  atender(tratar: (venda: Venda) => Promise<void>, parar: AbortSignal): Promise<void>
}
```

`darLance` promete julgar **e** gravar num passo só. Se a porta oferecesse “ler” e “salvar” separados, a brecha voltaria, e nenhum cuidado depois disso resolveria.

## Os casos de uso

```ts src/aplicacao/casa.ts
import { LanceRecusado, type Venda } from '../dominio/leilao.ts'
import type { Catalogo, Cobrancas, Leiloes } from './portas.ts'

export function criarCasa({ leiloes, catalogo }: { leiloes: Leiloes; catalogo: Catalogo }) {
  return {
    async darLance(id: string, pessoa: string, centavos: number) {
      const { veredito, minimo } = await leiloes.darLance(id, pessoa, centavos)
      if (veredito !== 'aceito' && veredito !== 'repetido') throw new LanceRecusado(veredito, minimo)
      return { proximo: minimo }
    },

    async verLote(id: string) {
      const [lote, ranking, descricao] = await Promise.all([
        leiloes.ler(id),
        leiloes.ranking(id, 10),
        catalogo.descrever(id),
      ])
      return lote && { ...lote, ...descricao, ranking }
    },

    async baterMartelos() {
      const vencidos = await leiloes.vencidos()
      const batidos = await Promise.all(vencidos.map((id) => leiloes.encerrar(id)))
      return batidos.filter(Boolean).length
    },
  }
}
export type Casa = ReturnType<typeof criarCasa>

/** Cada lote é vendido uma vez, então o lote serve de protocolo da cobrança. */
export const cobrarVenda = (cobrancas: Cobrancas) => (venda: Venda) =>
  cobrancas.cobrar({ chave: `leilao:${venda.lote}`, pessoa: venda.pessoa, centavos: venda.centavos })
```

O arquivo cabe numa tela e não fala em hash, stream nem HTTP. O `verLote` pede as três partes da página **ao mesmo tempo**. O cliente do Redis junta os pedidos feitos no mesmo instante e envia todos de uma vez, o que se chama *pipelining*.

## A regra, testada sozinha

```ts testes/regras.test.ts
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { test } from 'node:test'
import { redis } from './base.ts'

const regras = await readFile(new URL('../src/dominio/regras.lua', import.meta.url), 'utf8')
const lote = { valor: 10_000, passo: 100, fecha: 60_000, prorroga: 30_000, lances: 3, lider: 'ana', situacao: 'aberto' }

// Nenhuma chave é lida: o Redis empresta só o interpretador de Lua, e a hora é a que o teste quiser.
async function julgar(pessoa: string, centavos: number, agora: number) {
  const script = `${regras}
    local l = cjson.decode(ARGV[1])
    return cjson.encode({ regras.julgar(l, ARGV[2], tonumber(ARGV[3]), tonumber(ARGV[4])) })`
  const resposta = await redis.eval(script, { arguments: [JSON.stringify(lote), pessoa, String(centavos), String(agora)] })
  return JSON.parse(String(resposta))
}

test('o próximo lance sobe pelo menos 5%', async () => {
  assert.deepEqual(await julgar('bia', 10_499, 0), ['baixo'])
  assert.equal((await julgar('bia', 10_500, 0))[0], 'aceito')
})

test('lance no fim garante mais trinta segundos, e lance no começo não muda o prazo', async () => {
  assert.equal((await julgar('bia', 11_000, 1_000))[1].fecha, 60_000)
  assert.equal((await julgar('bia', 11_000, 59_999))[1].fecha, 89_999)
  assert.deepEqual(await julgar('bia', 11_000, 60_000), ['encerrado'])
})

test('repetir o próprio lance não é erro, e cobrir a si mesmo é', async () => {
  assert.deepEqual(await julgar('ana', 10_000, 0), ['repetido'])
  assert.deepEqual(await julgar('ana', 12_000, 0), ['ja-lidera'])
})
```

O Redis entra aqui só como interpretador de Lua. Nenhuma chave é lida, e o teste inventa o lote e a hora que quiser. O `base.ts` aparece no [último artigo](/conceitos/leilao-com-redis-testes-e-entrega).

> [!nao] Pôr o sistema inteiro em Lua
>
> Como tudo que roda no Redis é indivisível, dá vontade de mudar para lá o envio de e-mail, o relatório, o desconto. Enquanto uma função roda, **nenhum outro cliente é atendido**. Leve para dentro só a decisão que não pode ser interrompida.

> [!atencao] A regra em Lua tem um preço
>
> Ela não tem os tipos do TypeScript, e poucas pessoas da equipe leem Lua todo dia. Vale quando muita gente disputa **a mesma chave**. Num cadastro em que cada pessoa mexe no que é seu, deixe a regra no Node.js.
