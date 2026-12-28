> [!definicao]
>
> Uma **saga** é um trabalho em vários passos, cada um em um serviço. Se um passo falha, os anteriores são **compensados**, isto é, desfeitos por uma ação contrária: devolver a vaga, estornar o dinheiro.

> [!analogia] O churrasco do prédio
>
> Você reserva o salão, encomenda a carne e chama o grupo de samba. O samba cancela. Você não volta no tempo: **liga** para o açougue, **liga** para a síndica e desfaz um por um. E não espera a resposta do samba até a hora da festa: combina um dia limite.

```animacao
churrasco-do-predio-rabbitmq
```

## As situações do pedido

| Situação | Esperando | Se der certo | Se der errado | Se ninguém responder |
| --- | --- | --- | --- | --- |
| `procurando` | A loja da vez | `cobrando` | Próxima loja, ou `cancelado` | Próxima loja |
| `cobrando` | O caixa | `assando` | Devolve a vaga e cancela | Devolve a vaga e estorna |
| `assando` | O forno | `pronto` | Não se aplica | Devolve a vaga e estorna |
| `estornando` | O caixa | `cancelado` | Não se aplica | Fica à vista, para uma pessoa |

## A regra inteira

```ts src/dominio/saga.ts
import type { Fato, Ordem } from './mensagens.ts'

export type Pedido = {
  id: string
  cliente: string
  centavos: number
  lojas: string[] // da mais perto para a mais longe
  vez: number // qual delas estamos tentando
  situacao: 'procurando' | 'cobrando' | 'assando' | 'pronto' | 'estornando' | 'cancelado'
  motivo?: string
}
type Passo = [Pedido, Ordem[]]

const etapa = (p: Pedido) => `${p.situacao}-${p.vez}`
const contar = (p: Pedido, prazo: 'curto' | 'longo'): Ordem => ({ tipo: 'prazo.contar', pedido: p.id, etapa: etapa(p), prazo })

function procurar(p: Pedido, vez: number): Passo {
  const loja = p.lojas[vez]
  if (!loja) return [{ ...p, situacao: 'cancelado', motivo: 'Nenhuma loja pôde fazer' }, []]
  const novo: Pedido = { ...p, vez, situacao: 'procurando' }
  return [novo, [{ tipo: 'loja.reservar', pedido: p.id, loja }, contar(novo, 'curto')]]
}

/**
 * Dado o pedido como está e o que acabou de acontecer, diz como ele fica e o que pedir a seguir.
 * Devolve null quando o fato chegou tarde ou repetido e não muda nada.
 */
export function avancar(p: Pedido | undefined, fato: Fato): Passo | null {
  if (fato.tipo === 'pedido.feito') {
    const { pedido: id, cliente, centavos, lojas } = fato
    return p ? null : procurar({ id, cliente, centavos, lojas, vez: 0, situacao: 'procurando' }, 0)
  }
  if (!p) return null
  const loja = p.lojas[p.vez]
  const liberar: Ordem = { tipo: 'loja.liberar', pedido: p.id, loja }

  switch (fato.tipo) {
    case 'loja.aceitou': {
      if (p.situacao !== 'procurando' || fato.loja !== loja) return null
      const novo: Pedido = { ...p, situacao: 'cobrando' }
      return [novo, [{ tipo: 'caixa.cobrar', pedido: p.id, centavos: p.centavos }, contar(novo, 'longo')]]
    }
    case 'loja.recusou':
      return p.situacao === 'procurando' && fato.loja === loja ? procurar(p, p.vez + 1) : null

    case 'caixa.cobrou': {
      if (p.situacao !== 'cobrando') return null
      const novo: Pedido = { ...p, situacao: 'assando' }
      return [novo, [{ tipo: 'loja.assar', pedido: p.id, loja }, contar(novo, 'longo')]]
    }
    case 'caixa.recusou':
      return p.situacao === 'cobrando' ? [{ ...p, situacao: 'cancelado', motivo: 'Pagamento recusado' }, [liberar]] : null

    case 'loja.pronta':
      return p.situacao === 'assando' ? [{ ...p, situacao: 'pronto' }, []] : null

    case 'caixa.estornou':
      return p.situacao === 'estornando' ? [{ ...p, situacao: 'cancelado' }, []] : null

    case 'prazo.venceu': {
      if (fato.etapa !== etapa(p)) return null // o pedido andou antes de o prazo acabar
      if (p.situacao === 'procurando') {
        const [novo, ordens] = procurar(p, p.vez + 1)
        return [novo, [liberar, ...ordens]]
      }
      // Pode ter havido cobrança. Na dúvida, desfaz: estornar o que não foi cobrado não dói.
      const motivo = p.situacao === 'cobrando' ? 'O caixa não respondeu' : 'A loja não terminou'
      return [{ ...p, situacao: 'estornando', motivo }, [liberar, { tipo: 'caixa.estornar', pedido: p.id }]]
    }
  }
}
```

