> [!definicao]
>
> **Sobrecarga** é declarar mais de uma assinatura para a mesma função. Serve para dizer: "se entrar **isto**, sai **aquilo**; se entrar **outra coisa**, sai **outra**". O código que roda é um só.

> [!analogia] O balcão com duas placas
>
> O mesmo balcão atende dois pedidos. Placa 1: "traga um **código**, leve **uma caixa**". Placa 2: "traga uma **lista** de códigos, leve **várias caixas**". Atrás do balcão há uma pessoa só. As placas servem para quem chega saber, antes, o que vai receber.

```animacao
balcao-com-duas-placas-ts
```

## O problema

Uma função que aceita um código ou vários. Com uma união, o resultado fica incerto:

```ts incerto.ts
type Caixa = { codigo: string }

function buscar(codigo: string | string[]): Caixa | Caixa[] {
  if (Array.isArray(codigo)) return codigo.map((c) => ({ codigo: c }))
  return { codigo }
}

const caixa = buscar('A1')
//    ^?
console.log(caixa.codigo)
```

O resultado:

```text saída
const caixa: Caixa[] | Caixa
incerto.ts:10:19 - error TS2339: Property 'codigo' does not exist on type 'Caixa[] | Caixa'.
  Property 'codigo' does not exist on type 'Caixa[]'.

10 console.log(caixa.codigo)
                     ~~~~~~
```

Você **sabe** que mandou um código só. Mas o tipo diz "uma caixa ou várias", e quem chama é obrigado a conferir à toa.

## Com as duas placas

```ts placas.ts
type Caixa = { codigo: string }

function buscar(codigo: string): Caixa
function buscar(codigos: string[]): Caixa[]
function buscar(entrada: string | string[]): Caixa | Caixa[] {
  if (Array.isArray(entrada)) return entrada.map((codigo) => ({ codigo }))
  return { codigo: entrada }
}

const uma = buscar('A1')
//    ^?
const varias = buscar(['B2', 'C3'])
//    ^?

console.log(uma.codigo, varias.length)
```

O resultado:

```text saída
const uma: Caixa
const varias: Caixa[]
A1 2
```

As duas primeiras linhas são **placas**: só anunciam, não têm corpo. A terceira é a função de verdade.

O editor mostra as duas opções a quem digita `buscar(`:

```text saída
buscar(codigo: string): Caixa
buscar(codigos: string[]): Caixa[]
```

## Você já usa

O navegador está cheio delas. `document.createElement('input')` devolve um campo, e `createElement('a')` devolve um link, porque há uma placa para cada nome de tag:

```ts pagina.ts
const campo = document.createElement('input')
//    ^?
const link = document.createElement('a')
//    ^?
```

O resultado:

```text saída
const campo: HTMLInputElement
const link: HTMLAnchorElement
```

## Não é como em Java

Em Java e C#, cada assinatura tem **o seu código**. Aqui, não: as placas somem na compilação, e sobra uma função.

| | Java e C# | TypeScript |
| --- | --- | --- |
| Várias assinaturas | Sim | Sim |
| Um corpo para cada | Sim | Não, um só |
| Quem escolhe | O compilador | Você, com `if` no corpo |

> [!atencao] Nem toda variação pede sobrecarga
>
> Se o retorno é **o mesmo** nos dois casos, uma união no parâmetro resolve com uma linha. A sobrecarga compensa quando o tipo que **sai** depende do que entra.
