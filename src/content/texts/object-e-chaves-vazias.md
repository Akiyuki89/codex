> [!definicao]
>
> **`object`** é qualquer valor que não seja primitivo: objetos, listas, funções. **`{}`** parece "objeto vazio", mas quer dizer "qualquer valor, menos `null` e `undefined`". **`Object`** é quase igual a `{}` e sobrou de outros tempos.

> [!analogia] Três placas mal escritas
>
> Na entrada há três placas. "Somente **volumes**" (`object`): entra caixa, entra saco, não entra número solto. "Entrada de **caixas vazias**" (`{}`): parece dizer uma coisa, mas o porteiro entende "qualquer um que exista". E uma terceira, **enferrujada** (`Object`), que ninguém sabe por que ainda está ali.

```animacao
tres-placas-na-entrada-ts
```

## O que cada um aceita

```ts aceita.ts
const a: {} = { peso: 4 }
const b: {} = 42
const c: {} = 'livros'
const d: {} = null

const e: object = { peso: 4 }
const f: object = ['lista']
const g: object = 42
```

O resultado:

```text saída
aceita.ts:4:7 - error TS2322: Type 'null' is not assignable to type '{}'.

4 const d: {} = null
        ~

aceita.ts:8:7 - error TS2322: Type 'number' is not assignable to type 'object'.

8 const g: object = 42
        ~
```

Só duas linhas foram recusadas. `{}` aceitou **42** e **um texto**. Não tem nada de "objeto vazio".

| Valor | `{}` | `object` | `unknown` |
| --- | --- | --- | --- |
| `{ peso: 4 }` | Sim | Sim | Sim |
| `[1, 2]` | Sim | Sim | Sim |
| `42`, `'texto'` | Sim | Não | Sim |
| `null`, `undefined` | Não | Não | Sim |

## Por que {} se comporta assim

A tipagem é por formato. `{}` pede **zero campos**. Um número cumpre: tudo o que se pediu (nada) ele tem. Só `null` e `undefined` ficam de fora, porque neles não dá para pedir campo nenhum.

## Nenhum deles deixa usar

Aceitar, eles aceitam. Aproveitar o valor é outra história:

```ts usar.ts
function mostrar(volume: object) {
  console.log(volume.peso)
}
```

O resultado:

```text saída
usar.ts:2:22 - error TS2339: Property 'peso' does not exist on type 'object'.

2   console.log(volume.peso)
                       ~~~~
```

`object` só garante que é um objeto. **Qual**, ele não sabe.

## O que você provavelmente quer

```ts certo.ts
function registrar(valor: unknown) {
  console.log(typeof valor)
}

function somarValores(precos: Record<string, number>) {
  return Object.values(precos).reduce((a, b) => a + b, 0)
}

function copiar<T extends object>(original: T): T {
  return { ...original }
}

registrar(null)
console.log(somarValores({ Recife: 10, Natal: 12 }))
console.log(copiar({ peso: 4 }).peso)
```

O resultado:

```text saída
object
22
4
```

| Intenção | Tipo |
| --- | --- |
| "Não sei o que vem" | `unknown` |
| "Um objeto com chaves livres" | `Record<string, unknown>` |
| "Qualquer objeto, mas quero devolver o mesmo tipo" | `<T extends object>` |
| "Um objeto sem campo nenhum" | `Record<string, never>` |
| "Não pode ser vazio" | `NonNullable<T>` |

`object` tem o seu lugar na terceira linha: dizer a um generic "só objetos, por favor".

> [!nao] O {} de verdade tem um uso
>
> `T & {}` tira `null` e `undefined` de `T`. É assim que o `NonNullable` é feito por dentro. Você vai encontrar essa escrita em bibliotecas.

> [!atencao] const caixa = {} não é um objeto livre
>
> O TypeScript deduz `{}` e depois recusa `caixa.peso = 4`. Diga o formato desde o início: `const caixa: { peso?: number } = {}`.
