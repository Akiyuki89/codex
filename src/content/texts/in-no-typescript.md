> [!definicao]
>
> **`'peso' in volume`** responde se o objeto **tem um campo** com aquele nome. Em uma união, o TypeScript usa a resposta para saber **qual das formas** está na mão.

> [!analogia] "Tem rodinha?"
>
> Sobre a esteira vêm malas e caixotes, sem etiqueta. A Lia olha embaixo: **tem rodinha?** Se tem, é mala. Se não tem, é caixote. Ela não leu nome nenhum. Bastou procurar uma parte que **só um dos dois** tem.

```animacao
tem-rodinha-ts
```

## Separando uma união

```ts separa.ts
type Mala = { codigo: string; rodinhas: number }
type Caixote = { codigo: string; pregos: number }

function descrever(volume: Mala | Caixote) {
  if ('rodinhas' in volume) {
    const mala = volume
    //    ^?
    return `${mala.codigo}: mala com ${mala.rodinhas} rodinhas`
  }
  return `${volume.codigo}: caixote com ${volume.pregos} pregos`
}

console.log(descrever({ codigo: 'M1', rodinhas: 4 }))
console.log(descrever({ codigo: 'C1', pregos: 30 }))
```

O resultado:

```text saída
const mala: Mala
M1: mala com 4 rodinhas
C1: caixote com 30 pregos
```

Acessar `volume.rodinhas` direto, sem perguntar, seria erro: o campo não existe nas duas.

## Abrindo um unknown

O `in` ajuda muito a examinar o que veio de fora:

```ts aberto.ts
function pesoDe(valor: unknown) {
  if (typeof valor === 'object' && valor !== null && 'peso' in valor) {
    const achado = valor
    //    ^?
    if (typeof achado.peso === 'number') return achado.peso
  }
  return null
}

console.log(pesoDe({ peso: 4 }), pesoDe({ peso: 'quatro' }), pesoDe(7))
```

O resultado:

```text saída
const achado: object & Record<"peso", unknown>
4 null null
```

Cada pergunta acrescentou um pedaço: é objeto, não é nulo, tem `peso`, e o peso é número.

## Ter o campo não é ter valor

```ts valor.ts
const caixa: { nota?: string } = { nota: undefined }

console.log('nota' in caixa, caixa.nota !== undefined)
```

O resultado:

```text saída
true false
```

O `in` olha se o **nome** existe, mesmo com `undefined` dentro. Para saber se há um valor, compare o valor.

## O campo opcional confunde

```ts opcional.ts
type Mala = { codigo: string; rodinhas?: number }
type Caixote = { codigo: string; pregos: number }

function ver(volume: Mala | Caixote) {
  if ('rodinhas' in volume) return 'mala'
  const resto = volume
  //    ^?
  return resto.codigo
}

console.log(ver({ codigo: 'M1' }))
```

O resultado:

```text saída
const resto: Caixote | Mala
M1
```

Como a mala pode vir **sem** rodinhas, o "não" não prova que é caixote. O conferente manteve as duas.

## Só em objetos

```ts texto.ts
const valor: unknown = 'A1'

try {
  console.log('length' in (valor as object))
} catch (erro) {
  console.log((erro as Error).message)
}
```

O resultado:

```text saída
Cannot use 'in' operator to search for 'length' in A1
```

Sem o `as`, o conferente teria impedido. Por isso o `typeof valor === 'object' && valor !== null` vem sempre antes.

## in ou um campo que identifica?

| | `'rodinhas' in volume` | `volume.tipo === 'mala'` |
| --- | --- | --- |
| Precisa de um campo a mais | Não | Sim |
| Sobrevive a mudanças | Se o caixote ganhar rodinhas, quebra | Sim |
| Funciona em `switch` | Não | Sim |
| Bom para | Tipos que você não controla | Tipos seus |

> [!atencao] Objetos podem trazer campos extras
>
> Pela tipagem estrutural, um caixote pode chegar com `rodinhas` sobrando, e o `in` diria "mala". Em tipos seus, ponha um campo `tipo` e durma tranquilo.
