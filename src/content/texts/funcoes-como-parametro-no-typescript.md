> [!definicao]
>
> Um **callback** é uma função que você entrega a outra função, para ela chamar na hora certa. No TypeScript, o parâmetro que recebe o callback ganha um **tipo de função**.

> [!analogia] "Quando chegar, faça isto"
>
> O Téo diz ao porteiro: "quando a caixa da Lia chegar, **ligue para este número**". O porteiro não sabe o que será dito na ligação. Só sabe **quando** ligar e **o que informar**: o código e a hora. O combinado sobre a ligação é o tipo do callback.

```animacao
quando-chegar-ligue-ts
```

## Receber uma função

```ts receber.ts
function receber(codigos: string[], aoChegar: (codigo: string, posicao: number) => void) {
  codigos.forEach((codigo, i) => aoChegar(codigo, i + 1))
}

receber(['A1', 'B2'], (codigo, posicao) => {
  console.log(`${posicao}º: ${codigo}`)
})
```

O resultado:

```text saída
1º: A1
2º: B2
```

Na chamada, nenhuma anotação. O TypeScript já sabe que `codigo` é texto e `posicao` é número, porque a assinatura de `receber` contou.

## Um callback que responde

Quando a função **usa** a resposta, diga o que espera:

```ts escolher.ts
type Caixa = { codigo: string; peso: number }

function escolher(caixas: Caixa[], serve: (caixa: Caixa) => boolean): Caixa[] {
  const escolhidas: Caixa[] = []

  for (const caixa of caixas) {
    if (serve(caixa)) escolhidas.push(caixa)
  }

  return escolhidas
}

const caixas = [
  { codigo: 'A1', peso: 4 },
  { codigo: 'B2', peso: 40 },
]

console.log(escolher(caixas, (caixa) => caixa.peso > 30))
```

O resultado:

```text saída
[ { codigo: 'B2', peso: 40 } ]
```

Uma resposta do tipo errado é recusada:

```ts resposta.ts
function escolher(pesos: number[], serve: (peso: number) => boolean) {
  return pesos.filter(serve)
}

escolher([4, 40], (peso) => peso - 30)
```

O resultado:

```text saída
resposta.ts:5:29 - error TS2322: Type 'number' is not assignable to type 'boolean'.

5 escolher([4, 40], (peso) => peso - 30)
                              ~~~~~~~~~

  resposta.ts:1:43 - The expected type comes from the return type of this signature.
    1 function escolher(pesos: number[], serve: (peso: number) => boolean) {
                                                ~~~~~~~~~~~~~~~~~~~~~~~~~
```

## Callback opcional

```ts opcional.ts
function carregar(caixas: number, aoTerminar?: (total: number) => void) {
  aoTerminar?.(caixas)
  return caixas
}

carregar(3)
carregar(5, (total) => console.log('carregadas:', total))
```

O resultado:

```text saída
carregadas: 5
```

O `?.()` só chama se alguém mandou a função.

## Não perca a informação

Se o callback transforma um valor, um **generic** mantém o tipo do resultado:

```ts transformar.ts
function transformar<E, S>(lista: E[], mudar: (item: E) => S): S[] {
  return lista.map(mudar)
}

const tamanhos = transformar(['livros', 'vidro'], (nome) => nome.length)
//    ^?
console.log(tamanhos)
```

O resultado:

```text saída
const tamanhos: number[]
[ 6, 5 ]
```

Entrou texto, saiu número, e o editor sabe disso. Generics têm um módulo próprio.

| O callback | Tipo do retorno |
| --- | --- |
| Só faz algo | `void` |
| Decide sim ou não | `boolean` |
| Compara para ordenar | `number` |
| Pode ser assíncrono | `void \| Promise<void>` |

## Passar uma função pronta

Dá para passar pelo nome, sem parênteses: `receber(codigos, registrar)`. Com parênteses, `registrar()` **chama** na hora e entrega o resultado, que não é uma função. O conferente acusa.

> [!atencao] Não marque parâmetro de callback como opcional
>
> `(codigo?: string) => void` quer dizer "**talvez** eu mande o código". Se você sempre manda, tire o `?`. Quem recebe pode ignorar o parâmetro de qualquer forma, e com o `?` ele será obrigado a conferir à toa.
