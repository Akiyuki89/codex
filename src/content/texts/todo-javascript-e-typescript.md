> [!definicao]
>
> O TypeScript é um **superconjunto** do JavaScript: contém tudo o que o JavaScript tem e mais um pouco. Na **escrita**, isso vale por completo. Na **conferência**, não: um código que o JavaScript roda pode ser reprovado pelo TypeScript.

> [!analogia] A mesma caixa, outra porta
>
> Toda caixa que entra pela porta dos fundos, sem conferência, também **passa pela porta da frente**: a largura é a mesma. Só que na porta da frente há um conferente. Ele pode dizer "esta aqui está com o endereço estranho". A caixa cabe. Mesmo assim, ele reclama.

```animacao
porta-da-frente-com-conferente-ts
```

## A escrita é toda aceita

Este arquivo não tem nenhum tipo. É JavaScript puro, salvo com o nome `.ts`:

```ts puro.ts
const cidades = ['Recife', 'Natal', 'Olinda']

for (const cidade of cidades) {
  console.log(cidade.toUpperCase())
}

const [primeira, ...outras] = cidades
console.log(primeira, outras.length)
```

O resultado:

```text saída
RECIFE
NATAL
OLINDA
Recife 2
```

Nenhum erro. Tudo o que você sabe de JavaScript continua valendo: laços, funções, objetos, módulos.

## A conferência é mais exigente

Este outro também é JavaScript válido. E roda:

```ts estranho.ts
const caixa = { peso: 2 }
caixa.destino = 'Recife'

const taxa = '5' * 2

console.log(caixa, taxa)
```

O resultado:

```text saída
{ peso: 2, destino: 'Recife' } 10
```

O JavaScript deixa criar um campo novo a qualquer hora e converte o texto `'5'` em número sem perguntar. O conferente não aceita nenhum dos dois:

```text saída
estranho.ts:2:7 - error TS2339: Property 'destino' does not exist on type '{ peso: number; }'.

2 caixa.destino = 'Recife'
        ~~~~~~~

estranho.ts:4:14 - error TS2362: The left-hand side of an arithmetic operation must be of type 'any', 'number', 'bigint' or an enum type.

4 const taxa = '5' * 2
               ~~~
```

Na primeira linha apontada, ele diz que a caixa foi criada **só com peso**. Na segunda, que a conta pede um número, e veio um texto.

## Resolver sem briga

Diga desde o começo o que a caixa pode ter, e converta o texto às claras:

```ts arrumado.ts
const caixa: { peso: number; destino?: string } = { peso: 2 }
caixa.destino = 'Recife'

const taxa = Number('5') * 2

console.log(caixa, taxa)
```

O resultado:

```text saída
{ peso: 2, destino: 'Recife' } 10
```

O `?` em `destino?` quer dizer "pode faltar".

## O que só existe no TypeScript

| Escrita | Para quê | Some no final? |
| --- | --- | --- |
| `peso: number` | Anotar um tipo | Sim |
| `type` e `interface` | Dar nome a um tipo | Sim |
| `as`, `satisfies`, `!` | Conversar com o conferente | Sim |
| `enum` | Lista de opções com nome | **Não**, vira um objeto |
| `namespace` com código dentro | Agrupar código (estilo antigo) | **Não**, vira um objeto |
| `constructor(private x)` | Criar campos no construtor | **Não**, vira código |

A maioria some. Os três últimos viram JavaScript de verdade e são exceções. Há motivos para evitá-los, e eles aparecem mais adiante na trilha.

> [!atencao] Renomear não é migrar
>
> Trocar `.js` por `.ts` faz o conferente olhar o arquivo, e só. Se aparecerem vinte erros, o programa não piorou: eles já estavam lá, em silêncio.
