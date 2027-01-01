> [!definicao]
>
> Um formulário entrega **textos**. Até o campo de número chega como `'4'`. Tipar um formulário é fazer a passagem de "**o que a pessoa digitou**" para "**o que o sistema aceita**", com uma conferência no meio.

> [!analogia] A ficha preenchida à mão
>
> O cliente preenche uma ficha a caneta: "peso: **uns 4**". A atendente não joga isso no sistema. Ela lê, corrige ou devolve: "aqui preciso de um número". Só então digita. Existem **duas fichas**: a rabiscada e a limpa. Não são a mesma coisa.

```animacao
ficha-a-caneta-ts
```

## O que o FormData devolve

```ts get.ts
const dados = new FormData()
dados.set('peso', '4')

const peso = dados.get('peso')
//    ^?
console.log(peso * 2)
```

O resultado:

```text saída
const peso: FormDataEntryValue | null
get.ts:6:13 - error TS2362: The left-hand side of an arithmetic operation must be of type 'any', 'number', 'bigint' or an enum type.

6 console.log(peso * 2)
              ~~~~

get.ts:6:13 - error TS18047: 'peso' is possibly 'null'.

6 console.log(peso * 2)
              ~~~~
```

Três possibilidades: um arquivo, um texto ou **nada**, se o nome estiver errado. E a conta com texto é recusada.

## Passar por um esquema

`Object.fromEntries` transforma o formulário em um objeto, e um esquema faz o resto:

```ts esquema.ts
import { z } from 'zod'

const Caixa = z.object({
  codigo: z.string().trim().min(1, 'Informe o código'),
  peso: z.coerce.number('Use um número').positive('O peso precisa ser maior que zero'),
  fragil: z.literal('on').optional().transform((valor) => valor === 'on'),
})

type Digitado = z.input<typeof Caixa>
type Conferido = z.output<typeof Caixa>
//   ^?

function ler(formulario: FormData) {
  return Caixa.safeParse(Object.fromEntries(formulario))
}

const bom = new FormData()
bom.set('codigo', ' A1 ')
bom.set('peso', '4')
bom.set('fragil', 'on')
console.log(ler(bom).data)

const ruim = new FormData()
ruim.set('codigo', '')
ruim.set('peso', '-2')

const lido = ler(ruim)
if (!lido.success) console.log(z.flattenError(lido.error).fieldErrors)
```

O resultado:

```text saída
type Conferido = {
    codigo: string;
    peso: number;
    fragil: boolean;
}
{ codigo: 'A1', peso: 4, fragil: true }
{
  codigo: [ 'Informe o código' ],
  peso: [ 'O peso precisa ser maior que zero' ]
}
```

Uma caixa de marcar manda `'on'` quando está marcada e **nada** quando não está. O `transform` a converteu em verdadeiro ou falso.

O Zod guarda os dois tipos: `z.input` é a ficha a caneta, e `z.output`, a ficha limpa.

## Um espaço de erro para cada campo

```ts erros.ts
interface Caixa {
  codigo: string
  peso: number
}

type Erros<T> = Partial<Record<keyof T, string>>

function conferir(campos: Record<keyof Caixa, string>): Erros<Caixa> {
  const erros: Erros<Caixa> = {}
  if (campos.codigo.trim() === '') erros.codigo = 'Informe o código'
  if (!(Number(campos.peso) > 0)) erros.peso = 'Use um número maior que zero'
  return erros
}

console.log(conferir({ codigo: '', peso: 'quatro' }))
console.log(conferir({ codigo: 'A1', peso: '4' }))
```

O resultado:

```text saída
{ codigo: 'Informe o código', peso: 'Use um número maior que zero' }
{}
```

`Erros<Caixa>` acompanha a caixa: um campo novo ganha o seu espaço, e um nome errado é recusado. Sem biblioteca, esta é uma boa estrutura.

## Ligando à página

```ts
formulario.addEventListener('submit', (evento) => {
  evento.preventDefault()

  const lido = ler(new FormData(formulario))
  if (!lido.success) return mostrarErros(lido.error)

  enviar(lido.data)
})
```

Este trecho mostra só a ordem dos passos e não foi executado. Depois do `if`, `lido.data` já é a ficha limpa.

**Do papel ao sistema**

```fluxo
A pessoa envia | preventDefault segura a página
FormData lê os campos | Tudo texto
O esquema confere e converte | Ou devolve os erros por campo
enviar recebe a ficha limpa | Com tipos de verdade
```

## Detalhes que enganam

| Detalhe | O que acontece |
| --- | --- |
| Campo sem `name` | Não entra no `FormData` |
| Dois campos com o mesmo `name` | `get` traz o primeiro. Use `getAll` |
| `Object.fromEntries` com nomes repetidos | Fica só o último |
| Campo de número vazio | Chega `''`, e `Number('')` é **0** |
| Arquivo não escolhido | Chega um `File` vazio |

O penúltimo costuma virar um "peso zero" que ninguém digitou. Exija que o texto não seja vazio antes de converter.

> [!atencao] A conferência na página não protege o servidor
>
> Ela ajuda a pessoa a preencher. Qualquer um pode mandar dados sem passar pela tela. Repita a conferência no servidor, com o **mesmo** esquema.
