> [!definicao]
>
> **`any`** ("qualquer coisa") é um tipo especial que **desliga** o conferente. Um valor `any` entra em qualquer lugar, e dá para pedir qualquer coisa a ele, mesmo o que não existe.

> [!analogia] A porta dos fundos destrancada
>
> O galpão tem um conferente atento na frente. E tem uma **porta dos fundos sem tranca**. Quem está com pressa passa por ali. Uma caixa que entra pelos fundos vai parar na esteira, encosta nas outras e, no fim do dia, ninguém sabe mais quais foram conferidas.

```animacao
porta-dos-fundos-ts
```

## Tudo passa

```ts passa.ts
const caixa: any = { peso: 4 }

caixa.voar()
caixa.peso.toUpperCase()
const destino: string = caixa

console.log(destino)
```

O resultado:

```text saída
nenhum erro
```

```text saída
TypeError: caixa.voar is not a function
```

Três absurdos em três linhas, e nenhum aviso. O programa caiu já no primeiro.

## Ele contagia

O problema maior não é a variável. É o que vem **depois** dela:

```ts contagio.ts
const resposta = JSON.parse('{"itens":[{"peso":"4"}]}')
//    ^?
const itens = resposta.itens
//    ^?
const total = itens.reduce((soma, item) => soma + item.peso, 0)
//    ^?

console.log(total)
```

O resultado:

```text saída
const resposta: any
const itens: any
const total: any
04
```

Um `any` na primeira linha, e as outras viraram `any` também. O total saiu `04`, um texto. O `strict` até reclamaria de `soma` e `item`, por estarem sem tipo, e por isso desligamos essa regra para rodar o exemplo. Mas do erro de verdade, somar um texto, ele não fala nada.

## De onde ele vem sem convite

| Origem | O que fazer |
| --- | --- |
| Parâmetro sem tipo | O `strict` acusa: escreva o tipo |
| `JSON.parse(...)` e `resposta.json()` | Guarde em uma variável `unknown` |
| Biblioteca sem tipos | Instale `@types/nome` ou declare o módulo |
| `catch (erro)` sem `strict` | Ligue `strict`: vira `unknown` |
| Alguém escreveu `any` | Pergunte o que ele queria dizer |

O `strict` acusa o `any` **implícito**, aquele que surge porque faltou uma anotação. O que você escreve com a própria mão, ele respeita.

## O que usar no lugar

```ts troca.ts
// Não sei o que é: unknown
function registrar(valor: unknown) {
  console.log(typeof valor)
}

// Tanto faz o tipo, mas preciso devolvê-lo igual: generic
function primeiro<T>(lista: T[]): T | undefined {
  return lista[0]
}

// Objeto com chaves livres: Record
const precos: Record<string, number> = { Recife: 10 }

registrar(precos)
const cidade = primeiro(['Natal', 'Olinda'])
//    ^?
console.log(cidade)
```

O resultado:

```text saída
const cidade: string | undefined
object
Natal
```

## E quando ele é aceitável?

- Em uma **migração**, como etapa, com um plano para voltar.
- Em um teste que passa um valor errado **de propósito**.
- Dentro de uma função utilitária muito genérica, se o que aparece do lado de fora é exato.

Nesses casos, deixe um comentário com o motivo.

> [!nao] Uma regra automática
>
> O typescript-eslint tem as regras `no-explicit-any` e a família `no-unsafe`, que apontam cada `any` escrito e cada lugar por onde ele se espalha.

> [!atencao] any não é "ainda não sei"
>
> Para "ainda não sei", existe `unknown`, que obriga a descobrir antes de usar. `any` quer dizer "não quero saber, e ninguém mais vai saber".
