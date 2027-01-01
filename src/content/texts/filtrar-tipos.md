> [!definicao]
>
> Um tipo condicional que responde **`never`** para alguns membros funciona como uma **peneira**: `never` some de qualquer união. Com essa ideia se fazem o **`Exclude`** (tirar) e o **`Extract`** (ficar com).

> [!analogia] A peneira e a mão
>
> A Lia tem uma caixa com parafusos, pregos e botões. Com a **peneira**, ela joga fora os botões e fica com o resto. Com a **mão**, ela pega só os parafusos e deixa o resto. O movimento é o mesmo, item por item. Muda só **quem vai para o lixo**.

```animacao
peneira-ou-mao-ts
```

## Por dentro

```ts dentro.ts
type Tirar<T, Fora> = T extends Fora ? never : T
type Ficar<T, Dentro> = T extends Dentro ? T : never

type Zona = 'norte' | 'sul' | 'leste'

type SemLeste = Tirar<Zona, 'leste'>
//   ^?
type SoNorte = Ficar<Zona, 'norte' | 'oeste'>
//   ^?
```

O resultado:

```text saída
type SemLeste = "norte" | "sul"
type SoNorte = "norte"
```

São exatamente as definições de `Exclude` e `Extract`, que já vêm prontas. Repare que são iguais, com as respostas **trocadas**.

**Tirar leste de norte, sul, leste**

```fluxo
norte cabe em leste? | Não: fica norte
sul cabe em leste? | Não: fica sul
leste cabe em leste? | Sim: vira never
norte, sul e never | O never some
```

## Filtrar por tipo, e não por nome

```ts portipo.ts
type Misto = string | number | (() => void) | string[] | null

type SemFuncoes = Exclude<Misto, (...args: never[]) => unknown>
//   ^?
type SoListas = Extract<Misto, readonly unknown[]>
//   ^?
```

O resultado:

```text saída
type SemFuncoes = string | number | string[] | null
type SoListas = string[]
```

## Pegar uma variante

O uso mais valioso. Você tem uma união discriminada e quer **uma** das formas:

```ts variante.ts
type Evento =
  | { tipo: 'pesou'; quilos: number }
  | { tipo: 'saiu'; placa: string }
  | { tipo: 'voltou'; placa: string; motivo: string }

type Saiu = Extract<Evento, { tipo: 'saiu' }>
//   ^?
type ComPlaca = Extract<Evento, { placa: string }>
//   ^?

type EventoDe<Tipo extends Evento['tipo']> = Extract<Evento, { tipo: Tipo }>

function aoVoltar(evento: EventoDe<'voltou'>) {
  return evento.motivo
}

console.log(aoVoltar({ tipo: 'voltou', placa: 'ABC1D23', motivo: 'endereço fechado' }))
```

O resultado:

```text saída
type Saiu = {
    tipo: 'saiu';
    placa: string;
}
type ComPlaca = {
    tipo: 'saiu';
    placa: string;
} | {
    tipo: 'voltou';
    placa: string;
    motivo: string;
}
endereço fechado
```

Não foi preciso dar nome a cada variante: elas são **procuradas** na união.

## Exclude não avisa erro de digitação

```ts digitou.ts
type Zona = 'norte' | 'sul' | 'leste'

type SemLeste = Exclude<Zona, 'lest'>
//   ^?

type TirarCerto<T, Fora extends T> = Exclude<T, Fora>
type Certo = TirarCerto<Zona, 'lest'>
```

O resultado:

```text saída
type SemLeste = "leste" | "norte" | "sul"
digitou.ts:7:31 - error TS2344: Type '"lest"' does not satisfy the constraint 'Zona'.

7 type Certo = TirarCerto<Zona, 'lest'>
                                ~~~~~~
```

A primeira não tirou nada e ficou calada. A versão com `extends T` cobra que o nome exista.

## Não confunda

| Ferramenta | Trabalha sobre | Exemplo |
| --- | --- | --- |
| `Exclude` | Membros de uma **união** | `Exclude<Zona, 'sul'>` |
| `Omit` | Campos de um **objeto** | `Omit<Caixa, 'peso'>` |
| `Extract` | Membros de uma união | `Extract<Evento, { tipo: 'saiu' }>` |
| `Pick` | Campos de um objeto | `Pick<Caixa, 'peso'>` |

> [!atencao] Extract compara por formato
>
> `Extract<Evento, { placa: string }>` pega **todas** as variantes que têm placa. Se você quer uma só, filtre pelo campo que identifica.
