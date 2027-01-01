> [!definicao]
>
> Cada erro do TypeScript tem um **número**. São mais de mil, mas uma dúzia aparece **todos os dias**. Conhecer esses resolve a maior parte das telas vermelhas.

> [!analogia] As multas de sempre
>
> O código de trânsito é enorme. Mas quem dirige todo dia esbarra sempre nas mesmas: velocidade, farol, estacionamento. Ninguém decora o código inteiro. Decora **essas** e sabe o que fazer com cada uma.

```animacao
as-multas-de-sempre-ts
```

## Não cabe

```ts cabe.ts
interface Caixa {
  codigo: string
  peso: number
}

let peso: number = '4'

const pesar = (caixa: Caixa) => caixa.peso
pesar('A1')

const semPeso: Caixa = { codigo: 'A1' }
const demais: Caixa = { codigo: 'A1', peso: 4, cor: 'azul' }
```

O resultado:

```text saída
cabe.ts(6,5): error TS2322: Type 'string' is not assignable to type 'number'.
cabe.ts(9,7): error TS2345: Argument of type 'string' is not assignable to parameter of type 'Caixa'.
cabe.ts(11,7): error TS2741: Property 'peso' is missing in type '{ codigo: string; }' but required in type 'Caixa'.
cabe.ts(12,48): error TS2353: Object literal may only specify known properties, and 'cor' does not exist in type 'Caixa'.
```

| Número | O que houve | O que fazer |
| --- | --- | --- |
| **2322** | Valor de um tipo guardado em lugar de outro | Converta o valor ou corrija o tipo |
| **2345** | O mesmo, em um argumento de função | Veja o que a função pede |
| **2741** | Falta um campo obrigatório | Informe ou torne opcional na interface |
| **2353** | Um campo a mais em um objeto escrito na hora | Quase sempre é nome errado |

## Não existe

```ts existe.ts
import { frete } from './fretee.js'

const caixa = { codigo: 'A1', peso: 4 }

console.log(caixa.altura)
console.log(pesso)
frete(caixa)
```

O resultado:

```text saída
existe.ts(1,23): error TS2307: Cannot find module './fretee.js' or its corresponding type declarations.
existe.ts(5,19): error TS2339: Property 'altura' does not exist on type '{ codigo: string; peso: number; }'.
existe.ts(6,13): error TS2304: Cannot find name 'pesso'.
```

| Número | O que houve | O que fazer |
| --- | --- | --- |
| **2339** | O tipo não tem esse campo | Confira o nome. Em uma união, pergunte antes qual é |
| **2304** | Nome desconhecido | Falta importar, ou faltam tipos globais |
| **2307** | Módulo não encontrado | Caminho, extensão ou pacote não instalado |

Um parente próximo é o **2551**: igual ao 2339, mas com um palpite, "você quis dizer…?".

## Pode não haver

```ts haver.ts
const caixas = [{ codigo: 'A1', peso: 4 }]

const achada = caixas.find((caixa) => caixa.peso > 9)
console.log(achada.codigo)

const campo = document.querySelector('input')
campo.focus()

function ler(valor: unknown) {
  return valor.length
}
```

O resultado:

```text saída
haver.ts(4,13): error TS18048: 'achada' is possibly 'undefined'.
haver.ts(7,1): error TS18047: 'campo' is possibly 'null'.
haver.ts(10,10): error TS18046: 'valor' is of type 'unknown'.
```

| Número | O que houve | O que fazer |
| --- | --- | --- |
| **18048** | Pode ser `undefined` | `if`, `?.` ou `??` |
| **18047** | Pode ser `null` | O mesmo |
| **18046** | É `unknown` | Pergunte o tipo antes de usar |
| **2532** | "O objeto" pode ser `undefined`, sem nome | O mesmo que 18048 |

## Diga o tipo

```ts diga.ts
function dobrar(peso) {
  return peso * 2
}

const taxas = { norte: 30, sul: 12 }

function taxa(zona: string) {
  return taxas[zona]
}
```

O resultado:

```text saída
diga.ts:1:17 - error TS7006: Parameter 'peso' implicitly has an 'any' type.

1 function dobrar(peso) {
                  ~~~~

diga.ts:8:10 - error TS7053: Element implicitly has an 'any' type because expression of type 'string' can't be used to index type '{ norte: number; sul: number; }'.
  No index signature with a parameter of type 'string' was found on type '{ norte: number; sul: number; }'.

8   return taxas[zona]
           ~~~~~~~~~~~
```

| Número | O que houve | O que fazer |
| --- | --- | --- |
| **7006** | Parâmetro sem tipo | Anote |
| **7053** | Um texto qualquer usado como chave | Troque `string` por `keyof typeof taxas` |
| **7016** | Biblioteca sem tipos | Instale o `@types` ou descreva |

## Os de configuração

| Número | O que houve |
| --- | --- |
| **5112** | Você passou um arquivo ao `tsc` em uma pasta que tem tsconfig |
| **5102** e **5108** | Uma opção que não existe mais no TypeScript 7 |
| **2591** | Falta `"node"` em `types` |
| **1484** | Falta `import type` |
| **2835** | Falta a extensão no import |

## Diante de um número novo

**Três passos**

```fluxo
Leia a última linha da mensagem | Quase sempre é o bastante
Procure pelo número, e não pela frase | TS2322, com as letras
Monte o menor exemplo que dá o mesmo erro | Metade das vezes, a resposta aparece ao montar
```

> [!atencao] O erro certo no lugar errado
>
> O número diz o que o conferente **viu**. A causa pode estar antes: uma função que devolveu `any`, um tipo escrito com o nome trocado. Passe o mouse sobre cada peça da linha e veja qual delas não é o que você pensava.