### O que olhar

1. **A função não faz nada.** Ela diz como o pedido fica e o que pedir. Por isso dá para testar uma queda sem derrubar ninguém.
2. **`null` é uma resposta importante.** O fato chegou tarde ou repetido. A praia já aceitou, e agora o centro acorda e diz "aceito". A saga ignora, porque a vez é da praia.
3. **`etapa`** junta a situação e a loja da vez. O prazo de `procurando-0` não vale nada se o pedido já está em `procurando-1`.
4. **A dúvida se resolve desfazendo.** Se o caixa não respondeu, ninguém sabe se cobrou. A saga pede o estorno, e o caixa sabe o que fazer nos dois casos.
5. **A vaga é devolvida mesmo sem certeza** de que foi ocupada.

## A cozinha

```ts src/dominio/cozinha.ts
import type { Fato, Ordem } from './mensagens.ts'

/** Os pedidos que ocupam lugar na loja, e os últimos que já saíram. */
export type Cozinha = { ocupadas: string[]; encerradas: string[] }

const sair = ({ ocupadas, encerradas }: Cozinha, pedido: string): Cozinha => ({
  ocupadas: ocupadas.filter((p) => p !== pedido),
  encerradas: [pedido, ...encerradas].slice(0, 500),
})

export function atenderBalcao(cozinha: Cozinha = { ocupadas: [], encerradas: [] }, { tipo, pedido, loja }: Extract<Ordem, { loja: string }>, vagas: number): [Cozinha, Fato[]] | null {
  if (tipo === 'loja.liberar') return [sair(cozinha, pedido), []]
  // A desistência chegou antes do pedido: guardar lugar agora prenderia uma vaga para sempre.
  if (cozinha.encerradas.includes(pedido)) return null
  if (cozinha.ocupadas.length >= vagas) return [cozinha, [{ tipo: 'loja.recusou', pedido, loja }]]
  return [{ ...cozinha, ocupadas: [...cozinha.ocupadas, pedido] }, [{ tipo: 'loja.aceitou', pedido, loja }]]
}

export function tirarDoForno(cozinha: Cozinha | undefined, pedido: string, loja: string): [Cozinha, Fato[]] | null {
  return cozinha?.ocupadas.includes(pedido) ? [sair(cozinha, pedido), [{ tipo: 'loja.pronta', pedido, loja }]] : null
}
```

O caso estranho está no comentário. A ordem "libere" pode chegar **antes** da "reserve": a reserva falhou uma vez e ficou esperando para tentar de novo, e a desistência passou na frente. Sem a lista de `encerradas`, a loja guardaria uma vaga para um pedido que ninguém mais acompanha.

## A história em testes

