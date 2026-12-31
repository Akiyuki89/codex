> [!definicao]
>
> O **índice curinga** (*wildcard*) cobre **todos os campos** de uma parte da ficha, inclusive os que ainda não existem.

> [!analogia] Chave mestra do hotel
>
> Ela abre todas as portas do **terceiro andar**, até a de um quarto construído amanhã. É prática para a camareira. Mas cada hóspede prefere a sua chave, feita para aquela porta.

```animacao
chave-mestra-do-hotel-mongodb
```

## Campos que mudam de produto para produto

```js mongosh
db.produtos.insertMany([
  { _id: 1, tipo: "tv", detalhes: { polegadas: 50, voltagem: "bivolt" } },
  { _id: 2, tipo: "tenis", detalhes: { numero: 40, cor: "preto" } },
  { _id: 3, tipo: "vinho", detalhes: { safra: 2019, uva: "malbec" } }
]).acknowledged
db.produtos.createIndex({ "detalhes.$**": 1 })
const qual = f => {
  const p = db.produtos.find(f).explain().queryPlanner.winningPlan
  return p.inputStage?.keyPattern ?? p.stage
}
qual({ "detalhes.cor": "preto" })
qual({ "detalhes.safra": { $lt: 2020 } })
qual({ tipo: "tv" })
```

O resultado:

```text resposta
{ '$_path': 1, 'detalhes.cor': 1 }
{ '$_path': 1, 'detalhes.safra': 1 }
COLLSCAN
```

Um índice só atendeu cor **e** safra. `tipo` está fora de `detalhes`, então a coleção foi lida inteira.

Quando surgir um produto com `detalhes.garantia`, ele já nasce indexado.

## Escolher o que entra

| Escrita | Cobre |
| --- | --- |
| `{ "$**": 1 }` | A ficha inteira |
| `{ "detalhes.$**": 1 }` | Tudo dentro de `detalhes` |
| `{ "$**": 1 }` com `wildcardProjection: { detalhes: 1, marca: 1 }` | Só esses |

## Junto com um campo fixo

Desde a versão 7.0, dá para misturar com campos comuns:

```js mongosh
db.produtos.createIndex({ tipo: 1, "detalhes.$**": 1 })
db.produtos.find({ tipo: "tenis", "detalhes.numero": 40 }, { _id: 1 })
```

O resultado:

```text resposta
[ { _id: 2 } ]
```

## Os limites

- Em `{ "detalhes.cor": "preto", "detalhes.numero": 40 }`, só **um** dos dois usa o índice. O outro é conferido na ficha.
- Não ordena por um campo e filtra por outro.
- Não pode ser único nem TTL.
- Não acha `{ $exists: false }`.

## Curinga ou comum?

```ramos
Você sabe quais campos serão filtrados?
Sim, são três ou quatro -> Índices compostos comuns
Não, quem cadastra inventa os campos -> Curinga
São pares de nome e valor -> Padrão atributo
```

> [!nao] `{ "$**": 1 }` na ficha inteira, "para garantir"
>
> Cada campo de cada ficha vira uma entrada. Em fichas grandes, o índice passa do tamanho dos dados e a escrita despenca.

> [!atencao] Use para descobrir
>
> Em um sistema novo, um curinga em `detalhes` segura as pontas. Depois de um mês, veja quais filtros aparecem de verdade e troque pelos compostos certos.
