> [!definicao]
>
> **Inferir** é descobrir sozinho. Ao ver `ultimo([4, 9])`, o conferente olha o argumento, conclui que T é `number` e segue. Você só escreve `ultimo<number>(...)` quando falta pista ou quando o palpite não é o que você quer.

> [!analogia] O balconista atento
>
> Você põe um capacete no balcão, e o atendente já escreve "capacete" na ficha. Não precisa dizer. Mas, se você pede "guarde um espaço para mim" e **não mostra nada**, ele pergunta: "espaço para **quê**?".

```animacao
balconista-atento-ts
```

## Ele olha os argumentos

```ts olha.ts
function embrulhar<T>(item: T) {
  return { item }
}

const a = embrulhar('vaso')
//    ^?
const b = embrulhar({ codigo: 'A1', peso: 4 })
//    ^?
const c = embrulhar(['norte', 7])
//    ^?
```

O resultado:

```text saída
const a: {
    item: string;
}
const b: {
    item: {
        codigo: string;
        peso: number;
    };
}
const c: {
    item: (string | number)[];
}
```

Repare na primeira: `'vaso'` virou `string`, mais largo, porque o valor foi parar em um campo que pode mudar.

## Sem pista, você diz

```ts pista.ts
function criarFila<T>() {
  const itens: T[] = []
  return { por: (item: T) => itens.push(item), itens }
}

const muda = criarFila()
//    ^?
const certa = criarFila<string>()
//    ^?
certa.por('A1')
muda.por('A1')
muda.por(42)

const primeiro = muda.itens[0]
primeiro.toUpperCase()
```

O resultado:

```text saída
const muda: {
    por: (item: unknown) => number;
    itens: unknown[];
}
const certa: {
    por: (item: string) => number;
    itens: string[];
}
pista.ts:15:1 - error TS18046: 'primeiro' is of type 'unknown'.

15 primeiro.toUpperCase()
   ~~~~~~~~
```

Não há argumento, então T virou `unknown`. A fila `muda` aceitou um texto e um número, sem reclamar. O problema aparece na **saída**: o que se tira dela é uma caixa lacrada. Quem criou a fila esqueceu de dizer de quê.

## Dois palpites

```ts palpites.ts
function par<T>(a: T, b: T) {
  return [a, b]
}

par(4, 9)
par(4, 'nove')
```

O resultado:

```text saída
palpites.ts:6:8 - error TS2345: Argument of type 'string' is not assignable to parameter of type 'number'.

6 par(4, 'nove')
         ~~~~~~
```

O primeiro argumento disse `number`, e o segundo discordou. Em vez de inventar uma mistura, o conferente reclama. Se a mistura for mesmo desejada, diga: `par<number | string>(4, 'nove')`.

## O retorno também dá pista

Se há um lugar esperando o resultado, ele ajuda:

```ts retorno.ts
function vazia<T>(): T[] {
  return []
}

const pesos: number[] = vazia()
pesos.push(4)
console.log(pesos)
```

O resultado:

```text saída
[ 4 ]
```

## Tudo ou nada

Com dois parâmetros de tipo, não dá para escrever só um:

```ts tudo.ts
function converter<Saida, Entrada>(item: Entrada, como: (item: Entrada) => Saida) {
  return como(item)
}

converter<string>(4, (n) => `${n} kg`)
```

O resultado:

```text saída
tudo.ts:5:11 - error TS2558: Expected 2 type arguments, but got 1.

5 converter<string>(4, (n) => `${n} kg`)
            ~~~~~~
```

Escrevendo um, o conferente para de adivinhar o outro. As saídas são: escrever os dois, não escrever nenhum e anotar a função de dentro, ou dar um valor padrão ao segundo.

## Quando escrever

```ramos
Preciso passar o tipo?
Há um argumento do tipo T -> Não, deixe ele descobrir
A função cria algo vazio -> Sim
Quero um tipo mais largo que o do argumento -> Sim
O resultado saiu unknown -> Sim, faltou pista
```

> [!atencao] Cuidado com função que só devolve T
>
> Em `buscar<Caixa>('/caixas')`, nenhum argumento tem o tipo T. O `<Caixa>` é um **palpite seu**, e não uma conferência. É um `as` disfarçado: confira os dados de verdade.
