> [!definicao]
>
> **Desestruturar** é abrir um objeto e pegar só os campos que interessam: `{ codigo, peso }`. Feito direto nos parênteses da função, o **tipo** vai depois da chave que fecha, porque ele descreve o objeto inteiro.

> [!analogia] Abrir na porta
>
> Em vez de levar a caixa fechada para dentro e abrir depois, o ajudante **abre na porta** e já pega o que precisa: o código e o peso. O resto volta na caixa. A etiqueta, porém, continua sendo **da caixa**, e não de cada coisa que ele tirou.

```animacao
abrir-na-porta-ts
```

## A escrita

```ts porta.ts
type Caixa = { codigo: string; peso: number; destino: string }

function etiquetar({ codigo, peso }: Caixa) {
  return `${codigo}: ${peso} kg`
}

console.log(etiquetar({ codigo: 'A1', peso: 4, destino: 'Recife' }))
```

O resultado:

```text saída
A1: 4 kg
```

Para um uso único, o tipo pode ser escrito ali mesmo:

```ts ali.ts
function etiquetar({ codigo, peso }: { codigo: string; peso: number }) {
  return `${codigo}: ${peso} kg`
}
```

## O engano de quase todo mundo

Parece natural pôr o tipo ao lado de cada campo:

```ts engano.ts
function etiquetar({ codigo: string, peso: number }) {
  return `${codigo}: ${peso} kg`
}
```

O resultado:

```text saída
engano.ts(1,30): error TS7031: Binding element 'string' implicitly has an 'any' type.
engano.ts(1,44): error TS7031: Binding element 'number' implicitly has an 'any' type.
engano.ts(2,13): error TS2304: Cannot find name 'codigo'.
engano.ts(2,24): error TS2304: Cannot find name 'peso'.
```

Dentro das chaves, os dois-pontos já tinham dono no JavaScript: significam "**mude o nome**". Esse código abriu `codigo` com o nome novo `string`. Daí as mensagens sobre `string` ser `any` e sobre `codigo` não existir.

| Escrita | O que faz |
| --- | --- |
| `{ codigo }: Caixa` | Pega `codigo` |
| `{ codigo: cod }: Caixa` | Pega `codigo` e chama de `cod` |
| `{ codigo: string }` | Pega `codigo` e chama de `string`. Engano! |

## Com valores padrão

O `=` dá uma reserva para quando o campo não vem. No tipo, ele fica opcional:

```ts padrao.ts
type Opcoes = { codigo: string; unidade?: string; casas?: number }

function etiquetar({ codigo, unidade = 'kg', casas = 1 }: Opcoes) {
  return `${codigo} em ${unidade}, com ${casas} casa decimal`
}

console.log(etiquetar({ codigo: 'A1' }))
console.log(etiquetar({ codigo: 'B2', unidade: 'g' }))
```

O resultado:

```text saída
A1 em kg, com 1 casa decimal
B2 em g, com 1 casa decimal
```

Dentro da função, `unidade` é `string`, e não "texto ou nada": a reserva resolveu a dúvida.

## O resto em uma sacola

```ts resto.ts
type Caixa = { codigo: string; peso: number; destino: string }

function separar({ codigo, ...resto }: Caixa) {
  return resto
//       ^?
}

console.log(separar({ codigo: 'A1', peso: 4, destino: 'Recife' }))
```

O resultado:

```text saída
(parameter) resto: {
    peso: number;
    destino: string;
}
{ peso: 4, destino: 'Recife' }
```

O TypeScript calcula o tipo da sobra: a caixa **sem** o `codigo`.

## Listas e tuplas

```ts tupla.ts
function rota([origem, destino]: [string, string]) {
  return `${origem} → ${destino}`
}

console.log(rota(['Recife', 'Natal']))
```

O resultado:

```text saída
Recife → Natal
```

> [!atencao] Abrir um objeto que talvez não venha
>
> Se o parâmetro inteiro é opcional, `{ codigo }` de `undefined` derruba o programa. Dê uma reserva para o **objeto**: `function f({ unidade = 'kg' }: Opcoes = {})`.
