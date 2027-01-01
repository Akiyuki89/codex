> [!definicao]
>
> Você já usa generics desde a primeira lista. **`Array<string>`**, **`Promise<number>`** e **`Map<string, Caixa>`** são tipos prontos com um espaço em branco, e o que vai entre **`<` e `>`** é o preenchimento.

> [!analogia] "Caixa de quê?"
>
> No galpão, ninguém diz só "traga a caixa". Pergunta-se: caixa **de quê**? Caixa de parafusos, caixa de vidro. `Array` é "lista de…", `Promise` é "entrega futura de…", `Map` é "fichário de… para…". Os sinais `<>` guardam a resposta à pergunta.

```animacao
caixa-de-que-ts
```

## Lendo em voz alta

| Tipo | Leia |
| --- | --- |
| `Array<string>` ou `string[]` | Lista de textos |
| `Promise<Caixa>` | Uma caixa que ainda vai chegar |
| `Map<string, number>` | De texto para número |
| `Set<number>` | Conjunto de números, sem repetir |
| `Promise<Caixa[]>` | Uma lista de caixas que ainda vai chegar |
| `Map<string, Set<string>>` | De texto para um conjunto de textos |

Quando houver um dentro do outro, leia **de fora para dentro**.

## Array

```ts lista.ts
const codigos: Array<string> = ['A1', 'B2']
const pesos: number[] = [4, 9]

const etiquetas = codigos.map((codigo, i) => ({ codigo, peso: pesos[i] ?? 0 }))
//    ^?
console.log(etiquetas)
```

O resultado:

```text saída
const etiquetas: {
    codigo: string;
    peso: number;
}[]
[ { codigo: 'A1', peso: 4 }, { codigo: 'B2', peso: 9 } ]
```

`map` também é genérico: entrou uma lista de textos e saiu uma lista de **outra coisa**, com o tipo certo.

## Promise

```ts promessa.ts
async function pesar(codigo: string): Promise<number> {
  return codigo.length * 2
}

const futuro = pesar('A1')
//    ^?
const peso = await futuro
//    ^?
console.log(peso + 1)

export {}
```

O resultado:

```text saída
const futuro: Promise<number>
const peso: number
5
```

O `await` tira a embalagem: de `Promise<number>` para `number`.

## Map e Set

```ts mapa.ts
const estoque = new Map<string, number>()

estoque.set('A1', 4)
const peso = estoque.get('A1')
//    ^?
estoque.set('B2', 'nove')
```

O resultado:

```text saída
const peso: number | undefined
mapa.ts:6:19 - error TS2345: Argument of type 'string' is not assignable to parameter of type 'number'.

6 estoque.set('B2', 'nove')
                    ~~~~~~
```

Repare no `| undefined` do `get`: a chave pode não existir, e o tipo avisa.

## Cuidado com a coleção vazia

Com itens dentro, o conferente descobre o tipo sozinho. Vazia, não há pista:

```ts vazia.ts
const cheio = new Set(['norte', 'sul'])
//    ^?
const vazio = new Set()
//    ^?
const mapa = new Map()
//    ^?
const certo = new Set<string>()
//    ^?
```

O resultado:

```text saída
const cheio: Set<string>
const vazio: Set<unknown>
const mapa: Map<any, any>
const certo: Set<string>
```

`Map<any, any>` é uma porta aberta para qualquer coisa, e sem aviso. Ao criar vazio, **escreva os tipos**.

## Onde mais eles aparecem

| Lugar | Exemplo |
| --- | --- |
| Busca na página | `document.querySelector<HTMLInputElement>('#peso')` |
| Estado em React | `useState<string \| null>(null)` |
| Tipos prontos | `Partial<Caixa>`, `Record<string, number>` |

> [!atencao] Os sinais são só para o conferente
>
> `new Map<string, number>()` cria o mesmo `Map` de sempre. Se um texto entrar como número por um `as` ou por um JSON, o `Map` aceita calado.
