> [!definicao]
>
> O **pacote** (*bundle*) é todo o JavaScript que a página baixa. Cada KB custa três vezes: **baixar**, **ler** e **executar**. Num celular simples, a leitura e a execução doem mais do que o download.

> [!analogia] A mochila da trilha
>
> No fim do primeiro dia, as costas doem. Você esvazia a mochila no chão e **pesa cada coisa**. O culpado não é o lanche: é o **secador de cabelo** que alguém pôs "só por garantia".

```animacao
mochila-da-trilha-js
```

## Pesar

```js src/app.js
import { uva } from './sabores.js'
import * as datas from './datas.js'

console.log(uva, datas.hoje())
```

```text npx esbuild src/app.js --bundle --minify --analyze
dist/app.js        373b   100.0%
├ src/datas.js    302b    81.0%
├ src/sabores.js   47b    12.6%
└ src/app.js       23b     6.2%
o texto que ninguém usa: não foi
```

O módulo de datas é quase tudo. E o sabor que ninguém importou **ficou de fora** sozinho: é o *tree shaking*.

## Quem costuma pesar

| Suspeito | Saída |
| --- | --- |
| Biblioteca de datas antiga, com todos os idiomas | `Intl`, `Temporal`, `date-fns` |
| `import _ from 'lodash'` | `import debounce from 'lodash/debounce'`, ou a sua versão |
| Ícones: o pacote todo | Importar um por um |
| A mesma biblioteca em duas versões | `npm ls nome-dela` |
| Traduções antigas do Babel | Um alvo mais novo no `browserslist` |
| Código que só um navegador de 2015 usa | Apagar |

## Antes de instalar

- **bundlephobia.com** e **pkg-size.dev** mostram quanto um pacote pesa.
- Veja se o navegador já faz aquilo: `fetch`, `structuredClone`, `Object.groupBy`, `<dialog>`.
- Para uma função, copie a ideia em dez linhas e teste.

## Não deixar engordar de novo

Ferramentas como `size-limit` **reprovam** a mudança que passar do combinado:

```json
"size-limit": [{ "path": "dist/app.js", "limit": "120 kB" }]
```

Meça o tamanho **comprimido** (gzip ou brotli): é o que viaja.

> [!atencao] O tree shaking que não corta
>
> Ele só funciona com ES Modules, e só se o pacote declarar que não tem efeitos colaterais (`"sideEffects": false`). Um `require` no meio faz vir tudo. Confira com a balança, em vez de supor.
