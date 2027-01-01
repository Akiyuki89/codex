> [!definicao]
>
> Uma **afirmação de tipo** é você dizendo ao TypeScript: "confie, eu sei o que é". `valor as Caixa` troca a etiqueta por `Caixa`. `valor!` tira o "talvez vazio". Nenhuma das duas faz algo com o programa rodando.

> [!analogia] "Pode passar, eu garanto"
>
> O Téo tem um **carimbo de garantia**. Quando ele carimba, o conferente não abre a caixa. Às vezes é justo: o Téo embalou aquilo pessoalmente. Às vezes ele está só com pressa. O conferente não sabe a diferença. O cliente vai saber.

```animacao
carimbo-de-garantia-ts
```

## as não converte

```ts converte.ts
const digitado: unknown = '5'

const numero = digitado as number
//    ^?

console.log(numero + 1, typeof numero)
console.log(Number(digitado) + 1)
```

O resultado:

```text saída
const numero: number
51 string
6
```

A etiqueta diz `number`, e o valor continua sendo texto. `Number(...)` é que converte.

Quem vem de Java ou C# chama isso de *cast*, mas lá há uma conferência na hora de rodar. Aqui, não há.

## Quando é honesto

Há casos em que você sabe mais que o conferente. O mais comum é a página:

```ts pagina.ts
const campo = document.querySelector('#peso')
//    ^?
const comTipo = document.querySelector('#peso') as HTMLInputElement
//    ^?
```

O resultado:

```text saída
const campo: Element | null
const comTipo: HTMLInputElement
```

O TypeScript não leu o seu HTML. Você leu, e sabe que `#peso` é um campo de digitar.

Ainda assim, dá para conferir em vez de afirmar: `if (campo instanceof HTMLInputElement)`. Se alguém mudar o HTML, o segundo jeito avisa.

## O ponto de exclamação

```ts exclama.ts
const caixas = new Map([['A1', 4], ['B2', 7]])

const peso = caixas.get('A1')!
//    ^?
console.log(peso * 2)

const perdida = caixas.get('Z9')!
console.log(perdida * 2)
```

O resultado:

```text saída
const peso: number
8
NaN
```

Na segunda, a garantia era falsa. Saiu `NaN`, sem nenhum aviso.

| Em vez de `valor!` | Escreva |
| --- | --- |
| Há uma reserva razoável | `valor ?? 0` |
| Só usa se existir | `valor?.toFixed(2)` |
| Não deveria faltar nunca | `if (!valor) throw new Error('...')` |

A terceira linha diz a mesma coisa que o `!`, mas **avisa** quando você estiver errado.

## Ele recusa o absurdo

O `as` só aceita trocas entre tipos parecidos:

```ts absurdo.ts
const peso = 4 as string
```

O resultado:

```text saída
absurdo.ts:1:14 - error TS2352: Conversion of type 'number' to type 'string' may be a mistake because neither type sufficiently overlaps with the other. If this was intentional, convert the expression to 'unknown' first.

1 const peso = 4 as string
               ~~~~~~~~~~~
```

A mensagem ensina o desvio: passar por `unknown`. `4 as unknown as string` compila. É o pé de cabra. Se você o encontrar em um código, leia com atenção: quase sempre o tipo de algum dos lados está errado.

## Escala de confiança

**Do mais seguro ao mais arriscado**

```fluxo
Deixar o TypeScript descobrir | Nada a afirmar
Conferir com if, typeof, instanceof | Vale na execução
satisfies | Confere sem trocar a etiqueta
as | Você garante
as unknown as, any | Ninguém garante
```

> [!nao] A forma com sinais de menor e maior
>
> `<number>valor` é a escrita antiga do `as`. Significa o mesmo, mas não funciona em arquivos `.tsx`, porque se confunde com uma tag. Prefira `as`.

> [!atencao] as em objeto esconde campos que faltam
>
> `{} as Caixa` é aceito, e todos os campos estarão vazios. Para montar aos poucos, use `Partial<Caixa>`, que é honesto sobre o que falta.
