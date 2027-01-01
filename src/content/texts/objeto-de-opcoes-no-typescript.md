> [!definicao]
>
> Um **objeto de opções** junta vários parâmetros em um só objeto. Em vez de `enviar('A1', 4, true, false, 'Recife')`, escreve-se `enviar({ codigo: 'A1', peso: 4, urgente: true })`. É o jeito do JavaScript de ter **parâmetros com nome**.

> [!analogia] Fila ou formulário
>
> No primeiro balcão, você diz tudo em ordem: "A1, quatro, sim, não, Recife". Trocou a ordem do "sim" e do "não"? A caixa vai sem seguro e por via urgente. No segundo balcão, há um **formulário**: "urgente: sim. seguro: não." Não importa em que ordem você preenche.

```animacao
fila-ou-formulario-ts
```

## A fila que engana

```ts fila.ts
function enviar(codigo: string, urgente: boolean, seguro: boolean, recibo: boolean) {
  return { codigo, urgente, seguro, recibo }
}

console.log(enviar('A1', true, false, true))
```

O resultado:

```text saída
{ codigo: 'A1', urgente: true, seguro: false, recibo: true }
```

Quem lê a chamada não sabe o que é cada `true`. E trocar dois deles de lugar não dá erro nenhum: os três são `boolean`.

## O formulário

```ts formulario.ts
type Envio = {
  codigo: string
  destino: string
  urgente?: boolean
  copias?: number
}

function enviar({ codigo, destino, urgente = false, copias = 1 }: Envio) {
  const via = urgente ? 'urgente' : 'comum'
  return `${codigo} para ${destino}, via ${via}, ${copias} cópia(s)`
}

console.log(enviar({ codigo: 'A1', destino: 'Recife' }))
console.log(enviar({ destino: 'Natal', codigo: 'B2', urgente: true }))
```

O resultado:

```text saída
A1 para Recife, via comum, 1 cópia(s)
B2 para Natal, via urgente, 1 cópia(s)
```

Os obrigatórios não têm `?`. Os outros têm `?` no tipo e a reserva na abertura. Um nome digitado errado é acusado:

```ts digitacao.ts
type Envio = { codigo: string; urgente?: boolean }

const enviar = (envio: Envio) => envio.codigo

enviar({ codigo: 'A1', urgnte: true })
```

O resultado:

```text saída
digitacao.ts:5:24 - error TS2561: Object literal may only specify known properties, but 'urgnte' does not exist in type 'Envio'. Did you mean to write 'urgente'?

5 enviar({ codigo: 'A1', urgnte: true })
                         ~~~~~~
```

## Todas as opções dispensáveis

Se nada é obrigatório, dê uma reserva para o objeto inteiro:

```ts tudo.ts
type Filtro = { zona?: string; limite?: number }

function listar({ zona = 'todas', limite = 10 }: Filtro = {}) {
  return `${limite} caixas, zona ${zona}`
}

console.log(listar())
console.log(listar({ limite: 3 }))
```

O resultado:

```text saída
10 caixas, zona todas
3 caixas, zona todas
```

Sem o `= {}`, chamar `listar()` tentaria abrir um objeto que não existe.

## Mistura que funciona bem

O que é essencial vai primeiro, solto. O resto vai no objeto: `buscar('A1', { tentativas: 3 })`. É o formato do `fetch(url, opcoes)` e de muitas bibliotecas.

| Quantos parâmetros | Sugestão |
| --- | --- |
| 1 ou 2, sentido óbvio | Soltos |
| 2 do mesmo tipo, fáceis de trocar | Objeto |
| 3 ou mais | Objeto |
| 1 principal e vários ajustes | Um solto e um objeto |

## Opções que dependem uma da outra

"Se pedir seguro, tem de dizer o valor." Com campos opcionais, dá para pedir um e esquecer o outro. Uma união resolve:

```ts dependem.ts
type Envio =
  | { codigo: string; seguro: false }
  | { codigo: string; seguro: true; valor: number }

const enviar = (envio: Envio) => envio.codigo

enviar({ codigo: 'A1', seguro: false })
enviar({ codigo: 'B2', seguro: true })
```

O resultado:

```text saída
dependem.ts:8:8 - error TS2345: Argument of type '{ codigo: string; seguro: true; }' is not assignable to parameter of type 'Envio'.
  Property 'valor' is missing in type '{ codigo: string; seguro: true; }' but required in type '{ codigo: string; seguro: true; valor: number; }'.

8 enviar({ codigo: 'B2', seguro: true })
         ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

  dependem.ts:3:37 - 'valor' is declared here.
    3   | { codigo: string; seguro: true; valor: number }
                                          ~~~~~
```

> [!atencao] Um objeto por função
>
> Não crie um `Opcoes` gigante usado por dez funções, com tudo opcional. Cada função recebe só o que usa. Se duas precisam do mesmo pedaço, dê nome **ao pedaço**.
