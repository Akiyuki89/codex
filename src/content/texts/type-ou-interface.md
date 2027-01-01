> [!definicao]
>
> `type` e `interface` fazem quase a mesma coisa quando o assunto é **objeto**. As diferenças estão nas bordas: o que cada um aceita além disso e como cada um cresce.

> [!analogia] Carimbo e formulário
>
> O **carimbo** (`type`) reproduz qualquer coisa: uma palavra, uma lista, um desenho. Mas, depois de feito, está feito. O **formulário** (`interface`) só serve para fichas com campos. Em compensação, o escritório pode **grampear uma folha extra** nele mais tarde. Para preencher uma ficha comum, qualquer um dos dois resolve.

```animacao
carimbo-ou-formulario-ts
```

## Onde são iguais

```ts iguais.ts
type CaixaT = { codigo: string; peso: number }

interface CaixaI {
  codigo: string
  peso: number
}

const a: CaixaT = { codigo: 'A1', peso: 2 }
const b: CaixaI = a

console.log(b.codigo)
```

O resultado:

```text saída
A1
```

Um cabe no outro sem conversão. Os dois aceitam campos opcionais, `readonly`, generics e podem ser usados com `implements`. Um pode até partir do outro: `interface X extends CaixaT`.

## O que só o type faz

```ts so-type.ts
type Zona = 'norte' | 'sul'
type Medida = [number, number]
type SoLeitura<T> = { readonly [Campo in keyof T]: T[Campo] }

const zona: Zona = 'sul'
const medida: Medida = [30, 20]
console.log(zona, medida)
```

O resultado:

```text saída
sul [ 30, 20 ]
```

União, tupla, apelido de primitivo e tipos **calculados** a partir de outros são exclusivos do `type`.

## O que só a interface faz

Declarar a mesma interface duas vezes **soma** as duas:

```ts so-interface.ts
interface Caixa {
  codigo: string
}

interface Caixa {
  peso: number
}

const caixa: Caixa = { codigo: 'A1', peso: 2 }
console.log(caixa)
```

O resultado:

```text saída
{ codigo: 'A1', peso: 2 }
```

Com `type`, é erro:

```ts duas-vezes.ts
type Caixa = { codigo: string }
type Caixa = { peso: number }
```

O resultado:

```text saída
duas-vezes.ts(1,6): error TS2300: Duplicate identifier 'Caixa'.
duas-vezes.ts(2,6): error TS2300: Duplicate identifier 'Caixa'.
```

## Uma diferença sutil

Um `type` de objeto cabe onde se espera um dicionário. Uma `interface`, não:

```ts dicionario.ts
type Dicionario = { [chave: string]: string }

type EnderecoT = { rua: string }
interface EnderecoI {
  rua: string
}

const t: EnderecoT = { rua: 'Rua do Sol' }
const i: EnderecoI = { rua: 'Rua do Sol' }

const ok: Dicionario = t
const falha: Dicionario = i
```

O resultado:

```text saída
dicionario.ts:12:7 - error TS2322: Type 'EnderecoI' is not assignable to type 'Dicionario'.
  Index signature for type 'string' is missing in type 'EnderecoI'.

12 const falha: Dicionario = i
         ~~~~~
```

O motivo é o item anterior: alguém poderia reabrir a interface e pôr um campo numérico, então o TypeScript não promete nada.

## Tabela de bolso

| Preciso de | `type` | `interface` |
| --- | --- | --- |
| Objeto | Sim | Sim |
| União, tupla, apelido | Sim | Não |
| Tipo calculado | Sim | Não |
| Reabrir depois | Não | Sim |
| Avisar conflito ao estender | Não, com `&` | Sim, com `extends` |
| `implements` em classe | Sim, se for objeto | Sim |

## A regra curta

```ramos
O que você vai descrever?
União, tupla ou tipo calculado -> type, é o único que faz
Objeto que outros vão estender -> interface
Objeto comum do projeto -> O que a equipe escolheu como padrão
```

A documentação oficial sugere: use `interface` até precisar de algo que só o `type` tem. Muitas equipes fazem o contrário, e funciona do mesmo jeito. O que atrapalha é sortear a cada arquivo.

> [!nao] E a velocidade?
>
> Em projetos muito grandes, `interface extends` costuma ser conferida mais rápido que uma pilha de `&`, porque o resultado fica guardado com nome. Em projetos comuns, ninguém percebe.

> [!atencao] Não perca a manhã nisto
>
> Trocar um pelo outro é rápido e não muda o programa. Se a discussão passou de cinco minutos, escolham um e sigam.
