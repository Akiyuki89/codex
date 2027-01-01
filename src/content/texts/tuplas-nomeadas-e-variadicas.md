> [!definicao]
>
> Uma tupla pode ter **nomes** nas posições, posições **opcionais** e um trecho de **tamanho livre**. Esse último caso se chama tupla **variádica**, que quer dizer "de quantidade variável".

> [!analogia] Vãos com nome e o vão que estica
>
> As divisórias da caixa ganharam plaquinhas: "caneca", "pires". O último vão tem uma plaquinha com interrogação: "**talvez** uma colher". E existe uma caixa especial, com o **meio sanfonado**: a primeira posição é sempre a nota, a última é sempre o lacre, e no meio cabem quantos livros vierem.

```animacao
vao-que-estica-ts
```

## Nomes que explicam

```ts nomes.ts
type Rota = [origem: string, destino: string, km?: number]

const curta: Rota = ['Recife', 'Olinda']
const longa: Rota = ['Recife', 'Natal', 290]

function mostrar([origem, destino, km]: Rota) {
  return `${origem} até ${destino}: ${km ?? 'distância desconhecida'}`
}

console.log(mostrar(curta))
console.log(mostrar(longa))
```

O resultado:

```text saída
Recife até Olinda: distância desconhecida
Recife até Natal: 290
```

O nome é só um **comentário oficial**. Não existe `rota.origem`; o acesso continua sendo `rota[0]`. A vantagem aparece no editor e nas mensagens.

O `km?` pode faltar, e por isso o tipo dele inclui `undefined`. Uma posição opcional só pode vir depois das obrigatórias.

## O trecho que estica

Os três pontinhos aceitam zero ou mais itens daquele tipo:

```ts lote.ts
type Lote = [nota: number, ...caixas: string[], lacre: string]

const pequeno: Lote = [101, 'lacre-A']
const grande: Lote = [102, 'livros', 'canecas', 'vidro', 'lacre-B']

const [nota, ...resto] = grande
//            ^?
console.log(nota, resto)
```

O resultado:

```text saída
102 [ 'livros', 'canecas', 'vidro', 'lacre-B' ]
```

O começo é sempre um número, o fim é sempre o lacre. Se faltar a nota:

```ts sem-nota.ts
type Lote = [nota: number, ...caixas: string[], lacre: string]

const errado: Lote = ['livros', 'lacre-C']
```

O resultado:

```text saída
sem-nota.ts:3:23 - error TS2322: Type 'string' is not assignable to type 'number'.

3 const errado: Lote = ['livros', 'lacre-C']
                        ~~~~~~~~
```

## Montar uma tupla com outra

Os três pontinhos também **despejam** uma tupla dentro de outra:

```ts montar.ts
type Endereco = [rua: string, numero: number]
type Entrega = [cliente: string, ...Endereco, urgente: boolean]

const entrega: Entrega = ['Lia', 'Rua da Aurora', 120, true]
//    ^?
```

O resultado:

```text saída
const entrega: [cliente: string, rua: string, numero: number, urgente: boolean]
```

O editor já mostra os quatro itens desdobrados, com os nomes.

## Onde isso ajuda de verdade

Funções que recebem "os mesmos argumentos de outra, e mais um". Aqui, `comAviso` aceita qualquer função e devolve outra com a mesma lista de argumentos:

```ts aviso.ts
function comAviso<Args extends unknown[], R>(nome: string, funcao: (...args: Args) => R) {
  return (...args: Args): R => {
    console.log('chamando', nome)
    return funcao(...args)
  }
}

const somar = comAviso('somar', (peso: number, extra: number) => peso + extra)
//    ^?
console.log(somar(3, 4))
```

O resultado:

```text saída
const somar: (peso: number, extra: number) => number
chamando somar
7
```

`Args` é uma tupla com os tipos dos argumentos. Os sinais `< >` são generics, um módulo adiante. Por ora, repare no resultado: `somar` continua pedindo dois números.

| Escrita | Lê-se |
| --- | --- |
| `[a: string, b: number]` | Dois itens, com nome |
| `[string, number?]` | O segundo pode faltar |
| `[string, ...number[]]` | Um texto e depois quantos números vierem |
| `[...A, ...B]` | Tudo de A, depois tudo de B |

> [!atencao] Só um trecho livre por tupla
>
> `[...string[], ...number[]]` é recusado: com dois trechos que esticam, não haveria como saber onde um acaba e o outro começa.
