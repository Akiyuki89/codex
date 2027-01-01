> [!definicao]
>
> **`never`** ("nunca") é um tipo que **nenhum valor** consegue preencher. Ele marca o que não pode acontecer: um ponto do código aonde não se chega, um campo impossível, uma função que não volta.

> [!analogia] A prateleira que não existe
>
> Todo volume é caixa ou envelope. O Téo separou as caixas à esquerda e os envelopes à direita. E no corredor do meio, o que sobra? **Nada**. Se um dia aparecer algo ali, é porque inventaram um tipo de volume novo e esqueceram de avisar. Esse corredor vazio é um ótimo alarme.

```animacao
corredor-sempre-vazio-ts
```

## Função que não volta

```ts falhar.ts
function falhar(mensagem: string): never {
  throw new Error(mensagem)
}

function pesoDe(texto: string): number {
  const peso = Number(texto)
  if (Number.isNaN(peso)) falhar(`Peso inválido: ${texto}`)

  return peso
}

console.log(pesoDe('4'))
```

O resultado:

```text saída
4
```

`never` é diferente de "não devolve nada". Uma função comum termina e o programa **segue**. Uma função `never` interrompe: a linha de baixo não roda. O TypeScript usa isso:

```ts sabe.ts
function falhar(mensagem: string): never {
  throw new Error(mensagem)
}

function destino(codigo: string | null) {
  if (codigo === null) falhar('Sem código')

  return codigo.toUpperCase()
}

console.log(destino('a1'))
```

O resultado:

```text saída
A1
```

Depois do `if`, ele sabe que `codigo` é texto, porque o outro caminho não volta.

## O que sobra depois de tudo

Quando todos os casos foram tratados, o resto é `never`:

```ts sobra.ts
function manusear(volume: 'caixa' | 'envelope') {
  if (volume === 'caixa') return 'empilhar'
  if (volume === 'envelope') return 'arquivar'

  const resto = volume
  //    ^?
  return resto
}
```

O resultado:

```text saída
const resto: never
```

É o corredor vazio. Dá para transformá-lo em alarme, com a **checagem de exaustividade**: se alguém acrescentar `'palete'` à lista, o resto deixa de ser `never`, e a compilação avisa.

## Ele entra em qualquer lugar

Como nunca existe um valor `never`, ele é aceito em todos os tipos. E nada é aceito nele:

| Atribuir | Pode? |
| --- | --- |
| `never` em `string` | Sim, porque nunca vai acontecer |
| `string` em `never` | Não |
| `any` em `never` | Não |

Em uma união, ele some: `string | never` é só `string`. Essa propriedade é muito usada para **filtrar** tipos.

## Quando ele aparece sem convite

**Lista vazia dentro de um objeto:**

```ts convite.ts
const estado = { fila: [] }

estado.fila.push('livros')
```

O resultado:

```text saída
convite.ts:3:18 - error TS2345: Argument of type '"livros"' is not assignable to parameter of type 'never'.

3 estado.fila.push('livros')
                   ~~~~~~~~
```

O TypeScript viu uma lista vazia e sem tipo: concluiu que nela não cabe nada. Diga o que ela guarda: `fila: [] as string[]`.

**Campo que se contradiz:** em `{ codigo: string } & { codigo: number }`, o campo vira `never`.

> [!atencao] "not assignable to type never" não é sobre o seu valor
>
> O valor está certo. O **lugar** é que ficou impossível. Passe o mouse no lugar e descubra por que ele virou `never`.
