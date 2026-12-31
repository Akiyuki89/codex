> [!definicao]
>
> Na relação **um para muitos**, uma coisa se liga a várias: uma pessoa e os seus endereços, um post e os seus comentários. O **quantos** muda o desenho.

> [!analogia] Filhos, alunos e torcedores
>
> A mãe leva os dois filhos **pela mão**. A professora tem uma **lista** com 40 nomes. O time não tem lista de torcedores: é cada torcedor que usa a **camisa do time**.

```animacao
filhos-alunos-e-torcedores-mongodb
```

## Poucos: dentro

Até algumas dezenas, com um teto conhecido.

```js exemplo
{ _id: 7, nome: "Bia", enderecos: [
  { tipo: "casa", cidade: "Santos" },
  { tipo: "trabalho", cidade: "São Paulo" }
] }
```

## Muitos: cada filho aponta para o dono

Centenas ou milhares. O comentário guarda o `_id` do post:

```js mongosh
db.posts.insertOne({ _id: 1, titulo: "Olá", totalComentarios: 3 }).acknowledged
db.comentarios.insertMany([
  { _id: 1, postId: 1, texto: "Gostei", em: new Date("2026-05-01") },
  { _id: 2, postId: 1, texto: "Eu também", em: new Date("2026-05-02") },
  { _id: 3, postId: 1, texto: "Discordo", em: new Date("2026-05-03") }
]).acknowledged
db.comentarios.createIndex({ postId: 1, em: -1 })
db.comentarios.find({ postId: 1 }, { texto: 1 }).sort({ em: -1 }).limit(2)
```

O resultado:

```text resposta
[ { _id: 3, texto: 'Discordo' }, { _id: 2, texto: 'Eu também' } ]
```

O índice em `postId` é **obrigatório** aqui. Sem ele, cada post aberto lê todos os comentários do site.

## Milhões: igual, e com mais cuidado

Um servidor gera milhões de linhas de registro. A linha aponta para o servidor. Aqui também entra a pergunta "por quanto tempo guardar?", com [séries temporais](/conceitos/series-temporais-no-mongodb) ou o [padrão balde](/conceitos/padrao-balde).

## Qual é o seu caso?

| Quantos | Desenho | Exemplo |
| --- | --- | --- |
| Até umas 50 | Lista de fichas dentro do dono | Endereços, itens do pedido |
| Centenas, já conhecidas | Lista de `_id` no dono | Músicas de uma playlist |
| Milhares ou mais | O filho guarda o `_id` do dono | Comentários, pedidos de um cliente |
| Milhões, no tempo | Séries temporais ou balde | Medições, acessos |

## Lista de `_id` no dono

```js mongosh
db.playlists.insertOne({ _id: "treino", musicas: [3, 1, 2] }).acknowledged
db.musicas.insertMany([{ _id: 1, nome: "A" }, { _id: 2, nome: "B" }, { _id: 3, nome: "C" }]).acknowledged
db.musicas.find({ _id: { $in: db.playlists.findOne({ _id: "treino" }).musicas } })
```

O resultado:

```text resposta
[ { _id: 1, nome: 'A' }, { _id: 2, nome: 'B' }, { _id: 3, nome: 'C' } ]
```

Serve quando a **ordem** importa. Só que o `$in` devolve na ordem do banco: A, B, C, e não C, A, B. Reordene no programa.

> [!nao] Olhar só a média
>
> "Um post tem 8 comentários, em média." E o que viralizou tem 90 mil. Desenhe para o **maior caso**, ou trate o raro à parte com o [padrão exceção](/conceitos/padrao-excecao).

> [!atencao] Os três últimos dentro, o resto fora
>
> A tela mostra os 3 últimos comentários. Guarde esses 3 no post e todos na outra coleção. É o [subconjunto](/conceitos/padrao-subconjunto), o melhor dos dois mundos.
