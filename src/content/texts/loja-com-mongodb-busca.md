> [!definicao]
>
> **Busca facetada** é a busca com aquela coluna de opções ao lado: "azul (120), preto (88)". Cada grupo de opções é uma **faceta**. A tela precisa de duas respostas: a lista de produtos e a contagem de cada opção.

> [!analogia] O índice do livro de receitas
>
> No fim do livro há uma lista: "frango: 12, 40, 77" e "limão: 40, 91". Quer frango com limão? Você cruza as duas listas e abre **só a página 40**. Sem o índice, folhearia o livro inteiro a cada fome.

```animacao
livro-de-receitas-mongodb
```

## Um índice para todos os filtros

O caminho óbvio seria um índice para cor, outro para tamanho, outro para autor. Com cem atributos, seriam cem índices, e cada gravação atualizaria vários deles.

Com as etiquetas, basta um: `{ categoria, etiquetas, centavos, _id }`. Como `etiquetas` é uma lista, o MongoDB cria **uma entrada para cada etiqueta**. Isso se chama índice *multikey*. A ordem dos campos também conta: primeiro o que filtramos por igualdade, depois a ordem da lista. Assim os produtos já saem do índice do mais barato ao mais caro.

## O adaptador do catálogo

```ts src/infra/catalogo-no-mongo.ts
import { MongoServerError, type Filter } from 'mongodb'
import type { Busca, Catalogo, Pagina } from '../aplicacao/portas.ts'
import { etiquetas, FICHAS, RegraQuebrada } from '../dominio/produto.ts'
import type { Banco, ProdutoGuardado, Vitrine } from './banco.ts'

const semEtiquetas = { etiquetas: 0 } as const

/** Cada filtro vira uma lista de etiquetas aceitas. `menos` deixa um filtro de fora. */
function montarFiltro({ categoria, filtros }: Busca, menos?: string): Filter<ProdutoGuardado> {
  const grupos = Object.entries(filtros)
    .filter(([nome, valores]) => nome !== menos && valores.length > 0)
    .map(([nome, valores]) => ({ etiquetas: { $in: valores.map((v) => `${nome}:${v}`) } }))
  return grupos.length ? { categoria, $and: grupos } : { categoria }
}

/** [{e: "cor:azul", n: 3}] vira {cor: {azul: 3}}, que é o que a tela usa. */
function agrupar(contagens: Vitrine['contagens']) {
  const facetas: Record<string, Record<string, number>> = {}
  for (const { e, n } of contagens) {
    const corte = e.indexOf(':')
    ;(facetas[e.slice(0, corte)] ??= {})[e.slice(corte + 1)] = n
  }
  return facetas
}

export function catalogoNoMongo({ cliente, produtos, avaliacoes, vitrines }: Banco): Catalogo {
  /** Conta quantos produtos há em cada valor. O `so` limita a um atributo. */
  async function contar(filtro: Filter<ProdutoGuardado>, so?: string) {
    const contagens = await produtos
      .aggregate<{ e: string; n: number }>([
        { $match: filtro },
        { $project: { _id: 0, etiquetas: 1 } },
        { $unwind: '$etiquetas' },
        ...(so ? [{ $match: { etiquetas: { $gte: `${so}:`, $lt: `${so};` } } }] : []),
        { $group: { _id: '$etiquetas', n: { $sum: 1 } } },
        { $sort: { n: -1, _id: 1 } },
        { $project: { _id: 0, e: '$_id', n: 1 } },
      ])
      .toArray()
    return agrupar(contagens)
  }

  /** Categoria inteira: usa a contagem pronta. Se ainda não há, conta agora. */
  async function daVitrine(categoria: string) {
    const pronta = await vitrines.findOne({ _id: categoria })
    return pronta ? agrupar(pronta.contagens) : contar({ categoria })
  }

  return {
    async guardar({ _id, ...produto }) {
      await produtos.updateOne(
        { _id },
        {
          $set: { ...produto, etiquetas: etiquetas(produto.atributos) },
          $setOnInsert: { notas: { quantas: 0, soma: 0 }, ultimas: [] },
        },
        { upsert: true },
      )
    },

    pagina: (id) => produtos.findOne<Pagina>({ _id: id }, { projection: semEtiquetas }),

    async buscar(busca) {
      const { depois, categoria, filtros } = busca
      const filtro = montarFiltro(busca)
      const daqui: Filter<ProdutoGuardado> = depois
        ? { $and: [filtro, { $or: [{ centavos: { $gt: depois.centavos } }, { centavos: depois.centavos, _id: { $gt: depois._id } }] }] }
        : filtro
      // Quem marcou "azul" ainda quer ver quantos pretos há: cada faceta ignora o próprio filtro.
      const marcados = Object.keys(filtros).filter((nome) => filtros[nome].length > 0 && FICHAS[categoria]?.includes(nome))
      const [itens, gerais, ...proprias] = await Promise.all([
        produtos.find(daqui, { projection: { nome: 1, centavos: 1 } }).sort({ centavos: 1, _id: 1 }).limit(20).toArray(),
        '$and' in filtro ? contar(filtro) : daVitrine(categoria),
        ...marcados.map((nome) => contar(montarFiltro(busca, nome), nome)),
      ])
      return { itens, facetas: Object.assign(gerais, ...proprias) }
    },

    async arrumarVitrines() {
      await produtos
        .aggregate([
          { $project: { categoria: 1, etiquetas: 1 } },
          { $unwind: '$etiquetas' },
          { $group: { _id: { categoria: '$categoria', e: '$etiquetas' }, n: { $sum: 1 } } },
          { $sort: { n: -1, _id: 1 } },
          { $group: { _id: '$_id.categoria', contagens: { $push: { e: '$_id.e', n: '$n' } } } },
          { $merge: { into: 'vitrines', whenMatched: 'replace' } },
        ])
        .toArray()
    },

    async avaliar(avaliacao) {
      const { produto, cliente: quem, nota, texto } = avaliacao
      await cliente
        .withSession((sessao) =>
          sessao.withTransaction(async () => {
            await avaliacoes.insertOne({ ...avaliacao }, { session: sessao })
            // O resumo mora no produto: abrir a página não precisa somar nada.
            const { matchedCount } = await produtos.updateOne(
              { _id: produto },
              {
                $inc: { 'notas.quantas': 1, 'notas.soma': nota },
                $push: { ultimas: { $each: [{ cliente: quem, nota, texto }], $position: 0, $slice: 3 } },
              },
              { session: sessao },
            )
            if (matchedCount === 0) throw new RegraQuebrada('inexistente')
          }),
        )
        .catch((erro) => {
          throw erro instanceof MongoServerError && erro.code === 11000 ? new RegraQuebrada('repetida') : erro
        })
    },
  }
}
```

