> [!definicao]
>
> **ESR** é a ordem dos campos no índice composto: *Equality* (igualdade), *Sort* (ordenação) e *Range* (faixa).

> [!analogia] Achar um livro na biblioteca
>
> Primeiro a **estante** certa: romance. Nela, os livros estão por **data**, e você vai lendo em ordem. O "que tenha entre 200 e 300 páginas" você confere **no caminho**. Se a estante fosse por páginas, a data viraria uma bagunça.

```animacao
estante-por-data-mongodb
```

## A consulta

Pedidos **pagos**, **mais novos primeiro**, **acima de 100**:

```js mongosh
db.pedidos.insertMany(Array.from({ length: 20000 }, (_, i) => ({
  estado: ["pago", "aberto", "cancelado"][i % 3],
  criadoEm: new Date(2026, 0, 1, 0, i),
  total: (i * 37) % 1000
}))).acknowledged
db.pedidos.createIndex({ estado: 1, criadoEm: -1, total: 1 }, { name: "ESR" })
db.pedidos.createIndex({ estado: 1, total: 1, criadoEm: -1 }, { name: "ERS" })
```

- **E**: `estado: "pago"`
- **S**: `criadoEm`, decrescente
- **R**: `total` maior que 100

## Comparar

```js mongosh
const testar = nome => {
  const x = db.pedidos.find({ estado: "pago", total: { $gt: 100 } })
    .sort({ criadoEm: -1 }).limit(10).hint(nome).explain("executionStats")
  const ordenou = JSON.stringify(x.queryPlanner.winningPlan).includes('"SORT"')
  return `${nome}: ${x.executionStats.totalKeysExamined} chaves, ordenou na memória: ${ordenou ? "sim" : "não"}`
}
testar("ESR")
testar("ERS")
```

O resultado:

```text resposta
ESR: 11 chaves, ordenou na memória: não
ERS: 5997 chaves, ordenou na memória: sim
```

O ESR caminhou pela lista já em ordem e **parou nos 10 primeiros**. O outro precisou juntar todos os pagos acima de 100, ordenar e só então cortar.

## Montar o índice

**Do filtro ao índice**

```fluxo
Separe os campos com valor exato
Ache o campo da ordenação, com a direção
Deixe os de faixa por último: $gt, $lt, datas
Escreva nessa ordem: E, S, R
Confirme com o explain
```

| Consulta | Índice |
| --- | --- |
| `{ a: 1, b: 2 }` | `{ a: 1, b: 1 }` |
| `{ a: 1 }` ordenado por `d` | `{ a: 1, d: 1 }` |
| `{ a: 1, p: { $gt: 5 } }` ordenado por `d` | `{ a: 1, d: 1, p: 1 }` |

## E o `$in`?

Com poucos valores e uma ordenação, o `$in` se comporta como igualdade: o banco lê os trechos e junta. Com muitos, parece uma faixa. Teste os dois jeitos.

> [!nao] Seguir a regra sem medir
>
> Se a faixa é **muito** seletiva, como 5 pedidos entre 20 mil, vir antes pode ganhar: ordenar cinco fichas não custa nada. O `explain` tem a palavra final.

> [!atencao] Sem ordenação, sobra ER
>
> Igualdade primeiro, faixa depois. É a mesma lógica: o que leva a um trecho só da lista vem antes.
