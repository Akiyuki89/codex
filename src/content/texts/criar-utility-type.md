> [!definicao]
>
> Um **utilitário** é um `type` genérico que transforma outros tipos, como o `Partial`. Quando a mesma combinação aparece **pela terceira vez** no projeto, dê um nome a ela.

> [!analogia] A ferramenta montada na oficina
>
> O Téo sempre usa o alicate, a fita e a lanterna juntos para o mesmo serviço. Um dia ele prende os três em um cabo só e escreve "**para trocar lâmpada**". Não inventou peça nenhuma. Ele **juntou** e deu **nome**.

```animacao
ferramenta-montada-ts
```

## Juntando peças

"Tudo opcional, menos o código":

```ts juntar.ts
type Mudancas<T, Fixos extends keyof T> = Pick<T, Fixos> & Partial<Omit<T, Fixos>>

interface Caixa {
  codigo: string
  peso: number
  zona: string
}

const mudanca: Mudancas<Caixa, 'codigo'> = { codigo: 'A1', peso: 9 }
console.log(mudanca)

type Errado = Mudancas<Caixa, 'codgo'>
```

O resultado:

```text saída
juntar.ts:12:31 - error TS2344: Type '"codgo"' does not satisfy the constraint 'keyof Caixa'.

12 type Errado = Mudancas<Caixa, 'codgo'>
                                 ~~~~~~~
```

O `extends keyof T` faz a cobrança do nome. Sem ele, o erro de digitação passaria calado.

## Deixar o editor legível

Tipos combinados aparecem no editor como uma conta, e não como um resultado:

```ts legivel.ts
type Mudancas<T, Fixos extends keyof T> = Pick<T, Fixos> & Partial<Omit<T, Fixos>>
type Abrir<T> = { [K in keyof T]: T[K] } & {}

interface Caixa {
  codigo: string
  peso: number
}

type Fechado = Mudancas<Caixa, 'codigo'>
//   ^?
type Aberto = Abrir<Mudancas<Caixa, 'codigo'>>
//   ^?
```

O resultado:

```text saída
type Fechado = Pick<Caixa, "codigo"> & Partial<Omit<Caixa, "codigo">>
type Aberto = {
    codigo: string;
    peso?: number | undefined;
}
```

`Abrir` percorre os campos e os copia, e o editor mostra o resultado pronto. Em inglês, é conhecido como *Prettify* ou *Simplify*.

## Três que valem a pena

```ts uteis.ts
type Um<T> = T | T[]

type ValorDe<T> = T[keyof T]

type UmDeCada<T> = { [K in keyof T]: { campo: K; valor: T[K] } }[keyof T]

interface Caixa {
  codigo: string
  peso: number
}

type V = ValorDe<Caixa>
//   ^?
type Troca = UmDeCada<Caixa>
//   ^?

function imprimir(codigos: Um<string>) {
  return [codigos].flat().join(', ')
}

const troca: Troca = { campo: 'peso', valor: 9 }
console.log(imprimir('A1'), imprimir(['A1', 'B2']), troca)
```

O resultado:

```text saída
type V = string | number
type Troca = {
    campo: "codigo";
    valor: string;
} | {
    campo: "peso";
    valor: number;
}
A1 A1, B2 { campo: 'peso', valor: 9 }
```

O último monta uma **união** de pares: o campo `peso` só aceita número, e o `codigo`, só texto. A receita é fazer um objeto com todos e, no fim, pegar os valores com `[keyof T]`.

## Exigir exatamente um

```ts umso.ts
type SoUm<T> = {
  [K in keyof T]: { [P in K]: T[P] } & { [P in Exclude<keyof T, K>]?: never }
}[keyof T]

type Busca = SoUm<{ codigo: string; placa: string }>

const a: Busca = { codigo: 'A1' }
const b: Busca = { codigo: 'A1', placa: 'ABC1D23' }
```

O resultado:

```text saída
umso.ts(8,7): error TS2322: Type '{ codigo: string; placa: string; }' is not assignable to type 'Busca'.
  Types of property 'placa' are incompatible.
    Type 'string' is not assignable to type 'undefined'.
```

Funciona, e a mensagem de erro já mostra o preço: quem errar vai precisar decifrá-la. Uma união escrita à mão, com dois objetos, às vezes é mais gentil.

## Antes de criar

**Quatro perguntas**

```fluxo
Já existe pronto? | Veja a lista do TypeScript e a type-fest
Dá para combinar dois prontos? | Quase sempre dá
Vou usar três vezes? | Se não, escreva o tipo direto
O nome diz o que faz? | Mudancas é melhor que Util2
```

> [!atencao] Guarde em um lugar só e teste
>
> Um arquivo `tipos-uteis.ts`, com uma linha de comentário e um teste para cada. Um utilitário que virou `any` por engano estraga tudo o que o usa, calado.
