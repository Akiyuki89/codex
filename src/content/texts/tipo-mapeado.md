> [!definicao]
>
> Um **tipo mapeado** cria um tipo novo **percorrendo os campos** de outro. É como um `for` que roda no mundo dos tipos: para **cada** campo, sai um campo, com a mudança que você quiser.

> [!analogia] A máquina que refaz etiquetas
>
> O Téo tem uma ficha com três linhas: código, peso, zona. Ele precisa de outra ficha, com as **mesmas linhas**, mas com um quadradinho de "conferido?" em cada uma. Em vez de redesenhar, passa a ficha por uma **máquina**: ela lê linha por linha e imprime cada uma com o quadradinho. Entrou uma linha nova na original? É só passar de novo.

```animacao
maquina-de-etiquetas-ts
```

## À mão, as duas se separam

```ts amao.ts
interface Caixa {
  codigo: string
  peso: number
  zona: string
}

interface Conferencia {
  codigo: boolean
  peso: boolean
}

const feita: Conferencia = { codigo: true, peso: true }
console.log(feita)
```

O resultado:

```text saída
{ codigo: true, peso: true }
```

Alguém acrescentou `zona` na caixa e não lembrou da conferência. Nenhum aviso.

## Com a máquina

```ts maquina.ts
interface Caixa {
  codigo: string
  peso: number
  zona: string
}

type Conferencia = {
  [Campo in keyof Caixa]: boolean
}

const feita: Conferencia = { codigo: true, peso: true }
```

O resultado:

```text saída
maquina.ts:11:7 - error TS2741: Property 'zona' is missing in type '{ codigo: true; peso: true; }' but required in type 'Conferencia'.

11 const feita: Conferencia = { codigo: true, peso: true }
         ~~~~~

  maquina.ts:4:3 - 'zona' is declared here.
    4   zona: string
        ~~~~
```

Agora o esquecimento é pego. Leia a linha do meio assim:

| Pedaço | Leia |
| --- | --- |
| `[Campo in ...]` | Para cada Campo em… |
| `keyof Caixa` | …os nomes dos campos de Caixa |
| `: boolean` | …crie um campo do tipo booleano |

## Usar o tipo original

Dentro do laço, `Caixa[Campo]` é o tipo que o campo **já tinha**:

```ts original.ts
interface Caixa {
  codigo: string
  peso: number
}

type Mudanca = {
  [Campo in keyof Caixa]: { antes: Caixa[Campo]; depois: Caixa[Campo] }
}

type DoPeso = Mudanca['peso']
//   ^?

const mudanca: Mudanca = {
  codigo: { antes: 'A1', depois: 'A2' },
  peso: { antes: 4, depois: 5 },
}
console.log(mudanca.peso.depois)
```

O resultado:

```text saída
type DoPeso = {
    antes: number;
    depois: number;
}
5
```

## Uma máquina para qualquer ficha

Com um generic, ela serve para todos os tipos:

```ts generico.ts
type Conferencia<T> = { [K in keyof T]: boolean }

interface Motorista {
  nome: string
  placa: string
}

type DoMotorista = Conferencia<Motorista>
//   ^?
```

O resultado:

```text saída
type DoMotorista = {
    nome: boolean;
    placa: boolean;
}
```

## Sem partir de um tipo

O laço pode percorrer **qualquer** lista de nomes, e não só os campos de um tipo:

```ts nomes.ts
type Zona = 'norte' | 'sul'

type Taxas = { [Z in Zona]: number }

const taxas: Taxas = { norte: 30, sul: 12 }
console.log(taxas.norte)
```

O resultado:

```text saída
30
```

Isso é tão comum que já existe pronto: é o `Record<Zona, number>`.

## Só com type

Um `interface` não aceita `[K in ...]`. A máquina precisa de um `type`, e a chave com `in` tem de estar sozinha: para somar outros campos, use `&`.

> [!nao] E as listas?
>
> Um tipo mapeado genérico, aplicado a uma lista ou tupla, transforma os **itens** e mantém a lista. `Conferencia<[string, number]>` vira `[boolean, boolean]`.

> [!atencao] Máquina sobre máquina fica ilegível
>
> Uma transformação por tipo, com um nome claro. Três laços embutidos numa linha só ninguém conserta depois.
