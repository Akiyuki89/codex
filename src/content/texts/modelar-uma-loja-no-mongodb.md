> [!definicao]
>
> Este é um exercício completo: partimos das **telas** de uma loja pequena e chegamos às coleções, às fichas e aos índices.

> [!analogia] Montar a loja da esquina
>
> Antes de comprar prateleiras, você pensa: o que o cliente vê primeiro? O que fica perto do **caixa**? O que só o estoquista pega? O móvel vem depois da resposta.

```animacao
loja-da-esquina-mongodb
```

## 1. As telas

| Tela | Lê ou grava | Com que frequência |
| --- | --- | --- |
| Vitrine da categoria | Nome, foto, preço | Muito |
| Produto | Tudo e 3 avaliações | Muito |
| Carrinho | Itens da pessoa | Médio |
| Fechar a compra | Baixa o estoque, cria o pedido | Pouco, e não pode errar |
| Meus pedidos | Últimos pedidos | Médio |
| Painel do dono | Vendas do dia | Pouco |

## 2. As fichas

```js mongosh
db.produtos.insertOne({
  _id: "caneca-azul",
  nome: "Caneca azul", precoCentavos: 3000, foto: "/f/caneca.jpg",
  categorias: ["casa", "cozinha"],
  atributos: [{ n: "cor", v: "azul" }, { n: "volume", v: 300 }],
  estoque: 2,
  nota: { media: 4.7, votos: 31 },
  ultimasAvaliacoes: [{ quem: "Ana", nota: 5, texto: "Linda" }]
}).acknowledged

db.carrinhos.insertOne({
  _id: 7,
  itens: [{ produtoId: "caneca-azul", quantidade: 1 }],
  mexidoEm: new Date()
}).acknowledged
```

As decisões:

- `atributos` como [lista de pares](/conceitos/padrao-atributo), porque cada produto tem os seus.
- `ultimasAvaliacoes` é um [subconjunto](/conceitos/padrao-subconjunto). Todas ficam em `avaliacoes`.
- `precoCentavos` diz a unidade no nome.
- O carrinho usa o **número do cliente** como `_id`: um por pessoa. E guarda **só** o código do produto, porque o preço precisa ser o de agora.

## 3. Fechar a compra

```js mongosh
const comprar = (produtoId, quantidade, cliente) => {
  const p = db.produtos.findOneAndUpdate(
    { _id: produtoId, estoque: { $gte: quantidade } },
    { $inc: { estoque: -quantidade } }
  )
  if (!p) return "sem estoque"
  db.pedidos.insertOne({
    cliente, estado: "aguardando pagamento", criadoEm: new Date(),
    itens: [{ produtoId, nome: p.nome, precoCentavos: p.precoCentavos, quantidade }],
    totalCentavos: p.precoCentavos * quantidade
  })
  return "pedido criado"
}
comprar("caneca-azul", 2, { _id: 7, nome: "Bia" })
comprar("caneca-azul", 1, { _id: 8, nome: "Caio" })
db.produtos.findOne({}, { estoque: 1 })
db.pedidos.findOne({}, { _id: 0, criadoEm: 0 })
```

O resultado:

```text resposta
pedido criado
sem estoque
{ _id: 'caneca-azul', estoque: 0 }
{
  cliente: { _id: 7, nome: 'Bia' },
  estado: 'aguardando pagamento',
  itens: [
    {
      produtoId: 'caneca-azul',
      nome: 'Caneca azul',
      precoCentavos: 3000,
      quantidade: 2
    }
  ],
  totalCentavos: 6000
}
```

O estoque nunca fica negativo, porque a condição está no [filtro](/conceitos/inc-mul-min-e-max). E o pedido guarda **nome e preço do dia**.

Falta um cuidado: se o programa cair entre as duas gravações, o estoque baixou e o pedido não existe. Com vários itens, envolva tudo em uma [transação](/conceitos/transacao-com-varios-documentos).

## 4. Os índices

```js mongosh
db.produtos.createIndex({ categorias: 1, "nota.media": -1 })
db.produtos.createIndex({ "atributos.n": 1, "atributos.v": 1 })
db.avaliacoes.createIndex({ produtoId: 1, criadaEm: -1 })
db.pedidos.createIndex({ "cliente._id": 1, criadoEm: -1 })
db.pedidos.createIndex({ criadoEm: 1 })
db.carrinhos.createIndex({ mexidoEm: 1 }, { expireAfterSeconds: 60 * 60 * 24 * 30 })
```

O último apaga carrinhos parados há 30 dias, [sozinho](/conceitos/indice-ttl).

## 5. O painel

```js mongosh
db.pedidos.aggregate([
  { $group: { _id: null, pedidos: { $sum: 1 }, totalCentavos: { $sum: "$totalCentavos" } } }
])
```

O resultado:

```text resposta
[ { _id: null, pedidos: 1, totalCentavos: 6000 } ]
```

> [!nao] Guardar o preço no carrinho
>
> A caneca aumentou, e a pessoa fecha a compra com o preço da semana passada. No carrinho, o produto é uma referência. No pedido, uma foto.

> [!atencao] Quer ver isso virar um sistema?
>
> O [projeto integrador](/conceitos/loja-com-mongodb) desta trilha constrói uma loja inteira, com testes e medição.
