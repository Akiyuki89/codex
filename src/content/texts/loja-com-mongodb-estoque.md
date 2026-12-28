> [!definicao]
>
> **Reservar** é tirar do estoque por um tempo, à espera do pagamento. Se o pagamento vier, a venda fecha. Se não vier, a unidade volta. No meio disso, ninguém mais pode levá-la.

> [!analogia] A cadeira do cinema
>
> Você escolhe F7 e F8, e o site segura as duas por **dez minutos**. Se só a F7 estivesse livre, a reserva não faria sentido: vocês são dois. E quem desiste no meio não precisa avisar, porque o relógio devolve as cadeiras.

```animacao
cadeira-do-cinema-mongodb
```

## O erro de ler antes

```text
Ana lê: resta 1          Bia lê: resta 1
Ana grava: resta 0       Bia grava: resta 0
```

As duas levaram, e o estoque diz zero, como se estivesse tudo certo. Na nossa medição, 200 pessoas disputaram 100 unidades assim: **as 200 levaram**, e o banco ainda dizia que sobravam 99.

A saída é não ler. Pedimos ao banco, num passo só: "diminua 1, **se** houver pelo menos 1".

## As regras do pedido

```ts src/dominio/pedido.ts
import { RegraQuebrada } from './produto.ts'

export type Item = { produto: string; quantidade: number }
export type Pedido = { _id: string; cliente: string; itens: Item[]; situacao: 'reservado' | 'pago' | 'vencido'; venceEm: Date }

export const PRAZO = 10 * 60_000

/** Junta itens repetidos e põe todos na mesma ordem, para dois pedidos nunca se cruzarem. */
export function reservar(_id: string, cliente: string, itens: Item[], agora: Date): Pedido {
  const somados = new Map<string, number>()
  for (const { produto, quantidade } of itens) somados.set(produto, (somados.get(produto) ?? 0) + quantidade)
  const arrumados = [...somados].map(([produto, quantidade]) => ({ produto, quantidade }))
  const vale = (q: number) => Number.isInteger(q) && q >= 1 && q <= 10
  if (arrumados.length < 1 || arrumados.length > 20 || !arrumados.every((i) => vale(i.quantidade))) throw new RegraQuebrada('pedido')
  arrumados.sort((a, b) => (a.produto < b.produto ? -1 : 1))
  return { _id, cliente, itens: arrumados, situacao: 'reservado', venceEm: new Date(agora.getTime() + PRAZO) }
}
```

Os itens saem **sempre na mesma ordem**. Se a Ana pegasse tênis e depois panela, e a Bia panela e depois tênis, uma esperaria a outra. Com a mesma ordem para todos, quem chega primeiro ao primeiro item segue até o fim.

## O adaptador do estoque

```ts src/infra/estoque-no-mongo.ts
import { MongoServerError, type ClientSession } from 'mongodb'
import type { Estoque } from '../aplicacao/portas.ts'
import type { Pedido } from '../dominio/pedido.ts'
import { RegraQuebrada } from '../dominio/produto.ts'
import type { Banco } from './banco.ts'
import { criarVez } from './na-vez.ts'

export function estoqueNoMongo({ cliente, produtos, pedidos }: Banco): Estoque {
  const naVez = criarVez()
  const juntos = <T>(fazer: (sessao: ClientSession) => Promise<T>) =>
    cliente.withSession((sessao) =>
      sessao.withTransaction(() => fazer(sessao), { readConcern: { level: 'snapshot' }, writeConcern: { w: 'majority' } }),
    )

  /** Devolve um vencido. O filtro pela situação impede que dois processos devolvam duas vezes. */
  const devolver = ({ _id, itens }: Pedido) =>
    juntos(async (session) => {
      const { modifiedCount } = await pedidos.updateOne({ _id, situacao: 'reservado' }, { $set: { situacao: 'vencido' } }, { session })
      if (modifiedCount === 0) return 0
      for (const { produto, quantidade } of itens)
        await produtos.updateOne({ _id: produto }, { $inc: { estoque: quantidade } }, { session })
      return 1
    })

  return {
    async reservar(pedido) {
      try {
        // A vez evita que pedidos do mesmo produto se atropelem. Quem garante o estoque é a transação.
        await naVez(pedido.itens.map((i) => i.produto), () => juntos(async (session) => {
          await pedidos.insertOne(pedido, { session })
          for (const { produto, quantidade } of pedido.itens) {
            // A condição e a baixa são um passo só: não existe "li 1 e outro levou".
            const { matchedCount } = await produtos.updateOne(
              { _id: produto, estoque: { $gte: quantidade } },
              { $inc: { estoque: -quantidade } },
              { session },
            )
            if (matchedCount === 0) throw new RegraQuebrada('sem-estoque', produto)
          }
        }))
      } catch (erro) {
        // O pedido com esse número já existe: é o mesmo clique chegando de novo.
        if (!(erro instanceof MongoServerError && erro.code === 11000)) throw erro
      }
    },

    async pagar(_id, agora) {
      const pago = await pedidos.updateOne({ _id, situacao: 'reservado', venceEm: { $gt: agora } }, { $set: { situacao: 'pago' } })
      return pago.modifiedCount === 1 || (await pedidos.countDocuments({ _id, situacao: 'pago' })) === 1
    },

    async devolverVencidos(agora) {
      let quantos = 0
      for await (const pedido of pedidos.find({ situacao: 'reservado', venceEm: { $lte: agora } }).limit(100))
        quantos += await devolver(pedido)
      return quantos
    },
  }
}
```