### O que olhar

1. **`montarFiltro`**: duas cores marcadas são "azul **ou** preto", dentro de um `$in`. Cor e tamanho são "azul **e** 42", dentro de um `$and`.
2. **`menos`**: para contar cores, tiramos o filtro de cor. Sem isso, quem marcou azul veria "preto (0)" e não teria como trocar.
3. **`daqui`**: a segunda página pede "preço maior que o último, ou igual com `_id` maior". Pular mil linhas com `skip(1000)` obrigaria o banco a passar por todas. O `_id` desempata produtos com o mesmo preço.
4. **`Promise.all`**: a lista e as contagens vão ao banco juntas, e a pessoa espera só a mais lenta.
5. **`$gte: 'cor:'` e `$lt: 'cor;'`**: o ponto e vírgula vem logo depois dos dois-pontos na ordem dos caracteres. O par quer dizer "tudo que começa com `cor:`".

## Contar uma vez, mostrar mil

A tela mais aberta é a da categoria inteira, sem filtro. É também a pior: contar as cores de 75 mil tênis é ler 75 mil documentos. Na nossa primeira medição, ela levou 123 ms, **mais que a versão ingênua**.

A saída foi o `arrumarVitrines`. O zelador conta tudo uma vez por minuto e guarda o resultado com `$merge`, que grava a saída de uma agregação em outra coleção. A pessoa lê um documento pronto.

| Situação | De onde vem a contagem |
| --- | --- |
| Nenhum filtro marcado | Vitrine pronta, com até um minuto de atraso |
| Algum filtro marcado | Contada na hora |

O atraso só atinge o número ao lado da cor. A lista de produtos é sempre a atual.

## Os testes

