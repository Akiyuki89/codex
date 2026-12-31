> [!definicao]
>
> Uma ficha pode **não ter** o campo, ter o campo com **`null`** ou ter um texto sem nada, **`""`**. Para o banco, são três situações diferentes.

> [!analogia] Formulário de papel
>
> Pergunta: "Tem alergia?". A Ana **pulou** a pergunta. O Beto riscou "não tenho". A Carla deixou um espaço rabiscado que não diz nada. Três folhas sem alergia escrita, e só uma responde de verdade.

```animacao
formulario-de-papel-mongodb
```

## As três fichas

```js mongosh
db.pacientes.insertMany([
  { _id: "Ana" },
  { _id: "Beto", alergia: null },
  { _id: "Carla", alergia: "" },
  { _id: "Duda", alergia: "dipirona" }
]).acknowledged
```

Veja quem cada busca encontra:

```js mongosh
const quem = f => db.pacientes.find(f).toArray().map(p => p._id).join(", ")
quem({ alergia: null })
quem({ alergia: { $exists: false } })
quem({ alergia: { $type: "null" } })
quem({ alergia: "" })
quem({ alergia: { $ne: null } })
```

O resultado:

```text resposta
Ana, Beto
Ana
Beto
Carla
Carla, Duda
```

| Busca | O que ela pergunta |
| --- | --- |
| `null` | Nulo **ou** ausente |
| `$exists: false` | Só ausente |
| `$type: "null"` | Só nulo |
| `""` | Só o texto sem letras |
| `$ne: null` | Tem algum valor, inclusive `""` |

## Qual usar no seu sistema

Combine uma regra e siga:

- **Não sei** → não coloque o campo.
- **Sei que não há** → `null`.
- **Texto sem letras** → não guarde; troque antes por ausente.

Ficha sem o campo ocupa menos e deixa a leitura mais limpa.

## O `undefined` do JavaScript

```js grava.mjs
import { MongoClient } from "mongodb";

const cliente = new MongoClient(process.env.MONGODB_URI, { ignoreUndefined: true });
const fichas = cliente.db().collection("fichas");

await fichas.insertOne({ _id: 1, nome: "Bia", apelido: undefined });
console.log(await fichas.findOne({ _id: 1 }));
await cliente.close();
```

```bash
node grava.mjs
```

```text saída
{ _id: 1, nome: 'Bia' }
```

Sem `ignoreUndefined`, o driver guarda `apelido: null`. Com a opção, o campo nem vai.

> [!nao] Filtro com `undefined`
>
> `find({ dono: undefined })` pode virar "dono nulo" ou, com `ignoreUndefined`, virar `find({})` e trazer **todas** as fichas. Confira se o valor existe antes de montar o filtro.

> [!atencao] Índice único também enxerga a ausência
>
> Dois clientes sem e-mail contam como dois `null` repetidos, e o segundo cadastro é recusado. A saída é um [índice parcial](/conceitos/indice-parcial-e-esparso).
