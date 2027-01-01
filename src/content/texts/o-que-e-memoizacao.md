> [!definicao]
>
> **Memoização** é guardar o resultado de uma função para cada entrada. Na próxima vez com a **mesma entrada**, a resposta sai da anotação, sem refazer a conta.

> [!analogia] A cola na parede da cozinha
>
> "Quanto de leite para 12 potes?" Você calcula uma vez e **cola um papel na parede**. Da próxima, olha o papel. Mas isso só serve enquanto a **receita não muda**. Mudou a receita, o papel mente.

```animacao
papel-na-parede-js
```

## O efeito

```js fib.js
let contas = 0
function fib(n) {
  contas++
  return n < 2 ? n : fib(n - 1) + fib(n - 2)
}
console.log(fib(25), 'com', contas, 'chamadas')

contas = 0
const anotado = new Map()
function fibMemo(n) {
  if (anotado.has(n)) return anotado.get(n)
  contas++
  const r = n < 2 ? n : fibMemo(n - 1) + fibMemo(n - 2)
  anotado.set(n, r)
  return r
}
console.log(fibMemo(25), 'com', contas, 'chamadas')
```

O resultado:

```text saída
75025 com 242785 chamadas
75025 com 26 chamadas
```

De centenas de milhares para 26. A primeira refazia as mesmas contas, sem perceber.

## Quando dá para usar

A função precisa ser **pura**: a resposta depende só do que entra.

| Função | Memoizar? |
| --- | --- |
| Calcular o imposto de um valor | Sim |
| Ordenar uma lista grande, sempre a mesma | Sim |
| `precoAtual('uva')`, que muda no banco | Só com validade |
| `Date.now()`, `Math.random()` | Nunca |
| `enviarEmail()` | Nunca: a segunda não enviaria |
| `a + b` | Não: procurar no mapa custa mais |

## Você já usa

- No React, `useMemo`, `memo` e o React Compiler.
- No Vue, as propriedades `computed`.
- Consultas guardadas do TanStack Query e do SWR.
- O `Intl.NumberFormat` criado **uma vez**, fora da função, é a mesma ideia.

> [!nao] É o mesmo que cache?
>
> Memoização é um **tipo** de cache: o de resultados de função, pela entrada. Cache é o nome geral, e vale para respostas HTTP, arquivos, consultas.

> [!atencao] Memoizar por hábito
>
> Cada anotação ocupa memória e acrescenta uma pergunta: "isto pode estar velho?". Meça primeiro. Se a conta leva menos de um milésimo, deixe como está.
