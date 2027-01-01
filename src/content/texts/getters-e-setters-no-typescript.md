> [!definicao]
>
> Um **getter** (`get`) é um método que se usa **como se fosse um campo**, para ler. Um **setter** (`set`) é chamado quando alguém **atribui** um valor. Por fora, parece um campo comum. Por dentro, roda código.

> [!analogia] O visor e a fenda
>
> A balança tem um **visor**: você olha e vê o peso em quilos. Por dentro, ela calculou a partir de gramas. E tem uma **fenda** para ajustar o limite. Enfiar um número negativo não funciona: a fenda cospe de volta. Quem usa vê só um visor e uma fenda.

```animacao
visor-e-fenda-ts
```

## Ler calculando

```ts balanca.ts
class Caixa {
  private gramas: number

  constructor(gramas: number) {
    this.gramas = gramas
  }

  get quilos() {
    return this.gramas / 1000
  }

  set quilos(valor: number) {
    if (valor <= 0) throw new Error(`Peso inválido: ${valor}`)
    this.gramas = valor * 1000
  }
}

const caixa = new Caixa(4500)
console.log(caixa.quilos)

caixa.quilos = 2
console.log(caixa.quilos)

try {
  caixa.quilos = -1
} catch (erro) {
  console.log((erro as Error).message)
}
```

O resultado:

```text saída
4.5
2
Peso inválido: -1
```

Note que não há parênteses: `caixa.quilos`, e não `caixa.quilos()`.

## Só leitura

Sem o `set`, escrever é recusado:

```ts leitura.ts
class Lote {
  pesos = [4, 9]

  get total() {
    return this.pesos.reduce((a, b) => a + b, 0)
  }
}

const lote = new Lote()
lote.total = 50
```

O resultado:

```text saída
leitura.ts:10:6 - error TS2540: Cannot assign to 'total' because it is a read-only property.

10 lote.total = 50
        ~~~~~
```

É o uso mais comum: um valor **derivado** que nunca fica desatualizado, porque é calculado a cada leitura.

## Entrada larga, saída exata

O `set` pode aceitar mais tipos do que o `get` devolve:

```ts larga.ts
class Etiqueta {
  private cor = 'azul'

  get codigo(): string {
    return this.cor
  }

  set codigo(valor: string | number) {
    this.cor = String(valor)
  }
}

const etiqueta = new Etiqueta()
etiqueta.codigo = 42

const lido = etiqueta.codigo
//    ^?
console.log(lido, typeof lido)
```

O resultado:

```text saída
const lido: string
42 string
```

## Em interfaces

Uma interface pode exigir `get` e `set` separados. Para quem usa, um campo `readonly` e um `get` são a mesma coisa:

```ts contrato.ts
interface ComTotal {
  readonly total: number
}

class Lote implements ComTotal {
  get total() {
    return 13
  }
}

console.log(new Lote().total)
```

O resultado:

```text saída
13
```

## Quando usar

| Situação | Use |
| --- | --- |
| Valor calculado, barato | `get` |
| Precisa conferir ao escrever | `set`, ou um método com nome |
| Só guarda e devolve, sem regra | Um campo comum |
| Faz uma busca ou demora | Um método: `calcularTotal()` |

Não crie `getPeso()` e `setPeso()` "por garantia", como se faz em Java. Comece com um campo. Se um dia precisar de regra, troque por `get` e `set`: quem usa nem percebe.

> [!atencao] O get não aparece no JSON
>
> Um `get` de classe mora no molde, e não no objeto. `JSON.stringify(caixa)` não o inclui, e `{ ...caixa }` também não o copia.
