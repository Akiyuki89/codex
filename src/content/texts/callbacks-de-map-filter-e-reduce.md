> [!definicao]
>
> `map`, `filter` e `reduce` recebem uma função e a aplicam à lista. O TypeScript acompanha o que **entra** em cada passo e deduz o que **sai** no fim.

> [!analogia] Três postos na esteira
>
> No posto **map**, toda caixa entra e sai **transformada**: entrou caixa, saiu etiqueta. No posto **filter**, saem só algumas, **iguais a como entraram**. No posto **reduce**, todas entram em um **tonel**, e no fim sai uma coisa só. O tonel precisa de um rótulo desde o começo, porque vazio ninguém adivinha o que vai nele.

```animacao
tres-postos-na-esteira-ts
```

## map e filter quase nunca pedem ajuda

```ts esteira.ts
const caixas = [
  { codigo: 'A1', peso: 4 },
  { codigo: 'B2', peso: 40 },
]

const codigos = caixas.map((caixa) => caixa.codigo)
//    ^?
const pesadas = caixas.filter((caixa) => caixa.peso > 30)
//    ^?

console.log(codigos, pesadas.length)
```

O resultado:

```text saída
const codigos: string[]
const pesadas: {
    codigo: string;
    peso: number;
}[]
[ 'A1', 'B2' ] 1
```

O `map` mudou o tipo: de caixas para textos. O `filter` devolveu caixas, só que menos.

## map com objeto e com tupla

Ao devolver um objeto em uma seta, ponha parênteses em volta das chaves. E, para devolver um **par**, ajude com `as const`:

```ts pares.ts
const caixas = [{ codigo: 'A1', peso: 4 }, { codigo: 'B2', peso: 40 }]

const soltos = caixas.map((c) => [c.codigo, c.peso])
//    ^?
const pares = caixas.map((c) => [c.codigo, c.peso] as const)
//    ^?

const porCodigo = new Map(pares)
//    ^?
console.log(porCodigo.get('B2'))
```

O resultado:

```text saída
const soltos: (string | number)[][]
const pares: (readonly [string, number])[]
const porCodigo: Map<string, number>
40
```

Sem o `as const`, cada par viraria uma lista misturada, e o `Map` a recusaria.

## reduce: o tonel precisa de rótulo

Com um número inicial, tudo certo: `reduce((soma, c) => soma + c.peso, 0)`. Com um objeto vazio:

```ts tonel.ts
const pedidos = [
  { cidade: 'Recife', caixas: 2 },
  { cidade: 'Natal', caixas: 1 },
  { cidade: 'Recife', caixas: 5 },
]

const porCidade = pedidos.reduce((total, pedido) => {
  total[pedido.cidade] = (total[pedido.cidade] ?? 0) + pedido.caixas
  return total
}, {})
```

O resultado:

```text saída
tonel.ts(8,3): error TS7053: Element implicitly has an 'any' type because expression of type 'string' can't be used to index type '{}'.
  No index signature with a parameter of type 'string' was found on type '{}'.
tonel.ts(8,27): error TS7053: Element implicitly has an 'any' type because expression of type 'string' can't be used to index type '{}'.
  No index signature with a parameter of type 'string' was found on type '{}'.
```

O acumulado ganhou o tipo do valor inicial: `{}`, um objeto sem campos. Diga o que o tonel vai guardar, entre `< >`:

```ts rotulado.ts
const pedidos = [
  { cidade: 'Recife', caixas: 2 },
  { cidade: 'Natal', caixas: 1 },
  { cidade: 'Recife', caixas: 5 },
]

const porCidade = pedidos.reduce<Record<string, number>>((total, pedido) => {
  total[pedido.cidade] = (total[pedido.cidade] ?? 0) + pedido.caixas
  return total
}, {})

console.log(porCidade)
```

O resultado:

```text saída
{ Recife: 7, Natal: 1 }
```

Prefira isso a escrever `{} as Record<...>`: entre `< >`, o conferente ainda verifica o que você devolve.

## Às vezes um laço é mais claro

```ts laco.ts
const porCidade: Record<string, number> = {}

for (const { cidade, caixas } of [{ cidade: 'Recife', caixas: 2 }, { cidade: 'Recife', caixas: 5 }]) {
  porCidade[cidade] = (porCidade[cidade] ?? 0) + caixas
}

console.log(porCidade)
```

O resultado:

```text saída
{ Recife: 7 }
```

Mesmo resultado, com a anotação em um lugar óbvio.

| Método | Devolve |
| --- | --- |
| `map(f)` | Lista do que `f` devolve |
| `filter(f)` | Lista do mesmo tipo, menor |
| `find(f)` | Um item, ou `undefined` |
| `some(f)`, `every(f)` | `boolean` |
| `reduce(f, inicial)` | O tipo do valor inicial |
| `flatMap(f)` | Lista, sem um nível de colchetes |

> [!atencao] reduce sem valor inicial
>
> Em uma lista vazia, ele derruba o programa, e o conferente não avisa. Passe sempre o segundo argumento.
