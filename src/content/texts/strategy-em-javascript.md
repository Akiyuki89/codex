> [!definicao]
>
> **Strategy** é separar **cada jeito de fazer** uma tarefa em uma peça trocável. O código principal diz "calcule o frete", e a peça escolhida sabe **como**.

> [!analogia] Ir para a praia
>
> O destino é o mesmo. De **ônibus**, de **bicicleta** ou a **pé**, cada um tem o seu caminho, e você decide olhando o tempo. Trocar a bicicleta pelo ônibus não muda a praia, nem você.

```animacao
ir-para-a-praia-js
```

## A pilha de ifs

```js
function frete(tipo, kg, km) {
  if (tipo === 'moto') return 5 + km * 1.5
  else if (tipo === 'correio') return 12 + kg * 3
  else if (tipo === 'retirada') return 0
  // e mais oito…
}
```

Cada regra nova mexe na função que **já funciona** para as outras.

## Com estratégias

```js frete.js
const fretes = {
  moto: ({ km }) => 5 + km * 1.5,
  correio: ({ kg }) => 12 + kg * 3,
  retirada: () => 0,
}

function calcularFrete(tipo, dados) {
  const calcular = fretes[tipo]
  if (!calcular) throw new Error(`Não entregamos por ${tipo}`)
  return calcular(dados)
}

const pedido = { kg: 2, km: 4 }
for (const tipo of Object.keys(fretes)) {
  console.log(tipo, calcularFrete(tipo, pedido))
}
```

O resultado:

```text saída
moto 11
correio 18
retirada 0
```

Todas recebem **o mesmo objeto** e devolvem **um número**. Cada uma pega o que precisa. Essa igualdade de formato é o que as torna trocáveis.

## Agora dá para fazer perguntas sobre elas

```js melhor.js
const fretes = {
  moto: ({ km }) => 5 + km * 1.5,
  correio: ({ kg }) => 12 + kg * 3,
}

const maisBarato = (dados) =>
  Object.entries(fretes)
    .map(([nome, f]) => ({ nome, valor: f(dados) }))
    .toSorted((a, b) => a.valor - b.valor)[0]

console.log(maisBarato({ kg: 1, km: 2 }))
console.log(maisBarato({ kg: 1, km: 30 }))
```

O resultado:

```text saída
{ nome: 'moto', valor: 8 }
{ nome: 'correio', valor: 15 }
```

Com a pilha de ifs, "qual é o mais barato?" exigiria copiar tudo.

## Você já conhece

`lista.sort(comparar)`: a lista sabe ordenar, e **você** entrega a estratégia de comparação. `filter`, `map` e a função de validação de um formulário seguem a mesma ideia.

| Situação | Melhor |
| --- | --- |
| Dois casos que não vão crescer | `if` e `else` |
| Muitos casos, mesma entrada e saída | Strategy |
| Cada caso tem vários métodos | Classes com o mesmo formato |

> [!atencao] A chave vem de fora? Confira
>
> `fretes['constructor']` devolve uma função herdada do apoio dos objetos, e o seu "não encontrado" não dispara. Com texto digitado por alguém, use `Object.hasOwn(fretes, tipo)` ou um `Map`.
