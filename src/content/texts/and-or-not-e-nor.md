> [!definicao]
>
> Os **operadores lógicos** juntam condições: todas (`$and`), pelo menos uma (`$or`), o contrário (`$not`) ou nenhuma (`$nor`).

> [!analogia] Porteiro com regras
>
> "Entra quem tem convite **ou** está na lista." "Entra quem tem convite **e** documento." Uma palavrinha muda quem passa pela porta.

```animacao
porteiro-com-regras-mongodb
```

## E, ou

```js mongosh
db.gente.insertMany([
  { nome: "Ana", convite: true, idade: 30 },
  { nome: "Beto", convite: false, idade: 65 },
  { nome: "Caio", convite: false, idade: 20 },
  { nome: "Duda", convite: true, idade: 16 }
]).acknowledged
const quem = f => db.gente.find(f).toArray().map(g => g.nome).join(", ")
quem({ convite: true, idade: { $gte: 18 } })
quem({ $or: [{ convite: true }, { idade: { $gte: 60 } }] })
```

O resultado:

```text resposta
Ana
Ana, Beto, Duda
```

- O primeiro usou a vírgula: tem convite **e** é adulto.
- O segundo usou `$or`: tem convite **ou** tem 60 anos ou mais.

## Os dois juntos

"Adulto, e (com convite ou com mais de 60)":

```js mongosh
quem({
  idade: { $gte: 18 },
  $or: [{ convite: true }, { idade: { $gte: 60 } }]
})
```

O resultado:

```text resposta
Ana, Beto
```

O que está **fora** do `$or` vale sempre. O que está dentro é uma escolha.

## Quando o `$and` é obrigatório

Uma ficha não pode ter dois campos com o mesmo nome. Dois `$or` lado a lado: o segundo apaga o primeiro, **sem erro**.

```js mongosh
quem({
  $or: [{ nome: "Ana" }, { nome: "Beto" }],
  $or: [{ idade: { $lt: 40 } }]
})
quem({ $and: [
  { $or: [{ nome: "Ana" }, { nome: "Beto" }] },
  { $or: [{ idade: { $lt: 40 } }] }
] })
```

O resultado:

```text resposta
Ana, Caio, Duda
Ana
```

O primeiro trouxe gente que não é Ana nem Beto. O `$and`, com uma lista, guarda as duas condições.

## Negar

```js mongosh
quem({ idade: { $not: { $gte: 18 } } })
quem({ $nor: [{ convite: true }, { idade: { $gte: 60 } }] })
```

O resultado:

```text resposta
Duda
Caio
```

`$nor` se lê "nem isto, nem aquilo". Assim como o `$ne`, os dois também trazem quem [não tem o campo](/conceitos/null-e-campo-ausente-no-mongodb).

> [!nao] `$or` no mesmo campo com igualdade
>
> `{ $or: [{ cor: "azul" }, { cor: "verde" }] }` funciona, mas o `$in` diz o mesmo em uma linha e usa melhor o índice: `{ cor: { $in: ["azul", "verde"] } }`.

> [!atencao] Cada lado do `$or` precisa do seu índice
>
> Se um dos lados não tem índice, o banco lê a coleção inteira, mesmo que os outros tenham.
