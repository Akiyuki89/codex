> [!definicao]
>
> **Apagamento de tipos** é o que acontece no fim da compilação: toda anotação é retirada. O programa que roda no navegador ou no Node.js é JavaScript comum. Ele não sabe que um dia houve tipos.

> [!analogia] Etiqueta de conferência
>
> A etiqueta do depósito serve para quem está **dentro** do galpão. Na porta de saída, o conferente a arranca, porque o cliente comprou o livro, e não o papel. Se na casa do cliente alguém perguntar "qual era a etiqueta?", ninguém saberá responder.

```animacao
etiqueta-arrancada-na-saida-ts
```

## Antes e depois

Um arquivo com vários tipos:

```ts etiquetado.ts
interface Caixa {
  peso: number
  destino: string
}

type Frete = number

export function calcular(caixa: Caixa): Frete {
  const taxa: number = caixa.peso * 3
  return taxa
}
```

Depois de compilar com `npx tsc etiquetado.ts`, nasce o arquivo `etiquetado.js`:

```text saída
export function calcular(caixa) {
    const taxa = caixa.peso * 3;
    return taxa;
}
```

A `interface` e o `type` desapareceram por inteiro. Das funções, sobrou só a lógica.

## O que isso quer dizer na prática

**1. Não dá para perguntar o tipo ao programa.** A interface não existe mais na hora de rodar:

```ts pergunta.ts
interface Caixa { peso: number }

const coisa: unknown = { peso: 2 }

if (coisa instanceof Caixa) {
  console.log('é uma caixa')
}
```

O resultado:

```text saída
pergunta.ts:5:22 - error TS2693: 'Caixa' only refers to a type, but is being used as a value here.

5 if (coisa instanceof Caixa) {
                       ~~~~~
```

A mensagem diz: "`Caixa` é só um tipo e foi usada aqui como se fosse um valor". A saída é perguntar por algo que **existe**, como um campo:

```ts campo.ts
const coisa: unknown = { peso: 2 }

if (typeof coisa === 'object' && coisa !== null && 'peso' in coisa) {
  console.log('tem peso:', coisa.peso)
}
```

O resultado:

```text saída
tem peso: 2
```

**2. Anotar não converte.** Aqui a etiqueta diz número, mas o valor continua sendo texto:

```ts mentira.ts
const digitado: any = '5'
const peso: number = digitado

console.log(peso + 1)
console.log(typeof peso)
```

O resultado:

```text saída
51
string
```

O `any` quer dizer "qualquer coisa" e fez o conferente fechar os olhos. O `+` colou os textos. Para converter de verdade, é preciso chamar `Number(digitado)`.

**3. Os tipos não pesam.** Mil interfaces ou nenhuma: o arquivo final tem o mesmo tamanho, e o programa, a mesma velocidade.

## As exceções que deixam rastro

| Você escreve | Sobra no JavaScript? |
| --- | --- |
| `interface`, `type`, anotações, `as` | Nada |
| `import type` | Nada |
| `class` | Sim, porque classe é JavaScript |
| `enum` | Sim, vira um objeto |

Por isso `instanceof` funciona com uma classe e não com uma interface.

> [!atencao] Não confie no tipo do que veio de fora
>
> Uma resposta da internet chega como dados crus. Escrever `const pedido: Pedido = await resposta.json()` não confere nada. A etiqueta foi colada sem abrir a caixa.
