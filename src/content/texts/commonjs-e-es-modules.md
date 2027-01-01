> [!definicao]
>
> O JavaScript nasceu sem módulos. O Node.js criou o seu em 2009: **CommonJS**, com `require`. Em 2015 a linguagem ganhou o oficial: **ES Modules**, com `import`. Os dois ainda convivem, e os erros mais confusos vêm daí.

> [!analogia] Duas tomadas na mesma casa
>
> A casa antiga tem tomadas de dois furos; a reforma trouxe as de três. Os aparelhos novos pedem a nova. Você pode viver com as duas, e há adaptadores. Mas é preciso saber **qual parede tem qual**, ou o plugue não entra.

```animacao
duas-tomadas-js
```

## A mesma coisa nos dois

```js antigo/precos.cjs
const total = (bolas) => bolas * 8
module.exports = { total }
```

```js antigo/app.cjs
const { total } = require('./precos.cjs')
console.log('CommonJS', total(2))
```

```js novo/precos.mjs
export const total = (bolas) => bolas * 8
```

```js novo/app.mjs
import { total } from './precos.mjs'
console.log('ES Modules', total(2))
```

O resultado:

```text saída
CommonJS 16
ES Modules 16
```

## Quem decide

| Arquivo | O Node.js lê como |
| --- | --- |
| `.mjs` | ES Modules, sempre |
| `.cjs` | CommonJS, sempre |
| `.js` com `"type": "module"` | ES Modules |
| `.js` com `"type": "commonjs"` | CommonJS |
| `.js` sem nada escrito | Ele tenta descobrir pela escrita |

O `type` fica no `package.json`. Escreva-o sempre: assim ninguém precisa adivinhar.

## Os erros famosos

Usar `require` em um módulo novo:

```js require.mjs
const fs = require('node:fs')
```

O resultado:

```text saída
ReferenceError: require is not defined in ES module scope, you can use import instead
```

E usar `import` em um arquivo antigo:

```js import.cjs
import fs from 'node:fs'
```

O resultado:

```text saída
SyntaxError: Cannot use import statement outside a module
```

Os dois dizem o mesmo: **plugue certo, tomada errada**.

## O que muda além das palavras

| | CommonJS | ES Modules |
| --- | --- | --- |
| Carrega | Na linha em que aparece | Tudo antes de começar |
| Extensão no caminho | Opcional | Obrigatória no Node.js |
| Modo estrito | Só se pedir | Sempre |
| `await` no topo | Não | Sim |
| Pasta do arquivo | `__dirname` | `import.meta.dirname` |
| Recebe | Uma **cópia** do valor | Uma ligação viva |

## Misturar

```js mistura.mjs
import { total } from './antigo/precos.cjs'
import precos from './antigo/precos.cjs'

console.log(total(1), precos.total(1))
```

```js mistura.cjs
const { total } = require('./novo/precos.mjs')
console.log(total(3))
```

O resultado:

```text saída
8 8
24
```

O novo importa o antigo sem problema. O antigo também consegue trazer o novo nas versões recentes do Node.js, desde que o módulo não use `await` no topo.

> [!atencao] No navegador, só o novo
>
> `require` nunca existiu no navegador. Se um exemplo de página usa `require`, há um bundler por trás. E em `<script>` comum, `import` também dá erro: precisa de `type="module"`.
