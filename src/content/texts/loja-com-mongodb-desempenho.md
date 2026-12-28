> [!definicao]
>
> Otimizar é **trocar trabalho de lugar**: fazer uma vez, na gravação, o que seria feito mil vezes na leitura. Medir mostra se a troca valeu a pena.

> [!analogia] O pote de balas
>
> Toda visita pergunta quantas balas há no pote. Você pode despejar e contar a cada pergunta, ou colar um **bilhete na tampa** e corrigi-lo de vez em quando. O bilhete só atrapalha se alguém precisar do número exato daquele segundo.

```animacao
pote-de-balas-mongodb
```

## A massa de teste

```ts carga/semear.ts
import { FICHAS, etiquetas } from '../src/dominio/produto.ts'
import { abrirBanco, preparar, type ProdutoGuardado } from '../src/infra/banco.ts'

const PRODUTOS = 300_000
const VALORES: Record<string, (string | number)[]> = {
  marca: ['Vento', 'Norte', 'Aurora', 'Pico', 'Rio', 'Lume'], cor: ['azul', 'preto', 'branco', 'verde', 'vermelho', 'cinza'],
  tamanho: [36, 37, 38, 39, 40, 41, 42, 43, 44], autor: Array.from({ length: 200 }, (_, i) => `Autor ${i}`),
  idioma: ['pt', 'en', 'es'], capa: ['mole', 'dura'], memoria: [128, 256, 512], tela: ['6.1', '6.5', '6.9'],
  material: ['ferro', 'inox', 'cerâmica'], litros: [1, 2, 3, 5],
}
// Sorteio que sempre dá o mesmo resultado: a medição pode ser repetida.
let semente = 42
const sortear = (ate: number) => (semente = (semente * 48_271) % 2_147_483_647) % ate

const banco = await abrirBanco(process.env.MONGO_URL ?? 'mongodb://127.0.0.1:27017/?replicaSet=rs0', 'loja_carga')
await banco.banco.dropDatabase()
await preparar(banco)

const categorias = Object.keys(FICHAS)
let lote: ProdutoGuardado[] = []
for (let i = 0; i < PRODUTOS; i++) {
  const categoria = categorias[i % categorias.length]
  const atributos = Object.fromEntries(FICHAS[categoria].map((nome) => [nome, VALORES[nome][sortear(VALORES[nome].length)]]))
  lote.push({
    _id: `p${i}`, nome: `${categoria} ${i}`, categoria, centavos: 1_000 + sortear(200_000), estoque: 100,
    atributos, etiquetas: etiquetas(atributos), notas: { quantas: 0, soma: 0 }, ultimas: [],
  })
  if (lote.length === 5_000) {
    await banco.produtos.insertMany(lote, { ordered: false })
    lote = []
  }
}

// O produto mais famoso da loja tem vinte mil avaliações.
const notas = Array.from({ length: 20_000 }, (_, i) => ({ produto: 'p0', cliente: `c${i}`, nota: 1 + sortear(5), texto: `Avaliação número ${i}, com um comentário de tamanho comum.` }))
await banco.avaliacoes.insertMany(notas)
const ultimas = notas.slice(-3).reverse().map(({ cliente, nota, texto }) => ({ cliente, nota, texto }))
await banco.produtos.updateOne({ _id: 'p0' }, { $set: { ultimas, notas: { quantas: notas.length, soma: notas.reduce((s, n) => s + n.nota, 0) } } })

// A versão ingênua guarda os mesmos produtos, sem etiquetas, sem resumo e sem índices.
await banco.produtos.aggregate([{ $unset: ['etiquetas', 'notas', 'ultimas'] }, { $out: 'ingenua' }]).toArray()
console.log(await banco.produtos.countDocuments(), 'produtos prontos')
await banco.cliente.close()
```

São 75 mil produtos por categoria. O sorteio é sempre igual, para a medição poder ser repetida. O produto `p0` recebe 20 mil avaliações.

## O rival