```ts testes/catalogo.test.ts
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { banco, loja, tenis } from './base.ts'

test('cada categoria exige a própria ficha', async () => {
  await loja.cadastrar({ _id: 'l1', nome: 'Dom Casmurro', categoria: 'livro', centavos: 3_000, estoque: 5, atributos: { autor: 'Machado de Assis', idioma: 'pt', capa: 'mole' } })
  await assert.rejects(loja.cadastrar(tenis('t1', { atributos: { marca: 'Vento', cor: 'azul' } })), /falta tamanho/)
})

test('o banco recusa estoque negativo, mesmo de quem não passa pelo domínio', async () => {
  await loja.cadastrar(tenis('t1'))
  await assert.rejects(banco.produtos.updateOne({ _id: 't1' }, { $set: { estoque: -1 } }), /Document failed validation/)
})

test('as facetas contam certo, e cada uma ignora o próprio filtro', async () => {
  const cores = ['azul', 'azul', 'azul', 'preto', 'preto', 'verde']
  for (const [i, cor] of cores.entries())
    await loja.cadastrar(tenis(`t${i}`, { centavos: 1_000 * (i + 1), atributos: { marca: 'Vento', cor, tamanho: i % 2 ? 42 : 41 } }))

  const { itens, facetas } = await loja.buscar({ categoria: 'tenis', filtros: { cor: ['azul'] } })
  assert.deepEqual(itens.map((i) => i._id), ['t0', 't1', 't2'])
  assert.deepEqual(facetas.cor, { azul: 3, preto: 2, verde: 1 }) // ainda dá para trocar de cor
  assert.deepEqual(facetas.tamanho, { 41: 2, 42: 1 }) // só dos azuis
})

test('sem filtro, a contagem vem pronta e acompanha a última arrumação', async () => {
  await loja.cadastrar(tenis('t1'))
  await loja.arrumarVitrines()
  await loja.cadastrar(tenis('t2'))
  const corDe = async () => (await loja.buscar({ categoria: 'tenis', filtros: {} })).facetas.cor
  assert.deepEqual(await corDe(), { azul: 1 }) // o segundo ainda não foi contado
  await loja.arrumarVitrines()
  assert.deepEqual(await corDe(), { azul: 2 })
})

test('a página seguinte continua de onde a anterior parou', async () => {
  for (let i = 0; i < 45; i++) await loja.cadastrar(tenis(`t${String(i).padStart(2, '0')}`)) // todos com o mesmo preço
  const vistos: string[] = []
  let depois: { centavos: number; _id: string } | undefined
  for (;;) {
    const { itens } = await loja.buscar({ categoria: 'tenis', filtros: {}, depois })
    if (itens.length === 0) break
    vistos.push(...itens.map((i) => i._id))
    depois = itens.at(-1)
  }
  assert.equal(new Set(vistos).size, 45)
  assert.equal(vistos.length, 45)
})

test('a página guarda só as três últimas avaliações, e o resumo de todas', async () => {
  await loja.cadastrar(tenis('t1'))
  for (let i = 1; i <= 5; i++) await loja.avaliar({ produto: 't1', cliente: `c${i}`, nota: i, texto: `nota ${i}` })
  await assert.rejects(loja.avaliar({ produto: 't1', cliente: 'c1', nota: 5, texto: 'de novo' }), { motivo: 'repetida' })
  const { notas, ultimas } = await loja.pagina('t1')
  assert.deepEqual(notas, { quantas: 5, soma: 15 })
  assert.deepEqual(ultimas.map((a) => a.cliente), ['c5', 'c4', 'c3'])
})
```

O teste das páginas usa 45 produtos **com o mesmo preço**. É o caso que derruba a paginação sem desempate: produtos somem ou aparecem duas vezes.

> [!nao] Usar `$facet` achando que ele acelera
>
> O `$facet` faz várias contas num pedido só, e parece esperto. Só que cada parte recebe os documentos já filtrados, sem poder usar índice por conta própria. Três consultas com índice, em paralelo, costumam ganhar.

> [!atencao] Palavras são outro assunto
>
> Esta busca filtra por opções. Ela não entende "tenis para corida" com erro de digitação, nem ordena por relevância. Para isso, use um motor de texto, como o Atlas Search. As etiquetas continuam úteis ao lado dele.
