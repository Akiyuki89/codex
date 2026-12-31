> [!definicao]
>
> Para buscar por um campo que está **dentro** de outra ficha, escreva o caminho com pontos: `"endereco.cidade"`.

> [!analogia] Endereço de carta
>
> País, cidade, rua, número. Cada pedaço estreita o lugar. O carteiro não precisa de **todos** os dados da casa para achar a rua.

```animacao
carteiro-e-caminho-mongodb
```

## O ponto

```js mongosh
db.lojas.insertMany([
  { nome: "Centro", endereco: { cidade: "Santos", geo: { zona: "sul" } } },
  { nome: "Praia", endereco: { cidade: "Santos", bairro: "Gonzaga", geo: { zona: "leste" } } },
  { nome: "Matriz", endereco: { cidade: "Recife", geo: { zona: "norte" } } }
]).acknowledged
const nomes = f => db.lojas.find(f).toArray().map(l => l.nome).join(", ") || "ninguém"
nomes({ "endereco.cidade": "Santos" })
nomes({ "endereco.geo.zona": { $in: ["sul", "norte"] } })
```

O resultado:

```text resposta
Centro, Praia
Centro, Matriz
```

Todos os operadores funcionam igual. Só o nome do campo ficou mais comprido.

## Comparar a ficha inteira

```js mongosh
nomes({ endereco: { cidade: "Recife", geo: { zona: "norte" } } })
nomes({ endereco: { geo: { zona: "norte" }, cidade: "Recife" } })
nomes({ endereco: { cidade: "Recife" } })
```

O resultado:

```text resposta
Matriz
ninguém
ninguém
```

Só o primeiro achou. O segundo tem os mesmos campos em **outra ordem**. O terceiro tem um campo a menos. Assim, a comparação é "idêntico, letra por letra". Quase sempre você quer o ponto.

## Atravessando listas

```js mongosh
db.pedidos.insertOne({ _id: 1, itens: [{ produto: "Caneca", qtd: 2 }, { produto: "Boné", qtd: 1 }] }).acknowledged
db.pedidos.countDocuments({ "itens.produto": "Boné" })
```

O resultado:

```text resposta
1
```

`itens` é uma lista. O ponto entra em **cada** item e procura `produto`. Para duas condições no mesmo item, veja [`$elemMatch`](/conceitos/elemmatch).

## Com índice

```js exemplo
db.lojas.createIndex({ "endereco.cidade": 1 })
```

O índice é do **campo de dentro**. Um índice em `endereco` inteiro só ajuda a comparação idêntica.

## No código, sem aspas não funciona

| Escrita | O que acontece |
| --- | --- |
| `{ "endereco.cidade": "Santos" }` | Certo |
| `{ endereco.cidade: "Santos" }` | Erro de digitação do JavaScript |
| `{ endereco: { cidade: "Santos" } }` | Funciona, mas pergunta outra coisa |

> [!nao] Montar o caminho com o que a pessoa digitou
>
> `{ ["dados." + campo]: valor }` deixa alguém de fora escolher **qualquer** campo, até o da senha. Tenha uma lista dos campos permitidos.

> [!atencao] Campo ausente no meio do caminho
>
> Se uma loja não tem `endereco`, a busca não dá erro. Ela só não combina.
