> [!definicao]
>
> **Modelar** é decidir o que fica junto. No MongoDB, a regra prática é: dados lidos juntos ficam no mesmo documento, desde que esse documento **não cresça para sempre**.

> [!analogia] As fotos na geladeira
>
> A família tem duas mil fotos no armário e **três na porta da geladeira**. Quem passa pela cozinha vê as três, sem abrir caixa nenhuma. Chegou foto nova? Ela vai para a porta, e a mais antiga da porta sai. No armário, continua guardada.

```animacao
fotos-na-geladeira-mongodb
```

## A ficha de cada categoria

```ts src/dominio/produto.ts
export type Valor = string | number | boolean
export type Produto = {
  _id: string
  nome: string
  categoria: string
  centavos: number
  estoque: number
  atributos: Record<string, Valor>
}
export type Avaliacao = { produto: string; cliente: string; nota: number; texto: string }

const FRASES = {
  ficha: 'A ficha do produto está incompleta',
  'sem-estoque': 'Não há unidades suficientes',
  pedido: 'O pedido precisa ter de 1 a 20 itens, com 1 a 10 unidades cada',
  nota: 'A nota vai de 1 a 5',
  repetida: 'Você já avaliou este produto',
  inexistente: 'Isso não existe',
  vencido: 'A reserva venceu',
}
export class RegraQuebrada extends Error {
  readonly motivo: keyof typeof FRASES
  constructor(motivo: keyof typeof FRASES, detalhe = '') {
    super(FRASES[motivo] + (detalhe && `: ${detalhe}`))
    this.motivo = motivo
  }
}

/** Cada categoria tem a própria ficha. Categoria nova é uma linha nova, sem mexer no banco. */
export const FICHAS: Record<string, string[]> = {
  tenis: ['marca', 'cor', 'tamanho'],
  livro: ['autor', 'idioma', 'capa'],
  celular: ['marca', 'cor', 'memoria', 'tela'],
  panela: ['marca', 'material', 'litros'],
}

export function conferirFicha(p: Produto) {
  const pedidos = FICHAS[p.categoria]
  if (!pedidos) throw new RegraQuebrada('ficha', `categoria ${p.categoria}`)
  const faltam = pedidos.filter((nome) => p.atributos[nome] === undefined)
  if (faltam.length) throw new RegraQuebrada('ficha', `falta ${faltam.join(', ')}`)
}

/** Transforma {cor: "azul", tamanho: 42} em ["cor:azul", "tamanho:42"], que cabe num índice só. */
export const etiquetas = (atributos: Record<string, Valor>) =>
  Object.entries(atributos).map(([nome, valor]) => `${nome}:${valor}`)
```

- **`FICHAS`** lista o que cada categoria precisa informar. Vender guarda-chuva é acrescentar **uma linha**, sem mudar a estrutura do banco.
- **`conferirFicha`** recusa um tênis sem tamanho e diz o que falta.
- **`etiquetas`** transforma `{cor: "azul"}` em `"cor:azul"`. Parece detalhe, e é a base da busca rápida, que vem [no próximo artigo](/conceitos/loja-com-mongodb-busca).
- **`RegraQuebrada`** separa "o cliente pediu algo impossível" de "o sistema quebrou". O preço está em **centavos**, em número inteiro, para a conta nunca errar por arredondamento.

## Um tênis e um livro, lado a lado

```json
{
  "_id": "t1",
  "nome": "Tênis Vento",
  "categoria": "tenis",
  "centavos": 19990,
  "estoque": 1,
  "atributos": { "marca": "Vento", "cor": "azul", "tamanho": 42 },
  "etiquetas": ["marca:Vento", "cor:azul", "tamanho:42"],
  "notas": { "quantas": 1, "soma": 5 },
  "ultimas": [{ "cliente": "ana", "nota": 5, "texto": "Confortável" }]
}
```

O livro tem os mesmos campos de fora, e em `atributos` traz autor, idioma e capa. Os dois moram na mesma coleção.

| Campo | Por que está aqui |
| --- | --- |
| `atributos` | É o que a página mostra |
| `etiquetas` | É a cópia em formato de busca |
| `notas` | Quantas e a soma: a média sai com uma divisão |
| `ultimas` | As três avaliações que a página exibe |

Há repetição de propósito. Isso se chama [desnormalizar](/conceitos/desnormalizacao): copiar para ler rápido, e aceitar a tarefa de manter a cópia certa.

## Por que não guardar todas as avaliações?

Um documento do MongoDB tem o limite de **16 MB**. Uma avaliação do nosso teste ocupa 102 bytes, e caberiam umas 164 mil. O limite, porém, não é o primeiro problema. Muito antes dele, cada visita à página carregaria milhares de textos que ninguém pediu.

Esse desenho tem nome, *subset pattern*: no documento fica só o **pedaço** mais usado.

## O banco também confere

