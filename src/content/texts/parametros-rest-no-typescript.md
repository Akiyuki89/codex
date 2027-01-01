> [!definicao]
>
> Um **parâmetro rest** ("resto") recebe todos os argumentos que sobrarem, juntos em uma lista. Escreve-se com três pontinhos antes do nome, e só pode ser o **último**: `(destino: string, ...pesos: number[])`.

> [!analogia] A esteira sem fim
>
> O formulário tem um campo "destino" e, embaixo, uma **esteira** que aceita quantas caixas vierem: nenhuma, três, trinta. Quem está do outro lado recebe o destino e **uma pilha** com todas as caixas. A esteira fica sempre no fim: depois dela não há mais nada.

```animacao
esteira-de-sobras-ts
```

## Quantos vierem

```ts somar.ts
function despachar(destino: string, ...pesos: number[]) {
  const total = pesos.reduce((soma, peso) => soma + peso, 0)
  return `${destino}: ${pesos.length} caixas, ${total} kg`
}

console.log(despachar('Recife', 4, 9, 2))
console.log(despachar('Natal'))
```

O resultado:

```text saída
Recife: 3 caixas, 15 kg
Natal: 0 caixas, 0 kg
```

Dentro da função, `pesos` é uma lista comum. Sem nenhum argumento extra, ela vem **vazia**, e não `undefined`.

O tipo é sempre uma lista. `...pesos: number` é erro:

```ts tipo.ts
function despachar(...pesos: number) {}
```

O resultado:

```text saída
tipo.ts:1:20 - error TS2370: A rest parameter must be of an array type.

1 function despachar(...pesos: number) {}
                     ~~~~~~~~~~~~~~~~
```

## O outro lado: espalhar

Os mesmos três pontinhos, na **chamada**, fazem o contrário: abrem uma lista em argumentos.

```ts espalhar.ts
function rotular(codigo: string, peso: number) {
  return `${codigo}: ${peso} kg`
}

const dados = ['A1', 4]
rotular(...dados)
```

O resultado:

```text saída
espalhar.ts:6:9 - error TS2556: A spread argument must either have a tuple type or be passed to a rest parameter.

6 rotular(...dados)
          ~~~~~~~~
```

Esta mensagem assusta. Traduzindo: "não sei **quantos** itens há em `dados` nem a **ordem** dos tipos". A lista foi deduzida como "textos ou números, quantos vierem".

Diga que o tamanho é fixo:

```ts certo.ts
function rotular(codigo: string, peso: number) {
  return `${codigo}: ${peso} kg`
}

const dados: [string, number] = ['A1', 4]
console.log(rotular(...dados))

const fixos = ['B2', 7] as const
console.log(rotular(...fixos))
```

O resultado:

```text saída
A1: 4 kg
B2: 7 kg
```

Para uma função que **já aceita** quantos vierem, como `Math.max`, a lista comum serve: `Math.max(...pesos)`.

## Rest com tupla

O rest também aceita uma tupla, para descrever grupos de argumentos que andam juntos:

```ts grupos.ts
type Aviso = [tipo: 'texto', mensagem: string] | [tipo: 'peso', valor: number, unidade: string]

function avisar(...aviso: Aviso) {
  if (aviso[0] === 'texto') return aviso[1].toUpperCase()

  return aviso[1].toFixed(1) + aviso[2]
}

console.log(avisar('texto', 'doca livre'))
console.log(avisar('peso', 4, 'kg'))
```

O resultado:

```text saída
DOCA LIVRE
4.0kg
```

Com `'texto'` vai uma mensagem; com `'peso'` vão um número e uma unidade. Misturar é recusado. O editor mostra as duas formas de chamar.

## Rest, spread, resto

| Onde aparece | O que faz |
| --- | --- |
| `function f(...pesos: number[])` | Junta argumentos em uma lista |
| `f(...pesos)` | Abre a lista em argumentos |
| `const [a, ...outros] = lista` | Junta o que sobrou |
| `{ ...caixa, peso: 5 }` | Copia os campos |

São os mesmos três pontinhos. Onde se **recebe**, eles juntam. Onde se **entrega**, eles abrem.

> [!atencao] Lista ou rest?
>
> Se quem chama já tem uma lista na mão, receba uma lista: `despachar(destino, pesos)`. O rest é agradável quando se digita os valores na chamada. Listas com centenas de milhares de itens espalhadas em uma chamada podem estourar o limite do JavaScript.
