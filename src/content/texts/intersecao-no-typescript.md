> [!definicao]
>
> Uma **interseção** junta tipos com `&`, que se lê "e". `Caixa & Seguro` exige um valor que seja uma caixa **e** tenha seguro: todos os campos dos dois.

> [!analogia] A caixa com dois selos
>
> Uma caixa de vidro caro precisa do selo "**frágil**" e do selo "**com seguro**". Com um só, não embarca. Quem confere pode contar com as duas coisas: o cuidado no manuseio e o valor declarado. Cada selo acrescenta uma exigência.

```animacao
caixa-com-dois-selos-ts
```

## Somar campos

```ts seguro.ts
type Caixa = { codigo: string; peso: number }
type Seguro = { valorDeclarado: number }

type CaixaSegurada = Caixa & Seguro

const vidro: CaixaSegurada = { codigo: 'V1', peso: 8, valorDeclarado: 900 }
console.log(vidro.codigo, vidro.valorDeclarado)

const semSeguro: CaixaSegurada = { codigo: 'V2', peso: 3 }
```

O resultado:

```text saída
seguro.ts:9:7 - error TS2322: Type '{ codigo: string; peso: number; }' is not assignable to type 'CaixaSegurada'.
  Property 'valorDeclarado' is missing in type '{ codigo: string; peso: number; }' but required in type 'Seguro'.

9 const semSeguro: CaixaSegurada = { codigo: 'V2', peso: 3 }
        ~~~~~~~~~

  seguro.ts:2:17 - 'valorDeclarado' is declared here.
    2 type Seguro = { valorDeclarado: number }
                      ~~~~~~~~~~~~~~
```

Faltou o campo do segundo tipo, e a caixa foi recusada.

## União e interseção, frente a frente

| | União `A \| B` | Interseção `A & B` |
| --- | --- | --- |
| Lê-se | A **ou** B | A **e** B |
| Para criar o valor | Mais liberdade: serve um dos dois | Mais exigência: precisa dos dois |
| Para usar o valor | Só o que há em comum | Tudo dos dois |

Os dois lados se compensam: quanto mais se exige na entrada, mais se pode fazer depois.

## Acrescentar campos a qualquer coisa

Um uso comum é "o mesmo de antes, com mais uma informação":

```ts carimbo.ts
type Carimbada = { conferidaEm: string }

function carimbar<T>(volume: T): T & Carimbada {
  return { ...volume, conferidaEm: '10:30' }
}

const pronta = carimbar({ codigo: 'B7', peso: 2 })
console.log(pronta.codigo, pronta.conferidaEm)
```

O resultado:

```text saída
B7 10:30
```

O `<T>` é um generic: "o tipo que vier". O resultado é esse tipo **mais** o carimbo. O `codigo` não se perdeu.

## Peças pequenas que se combinam

```ts pecas.ts
type ComId = { id: number }
type ComDatas = { criadoEm: string; alteradoEm?: string }

type Cliente = ComId & ComDatas & { nome: string }
type Pedido = ComId & ComDatas & { clienteId: number }

const pedido: Pedido = { id: 1, criadoEm: '2027-01-05', clienteId: 9 }
console.log(Object.keys(pedido).join(', '))
```

O resultado:

```text saída
id, criadoEm, clienteId
```

Cada tipo diz só o que tem de próprio. Se `ComDatas` mudar, todos acompanham.

## Com primitivos não funciona

Nenhum valor é texto **e** número ao mesmo tempo:

```ts impossivel.ts
type Impossivel = string & number
//   ^?
```

O resultado:

```text saída
type Impossivel = never
```

`never` é o tipo que nenhum valor preenche. Se ele aparecer onde você não esperava, procure uma interseção que se contradiz.

> [!nao] Interseção ou extends?
>
> `interface CaixaSegurada extends Caixa { valorDeclarado: number }` chega ao mesmo lugar. Para objetos, o `extends` acusa conflitos de campo mais cedo. A interseção funciona com qualquer tipo, inclusive uniões e generics.

> [!atencao] O nome engana
>
> Quem lembra da matemática espera que "interseção" tenha **menos** campos. Aqui a conta é sobre os **valores**: poucos valores cumprem os dois tipos ao mesmo tempo. Por isso os que cumprem têm mais campos.