```ts src/infra/banco.ts
import { MongoClient, type Document } from 'mongodb'
import type { Pagina } from '../aplicacao/portas.ts'
import type { Pedido } from '../dominio/pedido.ts'
import type { Avaliacao } from '../dominio/produto.ts'

export type ProdutoGuardado = Pagina & { etiquetas: string[] }
/** Contagens prontas de uma categoria inteira: [{e: "cor:azul", n: 120}, …] */
export type Vitrine = { _id: string; contagens: { e: string; n: number }[] }

export async function abrirBanco(url: string, nome = 'loja') {
  const cliente = new MongoClient(url, { maxPoolSize: 50, serverSelectionTimeoutMS: 5_000 })
  await cliente.connect()
  const banco = cliente.db(nome)
  return {
    cliente,
    banco,
    produtos: banco.collection<ProdutoGuardado>('produtos'),
    avaliacoes: banco.collection<Avaliacao>('avaliacoes'),
    pedidos: banco.collection<Pedido>('pedidos'),
    vitrines: banco.collection<Vitrine>('vitrines'),
    interessados: banco.collection<{ _id: string; produto: string; cliente: string; desde: Date }>('interessados'),
    marcadores: banco.collection<{ _id: string; token: unknown }>('marcadores'),
  }
}
export type Banco = Awaited<ReturnType<typeof abrirBanco>>

// O comum a todo produto é vigiado pelo banco. O que muda por categoria fica com o domínio.
const produto: Document = {
  bsonType: 'object',
  required: ['nome', 'categoria', 'centavos', 'estoque', 'atributos', 'etiquetas', 'notas', 'ultimas'],
  properties: {
    nome: { bsonType: 'string', minLength: 1, maxLength: 200 },
    centavos: { bsonType: ['int', 'long'], minimum: 1 },
    estoque: { bsonType: ['int', 'long'], minimum: 0 },
    atributos: { bsonType: 'object', maxProperties: 30 },
    ultimas: { bsonType: 'array', maxItems: 3 },
  },
}

/** Pode rodar toda vez que o programa liga: o que já existe fica como está. */
export async function preparar({ banco, produtos, avaliacoes, pedidos, interessados }: Banco) {
  // Site e zelador ligam ao mesmo tempo: quem chegar depois encontra a coleção pronta (erro 48).
  await banco.createCollection('produtos').catch((erro) => {
    if (erro.code !== 48) throw erro
  })
  await banco.command({ collMod: 'produtos', validator: { $jsonSchema: produto } })

  await Promise.all([
    // Igualdade primeiro, depois a ordem da lista: o índice filtra e já entrega ordenado.
    produtos.createIndex({ categoria: 1, etiquetas: 1, centavos: 1, _id: 1 }),
    produtos.createIndex({ categoria: 1, centavos: 1, _id: 1 }),
    avaliacoes.createIndex({ produto: 1, cliente: 1 }, { unique: true }),
    interessados.createIndex({ produto: 1 }),
    pedidos.createIndex({ venceEm: 1 }, { partialFilterExpression: { situacao: 'reservado' } }),
  ])
}
```

- **O `$jsonSchema`** recusa preço zerado, estoque negativo e mais de três avaliações na página. Vale até para quem abrir o `mongosh` e gravar à mão.
- **Atributos** só têm o tamanho limitado. O que vai dentro muda por categoria, e isso é assunto do domínio.
- **O índice único** em `avaliacoes` garante uma avaliação por pessoa e produto.
- **O índice parcial** em `pedidos` só guarda os reservados. Os pagos, que serão milhões, não ocupam espaço nele.
- **O erro 48** quer dizer "essa coleção já existe". Descobrimos esse caso do jeito difícil: no primeiro teste com contêineres, site e zelador ligaram no mesmo instante, os dois tentaram criar a coleção, e o site caiu.

## Avaliar muda duas coisas

A avaliação entra numa coleção e o resumo muda em outra. As duas gravações vão numa [transação](/conceitos/transacoes):

```ts src/infra/catalogo-no-mongo.ts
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
```

O `$push` com `$position: 0` põe a nova na frente, e o `$slice: 3` corta a sobra. O `$inc` soma sem precisar ler antes, e por isso duas avaliações ao mesmo tempo não se apagam.

Dois testes provocam os casos ruins, e aparecem inteiros no próximo artigo. Um grava estoque negativo por fora do programa, e o banco recusa. O outro manda cinco avaliações e confere que ficaram três na página e as cinco na conta.

> [!nao] Guardar a média pronta
>
> Com só a média, a próxima nota não tem como entrar na conta. Guarde a **quantidade e a soma**. A média é uma divisão na tela.

> [!atencao] Atributo que muda de nome
>
> Se um dia `cor` virar `cores`, os documentos antigos continuam com o nome velho. O MongoDB não reclama, e a busca esquece esses produtos. Mude em três passos: o programa aceita os dois nomes, um trabalho em lote converte os antigos, e só então o nome velho sai.
