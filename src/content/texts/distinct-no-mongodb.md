> [!definicao]
>
> **`distinct`** devolve os valores **diferentes** que um campo tem na coleção.

> [!analogia] Caixa de lápis
>
> Derramou uma caixa com 200 lápis. "Que cores existem aqui?" Você não lista 200 lápis. Diz: azul, verde e vermelho. **Uma vez cada**.

```animacao
caixa-de-lapis-mongodb
```

## Os valores

```js mongosh
db.roupas.insertMany([
  { nome: "Camisa", cor: "azul", tamanhos: ["P", "M"] },
  { nome: "Calça", cor: "preto", tamanhos: ["M", "G"] },
  { nome: "Boné", cor: "azul", tamanhos: ["U"] },
  { nome: "Saia", cor: "verde", tamanhos: ["P", "M"], esgotada: true }
]).acknowledged
db.roupas.distinct("cor")
db.roupas.distinct("cor", { esgotada: { $ne: true } })
db.roupas.distinct("tamanhos")
```

O resultado:

```text resposta
[ 'azul', 'preto', 'verde' ]
[ 'azul', 'preto' ]
[ 'G', 'M', 'P', 'U' ]
```

- O segundo aceitou um **filtro**: cores do que ainda há para vender.
- No terceiro, `tamanhos` é uma lista, e ele olhou dentro.

## Quantos de cada?

O `distinct` não conta. Para isso:

```js mongosh
db.roupas.aggregate([{ $sortByCount: "$cor" }])
```

O resultado:

```text resposta
[
  { _id: 'azul', count: 2 },
  { _id: 'verde', count: 1 },
  { _id: 'preto', count: 1 }
]
```

## Onde usar

- Montar a lista de cores do filtro da loja.
- Achar valores escritos de jeitos diferentes: `["SP", "sp", "São Paulo"]`.
- Conferir quais estados um pedido já teve.

## Limites

```ramos
Quantos valores diferentes o campo pode ter?
Dezenas, como cor e estado -> distinct serve bem
Milhares, mas quero contar -> $group ou $sortByCount
Quase um por ficha, como e-mail -> distinct não combina
```

A resposta inteira precisa caber em 16 MB, e vem toda de uma vez. Em campo com milhões de valores, dá erro.

> [!nao] `distinct("email").length` para contar clientes
>
> Você carrega todos os e-mails para contar. Use `$group` e depois `$count`: a conta fica no banco.

> [!atencao] Com índice, voa
>
> Um índice no campo permite pular de um valor para o próximo sem ler tudo. A etapa se chama `DISTINCT_SCAN` no [explain](/conceitos/explain-no-mongodb).