```ts carga/ingenua.ts
import type { Busca } from '../src/aplicacao/portas.ts'
import type { Banco } from '../src/infra/banco.ts'

export const ingenua = ({ banco, avaliacoes }: Banco) => {
  const produtos = banco.collection<{ _id: string; estoque: number }>('ingenua')
  return {
    /** Monta a página na hora, juntando as avaliações e fazendo a média. */
    pagina: (id: string) =>
      produtos
        .aggregate([
          { $match: { _id: id } },
          { $lookup: { from: 'avaliacoes', localField: '_id', foreignField: 'produto', as: 'avaliacoes' } },
          { $set: { media: { $avg: '$avaliacoes.nota' }, ultimas: { $slice: ['$avaliacoes', -3] } } },
          { $unset: 'avaliacoes' },
        ])
        .next(),

    /** Um pipeline só, que faz a lista e as contagens de uma vez. */
    buscar: ({ categoria, filtros }: Busca, atributos: string[], pular = 0) =>
      produtos
        .aggregate([
          { $match: { categoria, ...Object.fromEntries(Object.entries(filtros).map(([nome, v]) => [`atributos.${nome}`, { $in: v }])) } },
          {
            $facet: {
              itens: [{ $sort: { centavos: 1, _id: 1 } }, { $skip: pular }, { $limit: 20 }],
              ...Object.fromEntries(atributos.map((nome) => [nome, [{ $sortByCount: `$atributos.${nome}` }]])),
            },
          },
        ])
        .next(),

    /** Lê, confere e grava o número novo. */
    async reservar(id: string) {
      const produto = await produtos.findOne({ _id: id })
      if (!produto || produto.estoque < 1) return false
      await produtos.updateOne({ _id: id }, { $set: { estoque: produto.estoque - 1 } })
      return true
    },
    repor: (id: string, estoque: number) => produtos.updateOne({ _id: id }, { $set: { estoque } }),
  }
}
```

É o que muita gente escreveria primeiro: juntar tudo com `$lookup`, contar com `$facet`, ler e depois gravar. Ela não tem índice nos atributos. As avaliações, sim, usam o mesmo índice nas duas versões.

## O programa de medição

```ts carga/carga.ts
import { performance } from 'node:perf_hooks'
import type { Busca } from '../src/aplicacao/portas.ts'
import { reservar } from '../src/dominio/pedido.ts'
import { FICHAS } from '../src/dominio/produto.ts'
import { abrirBanco } from '../src/infra/banco.ts'
import { catalogoNoMongo } from '../src/infra/catalogo-no-mongo.ts'
import { estoqueNoMongo } from '../src/infra/estoque-no-mongo.ts'
import { ingenua } from './ingenua.ts'

const banco = await abrirBanco(process.env.MONGO_URL ?? 'mongodb://127.0.0.1:27017/?replicaSet=rs0', 'loja_carga')
const catalogo = catalogoNoMongo(banco)
const estoque = estoqueNoMongo(banco)
const lenta = ingenua(banco)
const inicio = performance.now()
await catalogo.arrumarVitrines()
console.log('Arrumar as vitrines:', Math.round(performance.now() - inicio), 'ms')

async function meio(fazer: () => Promise<unknown>, vezes = 15) {
  const tempos: number[] = []
  for (let i = 0; i < vezes; i++) {
    const inicio = performance.now()
    await fazer()
    tempos.push(performance.now() - inicio)
  }
  return Number(tempos.sort((a, b) => a - b)[vezes >> 1].toFixed(1))
}

const dois: Busca = { categoria: 'tenis', filtros: { cor: ['azul'], tamanho: ['42'] } }
const nenhum: Busca = { categoria: 'tenis', filtros: {} }
const comNumero = { ...dois, filtros: { cor: ['azul'], tamanho: [42 as unknown as string] } } // na ingênua, 42 é número
const longe = (await banco.produtos.find({ categoria: 'tenis' }).sort({ centavos: 1, _id: 1 }).skip(50_000).limit(1).next())!

console.table({
  'página com 20 mil avaliações': { 'ingênua (ms)': await meio(() => lenta.pagina('p0')), 'o projeto (ms)': await meio(() => catalogo.pagina('p0')) },
  'busca com dois filtros': { 'ingênua (ms)': await meio(() => lenta.buscar(comNumero, FICHAS.tenis)), 'o projeto (ms)': await meio(() => catalogo.buscar(dois)) },
  'categoria inteira, sem filtro': { 'ingênua (ms)': await meio(() => lenta.buscar(nenhum, FICHAS.tenis)), 'o projeto (ms)': await meio(() => catalogo.buscar(nenhum)) },
  'só a lista, na página 2.501': {
    'ingênua (ms)': await meio(() => lenta.buscar(nenhum, [], 50_000)),
    'o projeto (ms)': await meio(() => banco.produtos.find({ categoria: 'tenis', $or: [{ centavos: { $gt: longe.centavos } }, { centavos: longe.centavos, _id: { $gt: longe._id } }] }).sort({ centavos: 1, _id: 1 }).limit(20).toArray()),
  },
})

/** Duzentas pessoas querem uma unidade cada. Há cem no estoque. */
async function disputar(levar: (quem: number) => Promise<unknown>, sobrou: () => Promise<number>) {
  const inicio = performance.now()
  const respostas = await Promise.allSettled(Array.from({ length: 200 }, (_, i) => levar(i)))
  const ms = Math.round(performance.now() - inicio)
  const levaram = respostas.filter((r) => r.status === 'fulfilled' && r.value !== false).length
  return { 'tinha': 100, 'levaram': levaram, 'sobrou': await sobrou(), 'tempo (ms)': ms }
}
const estoqueDe = async (id: string) => (await banco.banco.collection<{ _id: string; estoque: number }>(id === 'p4' ? 'ingenua' : 'produtos').findOne({ _id: id }))!.estoque
const pedido = (n: string, produto: string) => estoque.reservar(reservar(n, 'ana', [{ produto, quantidade: 1 }], new Date()))
await banco.pedidos.deleteMany()
await lenta.repor('p4', 100)
await banco.produtos.updateMany({ _id: { $in: Array.from({ length: 208 }, (_, i) => `p${i}`) } }, { $set: { estoque: 100 } })
console.table({
  'ler e gravar': await disputar(() => lenta.reservar('p4'), () => estoqueDe('p4')),
  'transação, todos no mesmo produto': await disputar((i) => pedido(`a${i}`, 'p5'), () => estoqueDe('p5')),
  'transação, um produto para cada': await disputar((i) => pedido(`b${i}`, `p${6 + i}`), async () => 100),
})
await banco.cliente.close()
```

