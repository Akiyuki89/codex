> [!definicao]
>
> **`$[]`** muda **todos** os itens de uma lista. **`$[apelido]`** muda só os que combinam com a regra escrita em **`arrayFilters`**.

> [!analogia] Recado na sala
>
> "Todo mundo, sentem-se" vale para todos: `$[]`. "**Quem está sem casaco**, pegue um" vale para alguns: é o `arrayFilters`. Você descreve quem é, e não chama um por um.

```animacao
recado-na-sala-mongodb
```

## Todos os itens

```js mongosh
db.pedidos.insertOne({ _id: 1, itens: [
  { produto: "Caneca", preco: 30, qtd: 2 },
  { produto: "Boné", preco: 50, qtd: 1 },
  { produto: "Mochila", preco: 180, qtd: 1 }
] }).acknowledged
db.pedidos.updateOne({ _id: 1 }, { $set: { "itens.$[].separado": false } }).modifiedCount
```

## Só alguns

Dez reais de desconto em quem custa 50 ou mais:

```js mongosh
db.pedidos.updateOne(
  { _id: 1 },
  { $inc: { "itens.$[caro].preco": -10 } },
  { arrayFilters: [{ "caro.preco": { $gte: 50 } }] }
).modifiedCount
db.pedidos.findOne().itens
```

O resultado:

```text resposta
  { produto: 'Caneca', preco: 30, qtd: 2, separado: false },
  { produto: 'Boné', preco: 40, qtd: 1, separado: false },
  { produto: 'Mochila', preco: 170, qtd: 1, separado: false }
```

- `caro` é um **apelido** que você inventa. Vale "o item da vez".
- A regra diz quem é `caro`: preço de 50 para cima.
- A Caneca não passou na regra e ficou igual.

O apelido começa com letra minúscula e só tem letras e números.

## Vários apelidos

```js mongosh
db.pedidos.updateOne(
  { _id: 1 },
  { $set: { "itens.$[a].faixa": "barato", "itens.$[b].faixa": "caro" } },
  { arrayFilters: [{ "a.preco": { $lt: 100 } }, { "b.preco": { $gte: 100 } }] }
).modifiedCount
db.pedidos.findOne().itens.map(i => `${i.produto}: ${i.faixa}`)
```

O resultado:

```text resposta
[ 'Caneca: barato', 'Boné: barato', 'Mochila: caro' ]
```

## Lista dentro de lista

```js mongosh
db.cursos.insertOne({ _id: 1, modulos: [
  { nome: "A", aulas: [{ n: 1, vista: false }, { n: 2, vista: false }] },
  { nome: "B", aulas: [{ n: 1, vista: false }] }
] }).acknowledged
db.cursos.updateOne(
  { _id: 1 },
  { $set: { "modulos.$[m].aulas.$[a].vista": true } },
  { arrayFilters: [{ "m.nome": "A" }, { "a.n": 2 }] }
).modifiedCount
db.cursos.findOne().modulos[0].aulas
```

O resultado:

```text resposta
[ { n: 1, vista: false }, { n: 2, vista: true } ]
```

É aqui que ele faz falta: o [`$` posicional](/conceitos/operador-posicional-no-mongodb) não atravessa duas listas.

> [!nao] A regra não escolhe a ficha
>
> O filtro do comando escolhe **fichas**. O `arrayFilters` escolhe **itens** dentro delas. Se nenhum item passa na regra, a ficha combina e nada muda, sem aviso.

> [!atencao] Todo apelido precisa ser usado
>
> Se você declara uma regra e não usa o apelido na mudança, o banco recusa o comando. É uma boa proteção contra erro de digitação.
