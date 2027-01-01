> [!definicao]
>
> **Tipagem pelo contexto** é o TypeScript usando o **lugar** em que algo foi escrito para descobrir o tipo. Em `cidades.map((c) => ...)`, ele sabe que `c` é texto, porque `cidades` é uma lista de textos.

> [!analogia] O uniforme do posto
>
> No depósito, quem está no posto "pesagem" recebe caixas. Ninguém precisa dizer "esta pessoa vai receber caixas": **o posto já diz**. Se você encontra a mesma pessoa na rua, sem posto, não sabe mais o que ela recebe. Aí é preciso perguntar.

```animacao
posto-ja-diz-ts
```

## O lugar já conta

```ts lugar.ts
const cidades = ['Recife', 'Natal']

const maiusculas = cidades.map((cidade) => cidade.toUpperCase())
//                              ^?

window.addEventListener('keydown', (evento) => {
//                                  ^?
  console.log(evento.key)
})
```

O resultado:

```text saída
(parameter) cidade: string
(parameter) evento: KeyboardEvent
```

Nada foi anotado. No segundo caso, o **nome do evento** decidiu o tipo: `'keydown'` traz um evento de teclado, com `key`. Com `'click'`, seria um de mouse.

## Sem lugar, sem tipo

```ts tirada.ts
const cidades = ['Recife', 'Natal']

const gritar = (cidade) => cidade.toUpperCase()
cidades.map(gritar)
```

O resultado:

```text saída
tirada.ts:3:17 - error TS7006: Parameter 'cidade' implicitly has an 'any' type.

3 const gritar = (cidade) => cidade.toUpperCase()
                  ~~~~~~
```

É a mesma função. Mas ela foi escrita **antes**, fora do `map`. Quando o TypeScript a leu, ainda não sabia para que serviria. Ele não volta atrás.

Duas saídas:

```ts saidas.ts
const gritar = (cidade: string) => cidade.toUpperCase()

type Transformar = (texto: string) => string
const sussurrar: Transformar = (texto) => texto.toLowerCase()

console.log(['Recife'].map(gritar), ['Recife'].map(sussurrar))
```

O resultado:

```text saída
[ 'RECIFE' ] [ 'recife' ]
```

Ou você anota o parâmetro, ou anota a **variável**, e aí o contexto volta a existir.

## Não é só com funções

O contexto também segura valores exatos. Aqui, `'norte'` é aceito porque o lugar pede uma das opções:

```ts valores.ts
type Rota = { zona: 'norte' | 'sul'; docas: [number, number] }

const direta: Rota = { zona: 'norte', docas: [1, 2] }

const antes = { zona: 'norte', docas: [1, 2] }
const depois: Rota = antes
```

O resultado:

```text saída
valores.ts:6:7 - error TS2322: Type '{ zona: string; docas: number[]; }' is not assignable to type 'Rota'.
  Types of property 'zona' are incompatible.
    Type 'string' is not assignable to type '"norte" | "sul"'.

6 const depois: Rota = antes
        ~~~~~~
```

Na primeira, o objeto nasceu sabendo o que devia ser. Na segunda, nasceu sozinho: `zona` virou "um texto qualquer", e a lista virou uma lista de tamanho livre.

| Onde você escreve | Há contexto? |
| --- | --- |
| Argumento de uma função tipada | Sim |
| Variável com anotação | Sim |
| Depois de `return`, em função com retorno anotado | Sim |
| Com `satisfies Tipo` | Sim |
| Variável sem anotação | Não |

## Um jeito de ler os erros

Apareceu `Parameter 'x' implicitly has an 'any' type` dentro de um callback? O problema raramente é o `x`. Quase sempre o **lugar** é que não tem tipo: a função de fora é `any`, ou a lista é `any[]`. Passe o mouse no que vem antes do ponto.

> [!atencao] Não anote o que o contexto já diz
>
> `cidades.map((cidade: string) => ...)` funciona, mas envelhece: se a lista mudar para objetos, você terá de mexer em dois lugares. Deixe o contexto trabalhar.