```ts testes/saga.test.ts
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { atenderBalcao } from '../src/dominio/cozinha.ts'
import type { Fato, Ordem } from '../src/dominio/mensagens.ts'
import { avancar, type Pedido } from '../src/dominio/saga.ts'

/** Conta a história de um pedido e devolve como ele ficou, com as ordens dadas. */
function contar(...fatos: Fato[]) {
  let pedido: Pedido | undefined
  const ordens: string[] = []
  for (const fato of fatos) {
    const passo = avancar(pedido, fato)
    if (!passo) continue
    pedido = passo[0]
    ordens.push(...passo[1].filter((o) => o.tipo !== 'prazo.contar').map((o: Ordem) => ('loja' in o ? `${o.tipo} ${o.loja}` : o.tipo)))
  }
  return { situacao: pedido!.situacao, motivo: pedido!.motivo, ordens }
}
const pedido = 'p1'
const feito: Fato = { tipo: 'pedido.feito', pedido, cliente: 'ana', centavos: 5_000, lojas: ['centro', 'praia'] }
const cobrou: Fato = { tipo: 'caixa.cobrou', pedido }
const loja = (tipo: 'aceitou' | 'recusou' | 'pronta', loja: string): Fato => ({ tipo: `loja.${tipo}`, pedido, loja })
const venceu = (etapa: string): Fato => ({ tipo: 'prazo.venceu', pedido, etapa })

test('caminho feliz: reserva, cobra, assa', () => {
  assert.deepEqual(contar(feito, loja('aceitou', 'centro'), cobrou, loja('pronta', 'centro')), {
    situacao: 'pronto', motivo: undefined, ordens: ['loja.reservar centro', 'caixa.cobrar', 'loja.assar centro'],
  })
})

test('loja cheia passa a vez; acabaram as lojas, o pedido é cancelado sem cobrar', () => {
  const { situacao, ordens } = contar(feito, loja('recusou', 'centro'), loja('recusou', 'praia'))
  assert.equal(situacao, 'cancelado')
  assert.deepEqual(ordens, ['loja.reservar centro', 'loja.reservar praia'])
})

test('loja muda: o prazo passa a vez, e a resposta atrasada não atrapalha', () => {
  const { situacao, ordens } = contar(feito, venceu('procurando-0'), loja('aceitou', 'centro'), loja('aceitou', 'praia'))
  assert.equal(situacao, 'cobrando')
  assert.deepEqual(ordens, ['loja.reservar centro', 'loja.liberar centro', 'loja.reservar praia', 'caixa.cobrar'])
})

test('pago e a loja não terminou: libera, estorna e só então cancela', () => {
  const ate = [feito, loja('aceitou', 'centro'), cobrou, venceu('assando-0')]
  assert.equal(contar(...ate).situacao, 'estornando')
  const fim = contar(...ate, { tipo: 'caixa.estornou', pedido })
  assert.deepEqual([fim.situacao, fim.motivo], ['cancelado', 'A loja não terminou'])
  assert.deepEqual(fim.ordens.slice(-2), ['loja.liberar centro', 'caixa.estornar'])
})

test('prazo de uma etapa que já passou não faz nada', () => {
  assert.equal(contar(feito, loja('aceitou', 'centro'), venceu('procurando-0')).situacao, 'cobrando')
})

test('a desistência chega antes do pedido: a vaga não fica presa', () => {
  const [cozinha] = atenderBalcao(undefined, { tipo: 'loja.liberar', pedido, loja: 'centro' }, 1)!
  assert.equal(atenderBalcao(cozinha, { tipo: 'loja.reservar', pedido, loja: 'centro' }, 1), null)
})
```

O `contar` lê como uma história: o que aconteceu, em ordem, e como terminou. São seis testes em alguns milésimos, sem RabbitMQ, sem banco e sem relógio.

> [!nao] Compensar o que não tem volta
>
> E-mail enviado, porta aberta, pizza assada: nada disso se desfaz. Deixe esses passos para o **fim**, depois de tudo o que pode falhar. Aqui, a loja só acende o forno com o pagamento confirmado.

> [!atencao] Por alguns segundos, as contas não batem
>
> Entre a falha da loja e o estorno, o cliente pagou por uma pizza que não virá. A saga promete que isso **termina** bem, e não que nunca acontece. Se o seu caso não tolera nem um instante assim, os passos precisam morar no mesmo banco.
