> [!definicao]
>
> **ESLint** é um **linter**: um programa que lê o seu código **sem rodar** e aponta problemas prováveis, como uma variável que ninguém usa, um `==` perigoso ou um `await` esquecido.

> [!analogia] O revisor de texto
>
> Ele não sabe se a sua história é boa. Mas avisa: "aqui falta um acento", "este personagem **aparece e nunca mais é citado**", "esta frase não termina". Você conserta antes de o livro ir para a gráfica.

```animacao
revisor-de-texto-js
```

## Ligar

```bash
npm init @eslint/config@latest
```

Ele faz perguntas e cria o arquivo. O mínimo é este:

```js eslint.config.js
import js from '@eslint/js'
import globals from 'globals'

export default [
  { ignores: ['dist/'] },
  js.configs.recommended,
  {
    languageOptions: { globals: globals.browser },
    rules: {
      eqeqeq: ['error', 'always', { null: 'ignore' }],
      'no-var': 'error',
      'prefer-const': 'error',
    },
  },
]
```

## O que ele acha

```js loja.js
var total = 0
let desconto = 10
const sobra = 5

export function cobrar(valor) {
  if (valor == '0') return
  total = total + valor - desconto
  conosle.log(total)
}
```

```text npx eslint loja.js
loja.js
  1:1   error  Unexpected var, use let or const instead             no-var
  2:5   error  'desconto' is never reassigned. Use 'const' instead  prefer-const
  3:7   error  'sobra' is assigned a value but never used           no-unused-vars
  6:13  error  Expected '===' and instead saw '=='                  eqeqeq
  8:3   error  'conosle' is not defined                             no-undef

✖ 5 problems (5 errors, 0 warnings)
  2 errors and 0 warnings potentially fixable with the `--fix` option.
```

Cada linha diz **onde**, **o quê** e **qual regra**. A última é a mais valiosa: `conosle` só explodiria quando alguém chegasse àquela linha, no meio de uma venda.

Parte disso se conserta sozinha:

```bash
npx eslint . --fix
```

## Regras que pagam o próprio custo

| Regra | Evita |
| --- | --- |
| `no-undef` | Nome digitado errado |
| `no-unused-vars` | Código morto, `import` sobrando |
| `eqeqeq` | As surpresas do `==` |
| `prefer-const` | Trocar sem querer |
| `no-fallthrough` | `switch` sem `break` |
| `@typescript-eslint/no-floating-promises` | `await` esquecido |
| `react-hooks/exhaustive-deps` | Efeito com valor velho |

As duas últimas vêm de **plugins**.

## Quando a regra está errada

```js
// eslint-disable-next-line no-console -- é a saída deste comando
console.log(relatorio)
```

Desligue **uma** regra, em **uma** linha, e diga por quê depois dos dois traços.

> [!atencao] O projeto antigo com 4 mil erros
>
> Ligar tudo de uma vez num projeto velho faz o time desligar tudo no dia seguinte. Comece com as regras recomendadas. O ESLint pode **congelar** os erros atuais em um arquivo, com `--suppress-all`, e cobrar só os novos.
