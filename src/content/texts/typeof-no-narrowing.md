> [!definicao]
>
> **`typeof valor`** devolve um texto com o tipo básico do valor. Quando você o compara em um `if`, o TypeScript **estreita**: dentro do bloco, a variável tem aquele tipo.

> [!analogia] A balança de categorias
>
> Na entrada há uma máquina que só conhece oito categorias: "texto", "número", "objeto"... Ela acerta bem o que é básico. Mas tudo que é **composto** cai na mesma bandeja, "objeto": caixa, lista, data. E, por um defeito de fábrica que ninguém conserta, a bandeja **vazia** também é anunciada como "objeto".

```animacao
maquina-de-categorias-ts
```

## As oito respostas

```ts oito.ts
const exemplos = ['a', 4, true, undefined, 10n, Symbol('s'), () => 1, { a: 1 }]

console.log(exemplos.map((valor) => typeof valor).join(' '))
console.log(typeof null, typeof [1, 2], typeof new Date(), typeof NaN)
```

O resultado:

```text saída
string number boolean undefined bigint symbol function object
object object object number
```

Veja a segunda linha: `null`, lista e data respondem `object`, e `NaN` responde `number`.

## Estreitando

```ts estreita.ts
function formatar(valor: string | number | boolean | (() => string)) {
  if (typeof valor === 'string') return valor.toUpperCase()
  if (typeof valor === 'number') return valor.toFixed(2)
  if (typeof valor === 'function') return valor()

  const resto = valor
  //    ^?
  return resto ? 'sim' : 'não'
}

console.log(formatar('a1'), formatar(4), formatar(true), formatar(() => 'feito'))
```

O resultado:

```text saída
const resto: boolean
A1 4.00 sim feito
```

Também funciona em um `switch (typeof valor)`.

## O erro de digitação não passa

```ts digitou.ts
function ehTexto(valor: string | number) {
  return typeof valor === 'strng'
}
```

O resultado:

```text saída
digitou.ts:2:10 - error TS2367: This comparison appears to be unintentional because the types '"bigint" | "boolean" | "function" | "number" | "object" | "string" | "symbol" | "undefined"' and '"strng"' have no overlap.

2   return typeof valor === 'strng'
           ~~~~~~~~~~~~~~~~~~~~~~~~
```

Em JavaScript puro, essa comparação seria sempre falsa, e ninguém saberia.

## O caso do null

```ts nulo.ts
interface Caixa {
  peso: number
}

function pesar(caixa: Caixa | null) {
  if (typeof caixa === 'object') {
    return caixa.peso
  }
}
```

O resultado:

```text saída
nulo.ts:7:12 - error TS18047: 'caixa' is possibly 'null'.

7     return caixa.peso
             ~~~~~
```

O conferente conhece o defeito: `object` inclui `null`. A pergunta certa aqui é `caixa !== null`.

Com `unknown`, são necessárias as duas perguntas:

```ts desconhecido.ts
function temCampos(valor: unknown) {
  if (typeof valor === 'object' && valor !== null) {
    const achado = valor
    //    ^?
    return Object.keys(achado).length
  }
  return 0
}

console.log(temCampos({ a: 1, b: 2 }), temCampos(null))
```

O resultado:

```text saída
const achado: object
2 0
```

## Listas

```ts lista.ts
function quantos(codigos: string | string[]) {
  return Array.isArray(codigos) ? codigos.length : 1
}

console.log(quantos('A1'), quantos(['A1', 'B2']))
```

O resultado:

```text saída
1 2
```

| Quero saber se é | Pergunta |
| --- | --- |
| Texto, número, booleano, função | `typeof` |
| Lista | `Array.isArray(x)` |
| Ausente | `x === null`, `x === undefined` |
| Data, Map, erro | `x instanceof Date` |
| Um objeto com certo campo | `'campo' in x` |

> [!atencao] typeof não conhece os seus tipos
>
> `typeof caixa === 'Caixa'` nunca acontece: as respostas possíveis são só oito. Para os seus formatos, use um campo que identifica, `in` ou uma função guarda.