- **`withTransaction`** repete a função sozinho quando duas transações batem no mesmo documento. Por isso, dentro dela não pode haver nada que não deva se repetir, como mandar e-mail.
- **`matchedCount === 0`** significa que a condição falhou. Lançar o erro desfaz tudo, inclusive o pedido já gravado.
- **`w: 'majority'`** só confirma depois que a maioria das máquinas gravou. Se a principal queimar em seguida, a reserva sobrevive.
- **O erro 11000** é "esse `_id` já existe". Como o cliente escolhe o número do pedido, o segundo clique cai aqui, e nada sai do estoque outra vez.
- **`pagar`** exige que o prazo não tenha passado. Pagar e vencer disputam o mesmo campo `situacao`, e só um deles o encontra como `reservado`.

## Um por vez no mesmo produto

O MongoDB não faz fila para o mesmo documento dentro de transações. Quando duas batem, uma é cancelada e **recomeça**. Com duzentas, a maior parte do trabalho vai para o lixo.

```ts src/infra/na-vez.ts
/** Dentro deste programa, deixa passar um por vez em cada chave. */
export function criarVez() {
  const ultimos = new Map<string, Promise<unknown>>()
  return async function naVez<T>(chaves: string[], fazer: () => Promise<T>): Promise<T> {
    const [chave, ...outras] = chaves
    if (chave === undefined) return fazer()
    const minha = (ultimos.get(chave) ?? Promise.resolve()).then(() => naVez(outras, fazer))
    const fim = minha.catch(() => {})
    ultimos.set(chave, fim)
    fim.then(() => ultimos.get(chave) === fim && ultimos.delete(chave))
    return minha
  }
}
```

Cada chave guarda a última promessa da fila, e quem chega espera por ela. Pedidos de produtos diferentes passam lado a lado. Quando a fila esvazia, a chave some do mapa, e a memória não cresce.

Numa prova à parte, com 200 pedidos do mesmo produto em quatro rodadas, a espera total ficou assim:

| | Tempo das 200 respostas |
| --- | --- |
| Só a transação | de 795 a 1.324 ms |
| Com a vez | de 286 a 376 ms |

A vez é só **velocidade**. Ela funciona dentro de um programa. Com três cópias do site, haverá até três pedidos batendo no mesmo produto, e a transação continua garantindo o número certo.

## Os testes que provocam o problema

```ts testes/estoque.test.ts
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { PRAZO } from '../src/dominio/pedido.ts'
import { banco, estoqueDe, loja, relogio, tenis } from './base.ts'

test('40 pessoas e 10 unidades: dez levam', async () => {
  await loja.cadastrar(tenis('t1'))
  const respostas = await Promise.allSettled(Array.from({ length: 40 }, (_, i) => loja.reservar(`p${i}`, `c${i}`, [{ produto: 't1', quantidade: 1 }])))
  assert.equal(respostas.filter((r) => r.status === 'fulfilled').length, 10)
  assert.ok(respostas.every((r) => r.status === 'fulfilled' || r.reason.motivo === 'sem-estoque'))
  assert.equal(await estoqueDe('t1'), 0)
})

test('falta um item do carrinho: nenhum sai do estoque', async () => {
  await loja.cadastrar(tenis('t1'))
  await loja.cadastrar(tenis('t2', { estoque: 0 }))
  const carrinho = [{ produto: 't1', quantidade: 2 }, { produto: 't2', quantidade: 1 }]
  await assert.rejects(loja.reservar('p1', 'ana', carrinho), { motivo: 'sem-estoque' })
  assert.equal(await estoqueDe('t1'), 10)
  assert.equal(await banco.pedidos.countDocuments(), 0)
})

test('o mesmo pedido, repetido, tira uma vez só', async () => {
  await loja.cadastrar(tenis('t1'))
  await loja.reservar('p1', 'ana', [{ produto: 't1', quantidade: 1 }])
  await loja.reservar('p1', 'ana', [{ produto: 't1', quantidade: 1 }])
  assert.equal(await estoqueDe('t1'), 9)
})

test('reserva vencida volta uma vez, mesmo com cinco zeladores', async () => {
  await loja.cadastrar(tenis('t1'))
  await loja.reservar('p1', 'ana', [{ produto: 't1', quantidade: 3 }])
  await loja.reservar('p2', 'bia', [{ produto: 't1', quantidade: 2 }])
  await loja.pagar('p2')
  relogio.agora = new Date(Date.now() + PRAZO + 1)
  const devolvidos = await Promise.all(Array.from({ length: 5 }, () => loja.devolverVencidos()))
  assert.equal(devolvidos.reduce((a, b) => a + b), 1)
  assert.equal(await estoqueDe('t1'), 8) // só as 2 pagas saíram
  await assert.rejects(loja.pagar('p1'), { motivo: 'vencido' })
})
```

O último junta dois perigos. Cinco zeladores tentam devolver a mesma reserva no mesmo instante, e o estoque precisa voltar **uma vez**. Quem garante é o filtro `situacao: 'reservado'`: o primeiro muda para `vencido`, e os outros não encontram mais nada.

> [!nao] Devolver o estoque com índice TTL
>
> O índice TTL apaga documentos vencidos sozinho, e parece perfeito para reservas. Só que ele **apaga** e não executa nada: o pedido some e a unidade nunca volta. Aqui, quem devolve é o zelador.

> [!atencao] Transação custa caro
>
> Ela segura recursos, pode recomeçar e, num conjunto com várias máquinas, espera a resposta das outras. Se o pedido tivesse sempre um item e o estoque fosse o único campo a mudar, um `updateOne` com condição bastaria. Use transação quando duas ou mais coisas precisam mudar **juntas**.
