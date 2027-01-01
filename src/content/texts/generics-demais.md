> [!definicao]
>
> Um generic tem custo: mais símbolos para ler e mensagens de erro mais compridas. Ele vale a pena quando **liga dois lugares**. Quando não liga, é enfeite, e um tipo comum faz o mesmo.

> [!analogia] O formulário com campos à toa
>
> Alguém achou bonito pôr dez campos em branco no formulário do galpão. O cliente preenche "nome do volume: _____", e **ninguém usa** aquilo depois. Cada campo dá trabalho a quem preenche e a quem lê. O bom formulário só pergunta o que vai usar.

```animacao
campos-a-toa-ts
```

## A regra das duas vezes

Conte quantas vezes o T aparece, sem contar a declaração. **Uma só? Tire.**

```ts uma.ts
function imprimirAntes<T>(item: T): void {
  console.log(item)
}

function imprimir(item: unknown): void {
  console.log(item)
}

function contarAntes<T>(itens: T[]): number {
  return itens.length
}

function contar(itens: unknown[]): number {
  return itens.length
}

imprimirAntes('A1')
imprimir('A1')
console.log(contarAntes([1, 2]), contar([1, 2]))
```

O resultado:

```text saída
A1
A1
2 2
```

Quem chama não nota diferença nenhuma. Quem lê, agradece.

## O T que só aparece na saída

```ts disfarce.ts
function buscar<T>(texto: string): T {
  return JSON.parse(texto)
}

const caixa = buscar<{ peso: number }>('{"codigo":"A1"}')
console.log(caixa.peso.toFixed(1))
```

O resultado:

```text saída
TypeError: Cannot read properties of undefined (reading 'toFixed')
```

O conferente aprovou. Mas ninguém conferiu nada: quem chamou **declarou** o tipo que quis. Devolver `unknown` seria honesto, e receber uma função que confere seria melhor ainda.

## O limite que já diz tudo

```ts limite.ts
function somarAntes<T extends { peso: number }>(itens: T[]): number {
  return itens.reduce((soma, item) => soma + item.peso, 0)
}

function somar(itens: { peso: number }[]): number {
  return itens.reduce((soma, item) => soma + item.peso, 0)
}

const caixas = [{ codigo: 'A1', peso: 4 }, { codigo: 'B2', peso: 9 }]
console.log(somarAntes(caixas), somar(caixas))
```

O resultado:

```text saída
13 13
```

A tipagem estrutural já aceita objetos com campos a mais. O T não trouxe nada.

## Quando o T faz falta

| Situação | Generic? |
| --- | --- |
| Devolvo **o mesmo** item que recebi | Sim |
| Dois parâmetros precisam combinar | Sim |
| Guardo agora e devolvo depois | Sim |
| Só leio um campo | Não |
| Só imprimo, conto ou jogo fora | Não |
| São sempre dois ou três tipos conhecidos | Não: use uma união |

## Sinais de exagero

**Hora de parar**

```fluxo
Quem usa precisa escrever os tipos à mão | A descoberta automática não funciona
O erro ocupa vinte linhas | Ninguém vai ler
Você precisa de as dentro da função | O tipo promete mais do que o código faz
Um colega pergunta "o que é esse T?" | Troque o nome ou a ideia
```

Duas funções comuns, com nomes claros, podem ser melhores que uma genérica com quatro parâmetros.

> [!nao] O eslint ajuda
>
> O typescript-eslint tem a regra `no-unnecessary-type-parameters`, que aponta o T usado uma vez só.

> [!atencao] Código de biblioteca é outro jogo
>
> Bibliotecas usam tipos complicados para que **quem usa** escreva pouco. No código do dia a dia, você paga o custo e raramente colhe o ganho.
