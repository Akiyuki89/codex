> [!definicao]
>
> No padrão **valor calculado**, o resultado de uma conta fica **guardado na ficha** e é atualizado quando algo muda.

> [!analogia] Placar do estádio
>
> Ninguém reconta os gols desde o começo do jogo cada vez que alguém olha. Quando sai um gol, **uma pessoa** muda o placar. As outras quarenta mil só olham.

```animacao
placar-do-estadio-mongodb
```

## A média das avaliações

```js mongosh
db.filmes.insertOne({ _id: 1, titulo: "O Mar", votos: 0, soma: 0 }).acknowledged
const avaliar = (filme, nota) => db.filmes.updateOne({ _id: filme }, [
  { $set: { votos: { $add: ["$votos", 1] }, soma: { $add: ["$soma", nota] } } },
  { $set: { media: { $round: [{ $divide: ["$soma", "$votos"] }, 1] } } }
])
avaliar(1, 5).modifiedCount
avaliar(1, 4).modifiedCount
avaliar(1, 4).modifiedCount
db.filmes.findOne()
```

O resultado:

```text resposta
{ _id: 1, titulo: 'O Mar', votos: 3, soma: 13, media: 4.3 }
```

A primeira etapa soma o voto; a segunda usa o resultado para a média. Tudo em um gesto [atômico](/conceitos/escrita-atomica-em-um-documento). A tela lê `media` e pronto.

## Guardar os ingredientes da conta

Guardamos `soma` e `votos`, e não só a média. Com a média sozinha, não dá para acrescentar o próximo voto.

| Quer mostrar | Guarde |
| --- | --- |
| Média | Soma e quantidade |
| Total | O total, com `$inc` |
| Maior e menor | `$max` e `$min` |
| Porcentagem | A parte e o todo |

## Quando compensa

```ramos
Leituras contra mudanças
50.000 leituras e 900 votos por dia -> Calcule no voto
Poucas leituras, muitas mudanças -> Calcule na leitura
A conta junta milhões de fichas -> View materializada, de tempos em tempos
```

## Recalcular do zero

Um dia, um erro no código deixa o número errado. Guarde os votos em uma coleção e tenha o conserto pronto:

```js mongosh
db.avaliacoes.insertMany([{ filme: 1, nota: 5 }, { filme: 1, nota: 4 }, { filme: 1, nota: 4 }]).acknowledged
db.avaliacoes.aggregate([
  { $group: { _id: "$filme", votos: { $sum: 1 }, soma: { $sum: "$nota" } } },
  { $merge: { into: "filmes", whenMatched: "merge", whenNotMatched: "discard" } }
])
db.filmes.findOne({}, { votos: 1, soma: 1 })
```

O resultado:

```text resposta
{ _id: 1, votos: 3, soma: 13 }
```

O [`$merge`](/conceitos/merge-e-out) grava o resultado de volta nos filmes.

> [!nao] Calcular no programa e gravar
>
> Ler a soma, somar na memória e gravar perde votos quando duas pessoas votam juntas. Deixe a conta no banco.

> [!atencao] Nem tudo precisa ser exato na hora
>
> "12.431 visualizações" pode atrasar um minuto. Junte as contagens na memória e grave de tempos em tempos. O banco agradece.
