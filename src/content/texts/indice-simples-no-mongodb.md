> [!definicao]
>
> O **índice simples** guarda em ordem os valores de **um** campo. É o ponto de partida, e muitas vezes já resolve.

> [!analogia] Agenda em ordem alfabética
>
> Você acha "Marcos" abrindo mais ou menos no meio. Acha **todos os da letra M** de uma vez, porque estão juntos. E lê de A a Z, ou **de trás para frente**, com a mesma agenda.

```animacao
agenda-alfabetica-mongodb
```

## Criar e usar

```js mongosh
db.produtos.insertMany([
  { nome: "Caneca", preco: 30, medidas: { peso: 300 } },
  { nome: "Boné", preco: 50, medidas: { peso: 90 } },
  { nome: "Mochila", preco: 180, medidas: { peso: 700 } },
  { nome: "Chaveiro", preco: 12, medidas: { peso: 20 } }
]).acknowledged
db.produtos.createIndex({ preco: 1 })
```

Um índice, três usos:

```js mongosh
const etapas = c => {
  const nomes = []; let p = c.explain().queryPlanner.winningPlan
  while (p) { nomes.push(p.stage); p = p.inputStage }
  return nomes.join(" < ")
}
etapas(db.produtos.find({ preco: 50 }))
etapas(db.produtos.find({ preco: { $gte: 20, $lt: 100 } }))
etapas(db.produtos.find().sort({ preco: -1 }))
```

O resultado:

```text resposta
FETCH < IXSCAN
FETCH < IXSCAN
FETCH < IXSCAN
```

Leia da direita para a esquerda: `IXSCAN` percorreu o índice, e `FETCH` buscou a ficha. Repare no último: não existe uma etapa `SORT`. A lista **já está em ordem**.

## 1 ou -1

`1` é crescente, e `-1`, decrescente. Com um campo só, o banco lê a lista nos dois sentidos, então dá na mesma. A direção importa no [índice composto](/conceitos/indice-composto-no-mongodb).

## Campo de dentro

```js mongosh
db.produtos.createIndex({ "medidas.peso": 1 })
etapas(db.produtos.find({ "medidas.peso": { $lt: 100 } }))
```

O resultado:

```text resposta
medidas.peso_1
FETCH < IXSCAN
```

## Nome e remoção

```js mongosh
db.produtos.createIndex({ nome: 1 }, { name: "por_nome" })
db.produtos.dropIndex("por_nome").ok
db.produtos.getIndexes().map(i => i.name)
```

O resultado:

```text resposta
por_nome
1
[ '_id_', 'preco_1', 'medidas.peso_1' ]
```

O nome automático junta o campo e a direção, como `preco_1`. Um nome seu ajuda quando a lista de campos é longa. O nome **não muda** depois: para trocar, apague e crie de novo.

## Criar de novo não estraga

Chamar `createIndex` com o mesmo campo e as mesmas opções não faz nada. Por isso, é comum deixar os índices em uma rotina que roda a cada publicação.

> [!nao] Mesmo campo, outra opção
>
> Criar `{ email: 1 }` e depois `{ email: 1 }` com `unique: true` dá erro de conflito. Apague o primeiro antes.

> [!atencao] Só um por tela, em geral
>
> A consulta quase sempre usa **um** índice. Três índices simples não se somam em uma busca com três filtros. Aí o caminho é o índice composto.