```bash
npm run semear
npm run carga
```

```text
┌───────────────────────────────┬──────────────┬────────────────┐
│ (index)                       │ ingênua (ms) │ o projeto (ms) │
├───────────────────────────────┼──────────────┼────────────────┤
│ página com 20 mil avaliações  │ 14.5         │ 0.6            │
│ busca com dois filtros        │ 59           │ 28.7           │
│ categoria inteira, sem filtro │ 106.9        │ 0.8            │
│ só a lista, na página 2.501   │ 130.5        │ 1.1            │
└───────────────────────────────┴──────────────┴────────────────┘
```

É a segunda de duas rodadas parecidas, com MongoDB 8.3 num contêiner limitado a 1 GB de memória e Node.js 26, no mesmo computador de 16 processadores lógicos. Cada tempo é o do meio entre 15 repetições.

- **A página** já estava pronta. A ingênua abriu 20 mil avaliações para mostrar três.
- **A categoria inteira** lê a vitrine. Refazer as quatro vitrines levou 0,3 segundo, uma vez por minuto, nos fundos.
- **A página 2.501** começa direto no lugar certo. A ingênua pulou 50 mil produtos para mostrar 20.
- **A busca com dois filtros** foi a que menos ganhou. Vale entender por quê.

## O que o banco fez por dentro

O `explain` mostra o plano: os passos que o banco escolheu e quanto trabalho deram.

