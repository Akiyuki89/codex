> [!definicao]
>
> Um **tipo de função** descreve o que uma função recebe e devolve, sem dizer o que ela faz. Escreve-se com a seta: `(peso: number) => number` é "qualquer função que receba um número e devolva um número".

> [!analogia] O molde da boquilha
>
> O Téo tem várias máquinas de calcular frete: a da moto, a do caminhão, a do avião. Todas têm a mesma **boquilha**: entra peso, sai preço. Como o encaixe é igual, ele troca uma pela outra sem mexer na esteira. O tipo de função é o **molde da boquilha**.

```animacao
molde-da-boquilha-ts
```

## Dar nome ao formato

```ts calculo.ts
type Calculo = (peso: number) => number

const moto: Calculo = (peso) => peso * 2
const caminhao: Calculo = (peso) => 50 + peso

function cotar(peso: number, calculo: Calculo) {
  return calculo(peso)
}

console.log(cotar(10, moto), cotar(10, caminhao))
```

O resultado:

```text saída
20 60
```

Repare nas setas: `(peso) => peso * 2`, **sem** anotar. O TypeScript sabe que `peso` é número, porque a variável foi declarada como `Calculo`.

Uma máquina com a boquilha errada é recusada:

```ts errado.ts
type Calculo = (peso: number) => number

const aviao: Calculo = (peso) => `R$ ${peso * 9}`
```

O resultado:

```text saída
errado.ts:3:34 - error TS2322: Type 'string' is not assignable to type 'number'.

3 const aviao: Calculo = (peso) => `R$ ${peso * 9}`
                                   ~~~~~~~~~~~~~~~~

  errado.ts:1:16 - The expected type comes from the return type of this signature.
    1 type Calculo = (peso: number) => number
                     ~~~~~~~~~~~~~~~~~~~~~~~~
```

## Os nomes dos parâmetros são só para leitura

`(peso: number) => number` e `(x: number) => number` são o **mesmo tipo**. O nome é obrigatório e ajuda quem lê, mas não precisa ser igual ao da função de verdade.

Cuidado com a pegadinha: em `(number) => void`, `number` é lido como **nome**, e não como tipo:

```ts pegadinha.ts
type Errado = (number) => void
```

O resultado:

```text saída
pegadinha.ts:1:16 - error TS7051: Parameter has a name but no type. Did you mean 'arg0: number'?

1 type Errado = (number) => void
                 ~~~~~~
```

## Menos parâmetros, pode

Uma função que **ignora** parte do que recebe cabe no lugar:

```ts menos.ts
type AoChegar = (codigo: string, peso: number) => void

const soCodigo: AoChegar = (codigo) => console.log('chegou', codigo)
soCodigo('A1', 4)
```

O resultado:

```text saída
chegou A1
```

Faz sentido: quem chama manda dois valores, e a função usa um. É por isso que `lista.map((item) => ...)` funciona, embora o `map` mande também a posição e a lista. O contrário, exigir **mais** do que será enviado, é erro.

## Em vários formatos

| Preciso de | Tipo |
| --- | --- |
| Não recebe nada, não devolve nada | `() => void` |
| Recebe e devolve | `(peso: number) => number` |
| Pode receber um segundo valor | `(peso: number, extra?: number) => number` |
| Quantos números vierem | `(...pesos: number[]) => number` |
| Assíncrona | `(id: string) => Promise<Caixa>` |
| Lista de funções | `(() => void)[]` |

A última linha precisa dos parênteses. Sem eles, `() => void[]` é uma função que devolve uma lista.

> [!atencao] Não use Function
>
> O tipo `Function`, com maiúscula, aceita qualquer função e devolve `any`. É um `any` disfarçado. Descreva o formato, mesmo que seja `(...args: never[]) => unknown`, para "uma função qualquer que não vou chamar".
