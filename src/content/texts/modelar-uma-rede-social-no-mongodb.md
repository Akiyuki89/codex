> [!definicao]
>
> Uma rede social tem duas perguntas difíceis: **quem segue quem** e **o que aparece no meu feed**. A segunda decide o desenho.

> [!analogia] Jornal entregue em casa
>
> Você pode ir a 200 bancas todo dia ver o que saiu. Ou o entregador deixa os jornais na **sua caixa de correio**. O segundo é ótimo para você. E um pesadelo para o jornal que tem 10 milhões de assinantes.

```animacao
jornal-em-casa-mongodb
```

## Seguir

Nada de lista de seguidores na ficha da pessoa: um famoso tem milhões. Cada ligação é uma ficha:

```js mongosh
db.seguindo.insertMany([
  { _id: { quem: 1, segue: 2 } }, { _id: { quem: 1, segue: 3 } }, { _id: { quem: 4, segue: 2 } }
]).acknowledged
db.seguindo.createIndex({ "_id.quem": 1 })
db.seguindo.createIndex({ "_id.segue": 1 })
db.seguindo.find({ "_id.quem": 1 }).toArray().map(s => s._id.segue)
db.seguindo.find({ "_id.segue": 2 }).toArray().map(s => s._id.quem)
```

O resultado:

```text resposta
[ 2, 3 ]
[ 1, 4 ]
```

O `_id` com o par impede seguir duas vezes. Os números de seguidores ficam [calculados](/conceitos/padrao-valor-calculado) na ficha da pessoa.

## Feed montado na leitura

```js mongosh
db.posts.insertMany([
  { _id: 10, autor: { _id: 2, nome: "Beto" }, texto: "oi", em: new Date("2026-08-01") },
  { _id: 11, autor: { _id: 3, nome: "Caio" }, texto: "bom dia", em: new Date("2026-08-02") },
  { _id: 12, autor: { _id: 9, nome: "Zé" }, texto: "não sigo", em: new Date("2026-08-03") }
]).acknowledged
db.posts.createIndex({ "autor._id": 1, em: -1 })
const sigo = db.seguindo.find({ "_id.quem": 1 }).toArray().map(s => s._id.segue)
db.posts.find({ "autor._id": { $in: sigo } }, { "autor.nome": 1, texto: 1 }).sort({ em: -1 }).limit(20)
```

O resultado:

```text resposta
[
  { _id: 11, autor: { nome: 'Caio' }, texto: 'bom dia' },
  { _id: 10, autor: { nome: 'Beto' }, texto: 'oi' }
]
```

Funciona bem quando se segue até algumas centenas de pessoas.

## Feed montado na escrita

Quando alguém publica, o post vai para a caixa de **cada seguidor**:

```js mongosh
const publicar = post => {
  db.posts.insertOne(post)
  const donos = db.seguindo.find({ "_id.segue": post.autor._id }).toArray().map(s => s._id.quem)
  if (donos.length) db.feed.insertMany(donos.map(dono => ({ dono, post: post._id, em: post.em })))
  return donos.length
}
publicar({ _id: 13, autor: { _id: 2, nome: "Beto" }, texto: "novidade", em: new Date("2026-08-04") })
db.feed.find({}, { _id: 0, em: 0 })
```

O resultado:

```text resposta
2
[ { dono: 1, post: 13 }, { dono: 4, post: 13 } ]
```

Abrir o feed vira uma busca por `dono`. Publicar fica caro.

| | Na leitura | Na escrita |
| --- | --- | --- |
| Publicar | 1 gravação | Uma por seguidor |
| Abrir o feed | Junta todos que sigo | Uma busca |
| Pessoa com 10 milhões de seguidores | Sem problema | 10 milhões de gravações |

## Os dois juntos

```ramos
Quem publicou?
Pessoa comum -> Entrega na caixa de cada seguidor
Famoso, acima de uns 10 mil -> Não entrega; o feed busca na hora
```

O feed de cada um soma a caixa com os posts dos poucos famosos que a pessoa segue. É o [padrão exceção](/conceitos/padrao-excecao).

## Curtir

```js mongosh
const curtir = (quem, post) => {
  const r = db.curtidas.updateOne({ _id: { quem, post } }, { $setOnInsert: { em: new Date() } }, { upsert: true })
  if (r.upsertedCount === 1) db.posts.updateOne({ _id: post }, { $inc: { curtidas: 1 } })
  return r.upsertedCount
}
curtir(1, 10)
curtir(1, 10)
db.posts.findOne({ _id: 10 }).curtidas
```

O resultado:

```text resposta
1
0
1
```

Dois cliques, uma curtida.

> [!nao] Página do feed com `skip`
>
> O feed muda a cada segundo, e os posts se repetem ao rolar. Use [paginação por cursor](/conceitos/paginacao-por-cursor-no-mongodb).

> [!atencao] A caixa não precisa ser eterna
>
> Ninguém rola até 2023. Um [índice TTL](/conceitos/indice-ttl) de 30 dias em `feed` mantém a coleção pequena. O que é mais antigo é montado na leitura.
