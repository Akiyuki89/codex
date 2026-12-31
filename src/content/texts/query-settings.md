> [!definicao]
>
> As **query settings** são regras guardadas **no banco** para um formato de consulta: qual índice considerar, ou se ela deve ser **recusada**. Existem desde o MongoDB 8.0.

> [!analogia] Placa de desvio
>
> Um motorista insiste na rua que alaga. Você não tem o telefone dele. Então, põe uma **placa na esquina**: "siga pela avenida". Todos que passam obedecem, sem saber quem a colocou.

```animacao
placa-de-desvio-mongodb
```

## Quando ajuda

- O banco escolheu o índice errado, e a próxima publicação é só amanhã.
- Um relatório está derrubando o sistema, e ninguém acha quem o roda.

## Recusar uma consulta

```js mongosh
db.pedidos.insertMany([{ cliente: 1, total: 50 }, { cliente: 2, total: 90 }]).acknowledged;
const forma = { find: "pedidos", filter: { total: { $gt: 1 } }, $db: db.getName() };
db.adminCommand({ setQuerySettings: forma, settings: { reject: true, comment: "derruba o banco às 9h" } }).ok
```

```js mongosh
db.pedidos.find({ total: { $gt: 60 } })
```

O resultado:

```text resposta
MongoServerError[QueryRejectedBySettings]: Query rejected by admin query settings
```

```js mongosh
db.pedidos.find({ cliente: 1 }, { _id: 0 })
```

O resultado:

```text resposta
[ { cliente: 1, total: 50 } ]
```

A regra foi criada com o valor `1` e recusou a busca com `60`: o que conta é o **formato**. A outra busca continua funcionando.

## Tirar a regra

```js mongosh
db.adminCommand({ removeQuerySettings: forma }).ok;
db.pedidos.countDocuments({ total: { $gt: 60 } })
```

O resultado:

```text resposta
1
1
```

## Indicar o índice

```js exemplo
db.adminCommand({
  setQuerySettings: { find: "pedidos", filter: { cliente: 1, estado: "x" }, $db: "loja" },
  settings: { indexHints: { ns: { db: "loja", coll: "pedidos" }, allowedIndexes: ["cliente_1_criadoEm_-1"] } },
})
```

Dali em diante, essa consulta só considera esse índice, ou a varredura completa. E para ver todas as regras:

```js exemplo
db.getSiblingDB("admin").aggregate([{ $querySettings: {} }])
```

```ramos
Onde arrumar?
Posso publicar hoje -> No código: crie o índice certo, ou use hint()
É uma emergência -> Query settings agora, e código amanhã
A consulta é boa, e o índice não existe -> Crie o índice. Regra nenhuma resolve
```

> [!nao] A regra esquecida
>
> Ela sobrevive a reinícios e a atualizações. Daqui a um ano, alguém cria um índice melhor, e o banco **se recusa** a usá-lo. Escreva o `comment` com o motivo e a data, e revise a lista todo mês.

> [!atencao] Onde funciona
>
> Precisa de réplica, mesmo que de um nó só, ou de cluster fragmentado. No Atlas, não está disponível no plano grátis nem no Flex. Antes do 8.0, existiam os *index filters*, hoje aposentados.
