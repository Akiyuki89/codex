> [!definicao]
>
> No lugar de um tipo, **`typeof caixa`** quer dizer "**o mesmo tipo** da variável `caixa`". Você escreve o valor uma vez, e o tipo sai dele.

> [!analogia] Fazer a etiqueta olhando a caixa
>
> O caminho comum é escrever a etiqueta e depois montar a caixa. Às vezes, a caixa **já está pronta** em cima da mesa. Em vez de medir e preencher à mão, a Lia põe a caixa no leitor, e a etiqueta sai impressa. Mudou a caixa? Passa de novo no leitor.

```animacao
etiqueta-pelo-leitor-ts
```

## Dois typeof, dois mundos

```ts dois.ts
const caixa = { codigo: 'A1', peso: 4 }

console.log(typeof caixa)

type Caixa = typeof caixa
//   ^?

const outra: Caixa = { codigo: 'B2', peso: 9 }
console.log(outra.codigo)
```

O resultado:

```text saída
type Caixa = {
    codigo: string;
    peso: number;
}
object
B2
```

| | No código | No tipo |
| --- | --- | --- |
| Onde | `if (typeof x === 'string')` | `type X = typeof x` |
| Quando age | Com o programa rodando | Na conferência |
| Resposta | Um texto, como `'object'` | O tipo completo |
| Chega ao JavaScript | Sim | Não |

Quem decide qual é qual é o **lugar**. Depois de `:` ou de `type X =`, é o dos tipos.

## keyof typeof

A dupla mais comum. Você tem um objeto de configuração e quer "um dos nomes dele":

```ts tabela.ts
const taxas = {
  norte: 30,
  sul: 12,
  leste: 18,
}

type Zona = keyof typeof taxas
//   ^?

function taxaDa(zona: Zona) {
  return taxas[zona]
}

console.log(taxaDa('sul'))
taxaDa('oeste')
```

O resultado:

```text saída
type Zona = "leste" | "norte" | "sul"
tabela.ts:15:8 - error TS2345: Argument of type '"oeste"' is not assignable to parameter of type '"leste" | "norte" | "sul"'.

15 taxaDa('oeste')
          ~~~~~~~
```

Leia de dentro para fora: o **tipo** de `taxas` e, dele, os **nomes**. Acrescentou `oeste: 25` na tabela? O tipo acompanha, sem mais nenhuma mudança.

Sem o `typeof`, o conferente reclama e dá a dica:

```ts esqueceu.ts
const taxas = { norte: 30 }

type Zona = keyof taxas
```

O resultado:

```text saída
esqueceu.ts:3:19 - error TS2749: 'taxas' refers to a value, but is being used as a type here. Did you mean 'typeof taxas'?

3 type Zona = keyof taxas
                    ~~~~~
```

## Com funções

```ts funcao.ts
function montar(codigo: string) {
  return { codigo, lacrada: false }
}

type Montar = typeof montar
//   ^?
type Caixa = ReturnType<typeof montar>
//   ^?
```

O resultado:

```text saída
type Montar = (codigo: string) => {
    codigo: string;
    lacrada: boolean;
}
type Caixa = {
    codigo: string;
    lacrada: boolean;
}
```

`ReturnType` pede um **tipo** de função. `montar` é um valor, e o `typeof` faz a ponte.

## Os valores exatos

Por padrão, os textos viram `string`. Com `as const`, ficam exatos:

```ts exatos.ts
const zonas = ['norte', 'sul'] as const

type Lista = typeof zonas
//   ^?
type Zona = (typeof zonas)[number]
//   ^?
```

O resultado:

```text saída
type Lista = readonly ["norte", "sul"]
type Zona = "norte" | "sul"
```

Os parênteses em `(typeof zonas)[number]` não são obrigatórios, mas ajudam a ler.

## Só nomes, não contas

```ts chamada.ts
function montar() {
  return 4
}

type Errado = typeof montar()
```

O resultado:

```text saída
chamada.ts:5:28 - error TS1005: ';' expected.

5 type Errado = typeof montar()
                             ~

chamada.ts:5:29 - error TS1109: Expression expected.

5 type Errado = typeof montar()
                              ~
```

O `typeof` dos tipos aceita um **nome**, com pontos no máximo: `typeof config.taxas`. Ele não executa nada, e por isso não aceita uma chamada.

## Qual vem primeiro: tipo ou valor?

```ramos
De onde deve sair a verdade?
É uma tabela fixa no código -> Do valor, com typeof
São dados que chegam de fora -> Do tipo, ou de um esquema que confere
Várias pessoas vão criar objetos assim -> Do tipo, com interface
Quero o tipo de algo que uma biblioteca devolve -> Do valor, com typeof
```

> [!atencao] O tipo nascido do valor carrega os acidentes dele
>
> Se alguém escrever `peso: '4'` na tabela por engano, o tipo vira `string` sem erro nenhum. Para conferir a tabela também, some `satisfies`.
