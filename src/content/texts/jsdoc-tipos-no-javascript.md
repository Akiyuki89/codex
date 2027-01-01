> [!definicao]
>
> **JSDoc** é um formato de comentário que começa com `/**`. Dentro dele, marcas como **`@param`** e **`@type`** dizem os tipos. O arquivo continua sendo **JavaScript**, e o TypeScript confere assim mesmo.

> [!analogia] O recado a lápis na margem
>
> O Téo não quer trocar os formulários antigos, que já estão impressos. A Lia escreve **a lápis, na margem**: "aqui vai um número". Quem preenche segue usando a folha de sempre. Mas a conferente lê a margem e cobra.

```animacao
lapis-na-margem-ts
```

## Uma função com tipos na margem

```js frete.js
// @ts-check

/**
 * Calcula o frete de uma caixa.
 *
 * @param {number} peso em quilos
 * @param {'moto' | 'caminhao'} transporte
 * @param {boolean} [urgente]
 * @returns {number} o valor em reais
 */
export function frete(peso, transporte, urgente = false) {
  const base = transporte === 'moto' ? peso * 2 : 50 + peso
  return urgente ? base * 1.5 : base
}

console.log(frete(10, 'moto', true))
frete('10', 'barco')
```

O resultado:

```text saída
frete.js:17:7 - error TS2345: Argument of type 'string' is not assignable to parameter of type 'number'.

17 frete('10', 'barco')
         ~~~~
```

O programa roda direto, sem passar por nada:

```text saída
30
```

Os colchetes em `[urgente]` querem dizer "opcional".

## As marcas que mais se usam

| Marca | Para |
| --- | --- |
| `@param {tipo} nome` | Parâmetro |
| `@returns {tipo}` | Retorno |
| `@type {tipo}` | Uma variável |
| `@typedef {tipo} Nome` | Criar um tipo com nome |
| `@template T` | Um generic |
| `@import { Tipo } from './x.js'` | Trazer um tipo de outro arquivo |
| `@satisfies {tipo}` | O mesmo que `satisfies` |
| `@deprecated` | Riscar no editor |

Entre as chaves vale **qualquer** tipo do TypeScript: uniões, objetos, `Record`, tudo.

## Tipos com nome, variáveis e generics

```js tipos.js
// @ts-check

/** @typedef {{ codigo: string, peso: number, nota?: string }} Caixa */

/** @type {Caixa[]} */
const caixas = []

caixas.push({ codigo: 'A1', peso: 4 })
caixas.push({ codigo: 'B2' })

/**
 * @template T
 * @param {T[]} fila
 * @returns {T | undefined}
 */
function ultimo(fila) {
  return fila.at(-1)
}

console.log(ultimo(caixas)?.codigo)
```

O resultado:

```text saída
tipos.js:9:13 - error TS2741: Property 'peso' is missing in type '{ codigo: string; }' but required in type 'Caixa'.

9 caixas.push({ codigo: 'B2' })
              ~~~~~~~~~~~~~~~~

  tipos.js:3:33 - 'peso' is declared here.
    3 /** @typedef {{ codigo: string, peso: number, nota?: string }} Caixa */
                                      ~~~~
```

## Afirmar um tipo

O `as` do TypeScript vira um `@type` com o valor entre **parênteses**. Os parênteses são obrigatórios:

```js afirma.js
// @ts-check
const caixa = /** @type {{ peso: number }} */ (JSON.parse('{"peso":4}'))

console.log(caixa.peso + 1)
```

O resultado:

```text saída
5
```

## Quando vale a pena

| JSDoc é bom | TypeScript é melhor |
| --- | --- |
| Arquivos de configuração e scripts pequenos | Projeto novo |
| Biblioteca pequena que não quer compilação | Tipos grandes e compostos |
| Projeto antigo, antes da migração | Equipe que já usa `.ts` |

Desde que o Node roda `.ts` direto, parte do motivo para usar JSDoc diminuiu. Ele continua útil onde o arquivo **precisa** ser `.js`, como em um script carregado direto pelo navegador.

> [!nao] Serve também para quem usa
>
> Os textos do comentário aparecem no editor ao passar o mouse. Vale escrevê-los **também** em arquivos `.ts`, sem repetir os tipos.

> [!atencao] Comentário sem conferência envelhece
>
> Sem `@ts-check` ou `checkJs`, ninguém verifica se o comentário diz a verdade, e ele logo passa a mentir.
