> [!definicao]
>
> Um **type alias** é um apelido para um tipo. Você escreve `type Caixa = { ... }` uma vez e usa `Caixa` em todos os lugares. `type` não cria nada que exista com o programa rodando.

> [!analogia] O carimbo
>
> Escrever à mão "frágil, este lado para cima, não empilhar" em cada caixa cansa e gera erro. O Téo mandou fazer um **carimbo** com essa frase. O carimbo não muda o significado. Só evita repetir, e, quando a frase mudar, troca-se em um lugar.

```animacao
carimbo-com-nome-ts
```

## Sem apelido, com apelido

```ts repetido.ts
function pesar(caixa: { codigo: string; peso: number }) {
  return caixa.peso
}

function etiquetar(caixa: { codigo: string; peso: number }) {
  return caixa.codigo
}
```

```ts apelido.ts
type Caixa = { codigo: string; peso: number }

function pesar(caixa: Caixa) {
  return caixa.peso
}

function etiquetar(caixa: Caixa) {
  return caixa.codigo
}

const caixa: Caixa = { codigo: 'A1', peso: 4 }
console.log(etiquetar(caixa), pesar(caixa))
```

O resultado:

```text saída
A1 4
```

Precisa de um campo novo? Muda em uma linha.

## Um apelido para qualquer coisa

```ts varios.ts
type Quilos = number
type Zona = 'norte' | 'sul'
type Medida = [largura: number, altura: number]
type Calculo = (peso: Quilos, zona: Zona) => number
type Volume = { codigo: string } & { medida: Medida }

const frete: Calculo = (peso, zona) => peso * (zona === 'norte' ? 5 : 3)
const volume: Volume = { codigo: 'V9', medida: [30, 20] }

console.log(frete(2, 'norte'), volume.medida[0])
```

O resultado:

```text saída
10 30
```

Esse é o ponto forte do `type`. A `interface`, que você verá a seguir, só descreve objetos e funções.

## Apelido não é tipo novo

```ts apenas.ts
type Quilos = number
type Reais = number

const peso: Quilos = 4
const preco: Reais = peso

console.log(preco)
```

O resultado:

```text saída
4
```

Quilos viraram reais, e ninguém reclamou. Para o conferente, os dois são `number`. O apelido ajuda **quem lê**. Para impedir a troca, há uma técnica chamada tipo com marca.

## Apelido com espaço em branco

Um apelido pode receber outro tipo entre `< >`:

```ts caixa-de.ts
type CaixaDe<Conteudo> = { conteudo: Conteudo; lacrada: boolean }

const livros: CaixaDe<string[]> = { conteudo: ['Vidas Secas'], lacrada: true }
console.log(livros.conteudo.length)
```

O resultado:

```text saída
1
```

Isso é um generic, e tem um módulo inteiro mais à frente.

## Bons nomes

| Evite | Prefira | Por quê |
| --- | --- | --- |
| `TCaixa`, `ICaixa` | `Caixa` | A letra na frente não informa nada |
| `Dados`, `Info` | `Remessa`, `Endereco` | Diz do que se trata |
| `caixa` | `Caixa` | Maiúscula separa tipo de variável |
| `StringOuNumber` | `Codigo` | Nomeie o papel, e não a receita |

## Onde guardar

Se só um arquivo usa o tipo, deixe nele. Se vários usam, exporte com `export type Caixa = ...` e importe com `import type { Caixa } from './caixa.js'`. Evite um arquivo gigante chamado `types.ts` com tudo do projeto: ninguém acha nada, e tudo parece ligado a tudo.

> [!atencao] Um nome para cada ideia, e não para cada linha
>
> `type Nome = string` raramente ajuda. Crie um apelido quando o tipo se **repete** ou quando o nome explica algo que o formato não diz.
