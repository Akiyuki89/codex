> [!definicao]
>
> **Collation** é o conjunto de regras de um idioma para **comparar e ordenar** textos.

> [!analogia] Bibliotecária e robô
>
> O robô ordena pelo código da letra: todas as maiúsculas primeiro, os acentos no fim. A bibliotecária sabe português: põe **Água** ao lado de "agulha" e acha o José mesmo quando você escreve "jose".

```animacao
bibliotecaria-e-robo-mongodb
```

## A ordem

```js mongosh
db.p.insertMany(["banana", "Água", "abacate", "Zebra", "José", "jose"].map(n => ({ n }))).acknowledged
const lista = c => c.toArray().map(x => x.n).join(", ")
lista(db.p.find().sort({ n: 1 }))
lista(db.p.find().sort({ n: 1 }).collation({ locale: "pt" }))
```

O resultado:

```text resposta
José, Zebra, abacate, banana, jose, Água
abacate, Água, banana, jose, José, Zebra
```

A primeira linha é a do robô. A segunda é a que uma pessoa espera.

## A igualdade

```js mongosh
lista(db.p.find({ n: "jose" }))
lista(db.p.find({ n: "jose" }).collation({ locale: "pt", strength: 1 }))
lista(db.p.find({ n: "JOSÉ" }).collation({ locale: "pt", strength: 2 }))
```

O resultado:

```text resposta
jose
José, jose
José
```

| Força (`strength`) | Trata como iguais |
| --- | --- |
| 1 | `jose`, `Jose`, `José` |
| 2 | `José`, `JOSÉ`, mas não `jose` |
| 3 (padrão) | Só o que é idêntico |

## Para a coleção inteira

Quem esquece de pedir a collation volta ao robô. Defina na criação:

```js mongosh
db.createCollection("clientes", { collation: { locale: "pt", strength: 1 } }).ok
db.clientes.insertOne({ nome: "Conceição" }).acknowledged
db.clientes.countDocuments({ nome: "conceicao" })
```

O resultado:

```text resposta
1
true
1
```

Agora toda busca, ordem e índice dessa coleção já nasce com a regra. **Não dá para mudar** depois de criada.

## Com índice

O índice precisa ter **a mesma** collation da consulta. Senão, o banco lê a coleção inteira. Detalhes em [índice com collation](/conceitos/indice-com-collation).

> [!nao] Collation e regex juntos
>
> Expressões regulares **ignoram** a collation. `/^jose/` continua sem achar `José`. A regra vale para igualdade, faixas e ordem.

> [!atencao] Números dentro de textos
>
> `numericOrdering: true` faz "item 2" vir antes de "item 10". Sem ele, o 10 vem primeiro, porque `1` vem antes de `2`.