```ts carga/planos.ts
import { BSON, type Document } from 'mongodb'
import { abrirBanco } from '../src/infra/banco.ts'

const { cliente, banco, produtos, avaliacoes } = await abrirBanco(process.env.MONGO_URL ?? 'mongodb://127.0.0.1:27017/?replicaSet=rs0', 'loja_carga')

/** Desce a árvore do plano e escreve os passos, do último ao primeiro. */
const passos = (p: Document): string => p.stage + (p.inputStage ? ` < ${passos(p.inputStage)}` : '')
const resumo = ({ executionStats: e }: Document) => ({
  passos: passos(e.executionStages), chaves: e.totalKeysExamined, documentos: e.totalDocsExamined, devolvidos: e.nReturned, ms: e.executionTimeMillis,
})
const ordem = { centavos: 1, _id: 1 } as const
const filtro = { categoria: 'tenis', $and: [{ etiquetas: 'cor:azul' }, { etiquetas: 'tamanho:42' }] }

console.table({
  'lista, sem índice': resumo(await banco.collection('ingenua').find({ categoria: 'tenis', 'atributos.cor': 'azul', 'atributos.tamanho': 42 }).sort(ordem).limit(20).explain('executionStats')),
  'lista, com índice': resumo(await produtos.find(filtro).sort(ordem).limit(20).explain('executionStats')),
  'contagem, com índice': resumo(await produtos.find(filtro, { projection: { etiquetas: 1 } }).explain('executionStats')),
})

const uma = BSON.calculateObjectSize((await avaliacoes.findOne({ produto: 'p0' }, { projection: { _id: 0, produto: 0 } }))!)
console.log(`Uma avaliação ocupa ${uma} bytes. Num documento de 16 MB caberiam ${Math.floor((16 * 1024 * 1024) / uma)}.`)
const { size, indexSizes } = (await banco.command({ collStats: 'produtos' })) as { size: number; indexSizes: Record<string, number> }
console.log('Produtos:', Math.round(size / 1e6), 'MB. Índices:', Object.entries(indexSizes).map(([n, b]) => `${n} ${Math.round(b / 1e6)} MB`).join(', '))
await cliente.close()
```

```bash
npm run planos
```

```text
┌──────────────────────┬──────────────────────────────────────┬────────┬────────────┬────────────┬────┐
│ (index)              │ passos                               │ chaves │ documentos │ devolvidos │ ms │
├──────────────────────┼──────────────────────────────────────┼────────┼────────────┼────────────┼────┤
│ lista, sem índice    │ 'SORT < COLLSCAN'                    │ 0      │ 300000     │ 20         │ 63 │
│ lista, com índice    │ 'LIMIT < FETCH < IXSCAN'             │ 160    │ 160        │ 20         │ 1  │
│ contagem, com índice │ 'PROJECTION_SIMPLE < FETCH < IXSCAN' │ 12507  │ 12507      │ 1412       │ 22 │
└──────────────────────┴──────────────────────────────────────┴────────┴────────────┴────────────┴────┘
```

| Passo | Em português |
| --- | --- |
| `COLLSCAN` | Leu a coleção inteira |
| `IXSCAN` | Percorreu um trecho do índice |
| `FETCH` | Abriu o documento para ver o resto |
| `SORT` | Ordenou na memória, por falta de índice na ordem certa |

Na **lista**, o banco anda pelos azuis, do mais barato ao mais caro, e para quando junta vinte de tamanho 42. Abriu 160.

Na **contagem**, não dá para parar cedo. Ele abre os 12.507 azuis para descobrir que 1.412 são 42, e ainda há as contagens que ignoram cada filtro. O índice corta o trabalho de 300 mil para uma fração, e a fração ainda pesa.

## A disputa

```text
┌───────────────────────────────────┬───────┬─────────┬────────┬────────────┐
│ (index)                           │ tinha │ levaram │ sobrou │ tempo (ms) │
├───────────────────────────────────┼───────┼─────────┼────────┼────────────┤
│ ler e gravar                      │ 100   │ 200     │ 99     │ 92         │
│ transação, todos no mesmo produto │ 100   │ 100     │ 0      │ 372        │
│ transação, um produto para cada   │ 100   │ 200     │ 100    │ 104        │
└───────────────────────────────────┴───────┴─────────┴────────┴────────────┘
```

A primeira linha é rápida e **errada**. A segunda acerta e paga com espera. A terceira é o dia a dia, com cada pessoa num produto; ali o número 100 da coluna "sobrou" é fixo, porque são 200 estoques diferentes.

## O preço do desenho

O programa de planos também mostrou o espaço: 86 MB de produtos e **57 MB de índices**. O das etiquetas, sozinho, tem 37 MB, porque guarda uma entrada por etiqueta. Cada atributo novo pesa ali e em cada cadastro.

> [!nao] Olhar só o tempo do explain
>
> Com tudo na memória, até um `COLLSCAN` responde em 63 ms e parece aceitável. Compare **documentos examinados com devolvidos**. Trezentos mil para devolver vinte é ruim em qualquer máquina, e fica insuportável quando os dados não couberem mais na memória.

> [!atencao] O que a medição não mostra
>
> Tudo rodou numa máquina só, e a confirmação da maioria foi imediata. Com três máquinas, cada transação espera a rede. E 300 mil produtos cabem na memória. Refaça a conta com o seu volume.
