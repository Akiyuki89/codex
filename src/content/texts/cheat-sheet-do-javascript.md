> [!definicao]
>
> Uma **cola** para quem já viu o assunto e esqueceu a escrita. Procure a linha, copie, adapte.

> [!analogia] A tabuada na contracapa
>
> Ninguém aprende a multiplicar olhando a contracapa do caderno. Mas, depois de aprender, é para lá que se olha **em dois segundos**. Esta página é a contracapa.

```animacao
contracapa-do-caderno-js
```

## Variáveis e tipos

```js
const nome = 'Léo'          // não troca
let bolas = 2               // pode trocar
const LIMITE = 1_000_000    // separador só para ler
```

| Tipo | Exemplo | `typeof` |
| --- | --- | --- |
| Texto | `'uva'` | `'string'` |
| Número | `8`, `8.5`, `NaN` | `'number'` |
| Inteiro enorme | `10n` | `'bigint'` |
| Lógico | `true`, `false` | `'boolean'` |
| Ausente | `undefined` | `'undefined'` |
| Vazio de propósito | `null` | `'object'`, um engano histórico |
| Símbolo | `Symbol('id')` | `'symbol'` |
| Objeto, lista | `{}`, `[]` | `'object'` |
| Função | `() => {}` | `'function'` |

**Contam como falso:** `false`, `0`, `-0`, `0n`, `''`, `null`, `undefined`, `NaN`. Todo o resto é verdadeiro, inclusive `[]`, `{}` e `'0'`.

## Operadores

```js cola
7 % 3                       // → 1
2 ** 10                     // → 1024
'2' + 1                     // → '21'
'2' * 3                     // → 6
1 === '1'                   // → false
null ?? 'padrão'            // → 'padrão'
0 ?? 5                      // → 0
0 || 5                      // → 5
'uva' && 'coco'             // → 'coco'
({}).cliente?.nome          // → undefined
typeof null                 // → 'object'
Number('8.5')               // → 8.5
Number('')                  // → 0
parseInt('12px', 10)        // → 12
String(12)                  // → '12'
Boolean('false')            // → true
```

`x ??= 1` põe o valor se estiver `null` ou `undefined`. `x ||= 1`, se contar como falso. `x &&= 1`, se contar como verdadeiro.

## Decidir e repetir

```js
if (bolas > 3) { /* … */ } else if (bolas > 0) { /* … */ } else { /* … */ }

const preco = ehSocio ? 7 : 8

switch (sabor) {
  case 'uva':
  case 'açaí':
    cor = 'roxo'
    break
  default:
    cor = '?'
}

for (let i = 0; i < 3; i++) {}
for (const item of lista) {}            // valores
for (const [i, item] of lista.entries()) {}
for (const chave of Object.keys(obj)) {}
while (fila.length > 0) { fila.shift() }
```

## Funções

```js
function somar(a, b = 0) { return a + b }
const dobrar = (n) => n * 2
const criar = (nome) => ({ nome })       // parênteses para devolver objeto
const juntar = (...itens) => itens.join(', ')
const { nome, bolas: quantas = 1, ...resto } = pedido
const [primeiro, , terceiro] = lista
```

## Classes

```js
class Pedido extends Registro {
  static LIMITE = 5
  #itens = []                            // privado
  constructor(cliente) { super(); this.cliente = cliente }
  get total() { return this.#itens.length * 8 }
  adicionar(item) { this.#itens.push(item); return this }
  static de(json) { return new Pedido(json.cliente) }
}
```

## Módulos

```js
export const a = 1
export default function () {}
import padrao, { a, b as outro } from './arquivo.js'
import * as tudo from './arquivo.js'
const { c } = await import('./sob-demanda.js')
```

## Erros

```js
try { arriscar() } catch (erro) { console.error(erro) } finally { limpar() }
throw new RangeError('de 1 a 5', { cause: erro })
```

> [!atencao] Duas escritas para evitar
>
> `==` no lugar de `===`, com a única exceção útil `x == null`, que pega `null` e `undefined`. E `for...in` em listas, que devolve os índices como **texto** e traz propriedades a mais.
