> [!definicao]
>
> O tipo `symbol` quer dizer "um símbolo qualquer". **`unique symbol`** quer dizer "**este** símbolo, e nenhum outro". Com ele, o TypeScript consegue tratar o símbolo como nome de um campo.

> [!analogia] O lacre numerado
>
> "Trazer um lacre" aceita qualquer um da gaveta. "Trazer **o lacre 0457**" aceita um só. Quando a regra da caixa diz "abre com o lacre 0457", o conferente precisa saber de **qual** lacre se fala. Saber que é um lacre não adianta.

```animacao
lacre-numerado-ts
```

## Ele nasce sozinho com const

```ts marcas.ts
const conferida = Symbol('conferida')
//    ^?
let qualquer = Symbol('qualquer')
//  ^?
```

O resultado:

```text saída
const conferida: typeof conferida
let qualquer: symbol
```

Com `const`, o valor nunca muda. Então o tipo é "o símbolo `conferida`", escrito `typeof conferida`. Com `let`, a variável pode trocar de símbolo, e sobra só `symbol`.

## Para que isso serve

Um campo cuja chave é um símbolo precisa de uma chave **conhecida**. Veja com `const`:

```ts interface.ts
const conferida = Symbol('conferida')

interface Caixa {
  peso: number
  [conferida]: boolean
}

const caixa: Caixa = { peso: 3, [conferida]: true }

console.log(caixa[conferida])
console.log(JSON.stringify(caixa))
```

O resultado:

```text saída
true
{"peso":3}
```

O campo existe e tem tipo, mas não vai para o JSON. É um bom lugar para uma anotação interna que não deve sair do programa.

Com um símbolo comum, guardado em `let`, a mesma escrita quer dizer **outra coisa**. Compare as chaves de cada interface:

```ts solto.ts
const fixa = Symbol('conferida')
let solta = Symbol('conferida')

interface ComFixa { [fixa]: boolean }
interface ComSolta { [solta]: boolean }

type ChaveFixa = keyof ComFixa
//   ^?
type ChaveSolta = keyof ComSolta
//   ^?
```

O resultado:

```text saída
type ChaveFixa = typeof fixa
type ChaveSolta = symbol
```

A primeira tem **uma** chave, aquela. A segunda aceita **qualquer** símbolo como chave, porque o TypeScript não sabe de qual se trata. Em versões antigas, a segunda nem compilava.

## Escrevendo o tipo por extenso

Você só escreve `unique symbol` quando **declara** uma chave sem criá-la ali, ou em uma propriedade estática:

```ts estatica.ts
class Etiquetadora {
  static readonly marca: unique symbol = Symbol('marca')
}

let errada: unique symbol = Symbol('x')
```

O resultado:

```text saída
estatica.ts:5:5 - error TS1332: A variable whose type is a 'unique symbol' type must be 'const'.

5 let errada: unique symbol = Symbol('x')
      ~~~~~~
```

A classe passou. O `let` não: se a variável pode mudar, o símbolo não é único.

| Lugar | Aceita `unique symbol`? |
| --- | --- |
| `const` | Sim |
| `static readonly` em classe | Sim |
| `let`, parâmetro, campo comum | Não |

## Onde você já viu isso

O JavaScript tem símbolos prontos, como `Symbol.iterator`, que diz ao `for...of` como percorrer um objeto. O TypeScript os conhece um a um, e por isso confere o que você escreve em `[Symbol.iterator]() { ... }`.

> [!nao] Vou usar isso no trabalho?
>
> Pouco. Aparece em bibliotecas e nos tipos com marca, que impedem confundir quilos com reais. Reconhecer o nome já ajuda a não travar numa mensagem de erro.

> [!atencao] Símbolo não é segredo
>
> `Object.getOwnPropertySymbols(caixa)` lista todos. Ele evita colisão de nomes, e não protege dados.
