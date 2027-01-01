> [!definicao]
>
> Como o apoio é um objeto, **ele também tem um apoio**. A sequência toda é a **cadeia de protótipos**. A busca sobe um degrau por vez e para no **primeiro** que tiver a resposta.

> [!analogia] Subir de andar em andar
>
> No prédio da prefeitura, você pergunta no térreo. "Não é aqui, **suba um**." No segundo, a mesma coisa. No terceiro, resolvem. Se você chega ao **terraço** e ninguém soube, volta de mãos vazias. O terraço é o `null`.

```animacao
subir-de-andar-js
```

## Ver a escada inteira

```js escada.js
class Produto {
  etiqueta() {
    return 'produto'
  }
}
class Picole extends Produto {}

const nomes = (obj) => {
  const degraus = []
  for (let p = Object.getPrototypeOf(obj); p; p = Object.getPrototypeOf(p)) {
    degraus.push(p.constructor.name)
  }
  return degraus.join(' → ') + ' → null'
}

console.log(nomes(new Picole()))
console.log(nomes(['uva']))
console.log(nomes(() => {}))
```

O resultado:

```text saída
Picole → Produto → Object → null
Array → Object → null
Function → Object → null
```

Cada nome é um degrau. Quase tudo termina em `Object`, e por isso quase tudo tem `toString`.

## A busca, passo a passo

Ao chamar `picole.toString()`:

**Procurando toString**

```fluxo
picole | Não tem
Picole.prototype | Não tem
Produto.prototype | Não tem
Object.prototype | Tem! Para aqui e usa este
```

## O primeiro que tiver ganha

```js primeiro.js
class Produto {
  etiqueta() {
    return 'produto'
  }
}
class Picole extends Produto {
  etiqueta() {
    return 'picolé'
  }
}

const p = new Picole()
console.log(p.etiqueta())
console.log(p.sabor)
```

O resultado:

```text saída
picolé
undefined
```

`Picole` respondeu, e a busca nem chegou a `Produto`. Já `sabor` não existe em degrau nenhum, e o resultado é `undefined`, e não erro.

## A mesma lista, dois apoios no mapa

| Objeto | Cadeia |
| --- | --- |
| `{}` | `Object.prototype` → `null` |
| `[]` | `Array.prototype` → `Object.prototype` → `null` |
| `function` | `Function.prototype` → `Object.prototype` → `null` |
| `new Map()` | `Map.prototype` → `Object.prototype` → `null` |
| `Object.create(null)` | `null`, direto |

> [!nao] E os textos?
>
> `'uva'.toUpperCase()` também usa a cadeia. O texto não é objeto, e o JavaScript o embrulha por um instante para encontrar `String.prototype`.

> [!atencao] Cadeia longa é difícil de ler
>
> O motor lida bem com vários degraus. Quem sofre é a pessoa: para saber o que um método faz, ela abre cinco arquivos. Dois ou três degraus seus é um bom limite.
