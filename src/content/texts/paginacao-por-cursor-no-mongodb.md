> [!definicao]
>
> Na **paginação por cursor**, você guarda onde parou e pede "as próximas **depois desta**". O banco vai direto ao ponto, pelo índice.

> [!analogia] Marcador de página
>
> Você fecha o livro com um marcador. Amanhã abre **ali**, sem folhear nada. Não importa se é a página 10 ou a 900.

```animacao
marcador-no-caderno-mongodb
```

## A versão com um campo

```js mongosh
db.posts.insertMany(Array.from({ length: 20000 }, (_, i) => ({ _id: i + 1 }))).acknowledged
const depoisDe = ultimo => db.posts.find(ultimo ? { _id: { $lt: ultimo } } : {}).sort({ _id: -1 }).limit(5)
depoisDe().toArray().map(p => p._id)
depoisDe(19996).toArray().map(p => p._id)
depoisDe(6).toArray().map(p => p._id)
depoisDe(6).explain("executionStats").executionStats.totalKeysExamined
```

O resultado:

```text resposta
[ 20000, 19999, 19998, 19997, 19996 ]
[ 19995, 19994, 19993, 19992, 19991 ]
[ 5, 4, 3, 2, 1 ]
5
```

A última página leu **5** fichas. Com [`skip`](/conceitos/paginacao-com-skip), seriam 20 mil.

## Quando há empate

Ordenando por preço, muitos produtos custam o mesmo. "Menor que 50" pularia os outros de 50. Use o `_id` para desempatar:

```js mongosh
db.produtos.insertMany([[1, 50], [2, 30], [3, 50], [4, 50], [5, 80], [6, 30]].map(([_id, preco]) => ({ _id, preco }))).acknowledged
db.produtos.createIndex({ preco: -1, _id: -1 })
const proxima = u => db.produtos.find(u ? { $or: [
  { preco: { $lt: u.preco } },
  { preco: u.preco, _id: { $lt: u._id } }
] } : {}).sort({ preco: -1, _id: -1 }).limit(2)
const p1 = proxima().toArray()
const p2 = proxima(p1.at(-1)).toArray()
const p3 = proxima(p2.at(-1)).toArray()
p1
p2
p3
```

O resultado:

```text resposta
preco_-1__id_-1
[ { _id: 5, preco: 80 }, { _id: 4, preco: 50 } ]
[ { _id: 3, preco: 50 }, { _id: 1, preco: 50 } ]
[ { _id: 6, preco: 30 }, { _id: 2, preco: 30 } ]
```

O `$or` se lê: "mais barato que o último, **ou** com o mesmo preço e `_id` menor". Nenhum repetido, nenhum perdido.

## O marcador que vai para a tela

Junte os dois valores em um texto e devolva com a página:

```js marcador.mjs
const guardar = (item) => Buffer.from(JSON.stringify([item.preco, item._id])).toString("base64url");
const abrir = (texto) => {
  const [preco, _id] = JSON.parse(Buffer.from(texto, "base64url").toString());
  if (typeof preco !== "number" || typeof _id !== "number") throw new Error("marcador inválido");
  return { preco, _id };
};

const marcador = guardar({ _id: 4, preco: 50 });
console.log(marcador, abrir(marcador));
```

```bash
node marcador.mjs
```

```text saída
WzUwLDRd { preco: 50, _id: 4 }
```

A tela não precisa entender o texto. Só devolve no próximo pedido. E o servidor **confere** antes de usar.

## O que se perde

Não dá para pular para a página 37. Dá para ir para a próxima e para a anterior (invertendo a ordem e a comparação). Para feeds, listas e APIs, é o que se usa.

> [!nao] Sem o índice certo
>
> O índice precisa ter os mesmos campos e a mesma ordem do `sort`. Sem ele, o banco ordena tudo a cada página, e a vantagem some.

> [!atencao] Marcador não é segredo
>
> Base64 não esconde nada: qualquer um lê. Não coloque nele dados de outras pessoas, e confira a permissão em cada pedido.
