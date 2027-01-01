> [!definicao]
>
> **`Partial<Caixa>`** é a mesma `Caixa`, com **todos** os campos opcionais. **`Required<Caixa>`** é a mesma, com todos **obrigatórios**. Os dois já vêm com o TypeScript.

> [!analogia] O formulário de correção
>
> O cadastro pede tudo: código, peso, zona. Já o formulário de **correção** tem as mesmas linhas, e você preenche **só a que mudou**. Ninguém quer escrever tudo de novo para trocar o peso.

```animacao
formulario-de-correcao-ts
```

## Mudar só uma parte

```ts mudar.ts
interface Caixa {
  codigo: string
  peso: number
  zona: string
}

function atualizar(caixa: Caixa, mudancas: Partial<Caixa>): Caixa {
  return { ...caixa, ...mudancas }
}

const caixa = { codigo: 'A1', peso: 4, zona: 'norte' }

console.log(atualizar(caixa, { peso: 9 }))
atualizar(caixa, { pesso: 9 })
```

O resultado:

```text saída
mudar.ts:14:20 - error TS2561: Object literal may only specify known properties, but 'pesso' does not exist in type 'Partial<Caixa>'. Did you mean to write 'peso'?

14 atualizar(caixa, { pesso: 9 })
                      ~~~~~
```

Informa-se o que quiser, e um nome errado continua sendo erro. Sem a última linha, o resultado é a caixa com peso 9 e o resto igual.

## O undefined que apaga

`Partial` deixa passar um `undefined` escrito, e ele **apaga** o valor:

```ts apaga.ts
interface Caixa {
  codigo: string
  peso: number
}

const caixa: Caixa = { codigo: 'A1', peso: 4 }
const mudancas: Partial<Caixa> = { peso: undefined }

const nova: Caixa = { ...caixa, ...mudancas }
console.log(nova)
```

O resultado:

```text saída
{ codigo: 'A1', peso: undefined }
```

O tipo jura que `peso` é número, e saiu `undefined`. A opção `exactOptionalPropertyTypes` fecha essa porta:

```text saída
apaga.ts:7:7 - error TS2375: Type '{ peso: undefined; }' is not assignable to type 'Partial<Caixa>' with 'exactOptionalPropertyTypes: true'. Consider adding 'undefined' to the types of the target's properties.
  Types of property 'peso' are incompatible.
    Type 'undefined' is not assignable to type 'number'.

7 const mudancas: Partial<Caixa> = { peso: undefined }
        ~~~~~~~~
```

## Required

```ts completo.ts
interface Opcoes {
  zona?: string
  limite?: number
}

const padrao: Required<Opcoes> = { zona: 'norte', limite: 10 }

function listar(opcoes: Opcoes = {}) {
  const completas = { ...padrao, ...opcoes }
  return `${completas.limite} caixas da zona ${completas.zona}`
}

console.log(listar({ limite: 3 }))
```

O resultado:

```text saída
3 caixas da zona norte
```

O `Required` no padrão garante que **nenhuma** opção ficou sem valor. Criou uma opção nova? Ele cobra o padrão dela.

## Só alguns campos

Combine com `Pick` e `Omit`:

```ts alguns.ts
interface Caixa {
  codigo: string
  peso: number
  zona: string
}

type Mudanca = Pick<Caixa, 'codigo'> & Partial<Omit<Caixa, 'codigo'>>

const certa: Mudanca = { codigo: 'A1', peso: 9 }
const errada: Mudanca = { peso: 9 }
```

O resultado:

```text saída
alguns.ts:10:7 - error TS2322: Type '{ peso: number; }' is not assignable to type 'Mudanca'.
  Property 'codigo' is missing in type '{ peso: number; }' but required in type 'Pick<Caixa, "codigo">'.

10 const errada: Mudanca = { peso: 9 }
         ~~~~~~

  alguns.ts:2:3 - 'codigo' is declared here.
    2   codigo: string
        ~~~~~~
```

O código é obrigatório, para saber **qual** caixa mudar. O resto é livre.

| Quero | Escreva |
| --- | --- |
| Tudo opcional | `Partial<T>` |
| Tudo obrigatório | `Required<T>` |
| Só `nota` obrigatória | `T & Required<Pick<T, 'nota'>>` |
| Só `zona` opcional | `Omit<T, 'zona'> & Partial<Pick<T, 'zona'>>` |
| Pelo menos um campo | Não há um pronto: confira no código |

> [!atencao] Partial não é para "ainda não sei"
>
> Usar `Partial<Caixa>` porque o objeto está incompleto espalha interrogações pelo programa. Se existe um momento em que falta algo, dê um nome a ele: `RascunhoDeCaixa`.
