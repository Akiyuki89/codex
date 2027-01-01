> [!definicao]
>
> **Tree shaking** é a faxina do bundler: ele descobre quais exportações **ninguém importa** e as deixa de fora. **Efeito colateral** é o código que faz algo só por ter sido importado, e é o que atrapalha a faxina.

> [!analogia] Balançar a árvore
>
> Você balança a árvore, e as folhas **secas** caem. As presas ficam. Cada função do projeto é uma folha: se alguém a usa, está presa por um galhinho. Mas há uma folha com um **sino** pendurado. Está seca, só que, se cair, o sino para de tocar. Na dúvida, a ferramenta a deixa no lugar.

```animacao
balancar-a-arvore-js
```

## A faxina funcionando

```js util.js
export const somar = (a, b) => a + b
export const relatorioGigante = () => 'mil linhas que ninguém usa'
```

```js app.js
import { somar } from './util.js'

console.log(somar(1, 2))
```

```bash
esbuild app.js --bundle --format=esm
```

```text saída
// util.js
var somar = (a, b) => a + b;

// app.js
console.log(somar(1, 2));
```

`relatorioGigante` ficou de fora.

## O sino: efeitos colaterais

```js sino.js
console.log('fui importado')
globalThis.contador = 0

export const nada = 1
```

```js comsino.js
import { nada } from './sino.js'

console.log('app')
```

```bash
esbuild comsino.js --bundle --format=esm
```

```text saída
// sino.js
console.log("fui importado");
globalThis.contador = 0;

// comsino.js
console.log("app");
```

Ninguém usou `nada`, e mesmo assim o resto do arquivo ficou. O bundler não pode saber se aquele `globalThis.contador` faz falta a alguém.

## Avisar que é seguro

O autor de uma biblioteca pode declarar, no `package.json`, que nenhum arquivo dela faz algo ao ser importado:

```json
{
  "name": "minha-biblioteca",
  "sideEffects": false
}
```

Se só alguns fazem, liste-os: `"sideEffects": ["*.css", "./src/iniciar.js"]`. Esquecer o CSS dessa lista é um erro clássico: a página vai ao ar **sem estilo**.

## O que impede a faxina

| Atrapalha | Ajuda |
| --- | --- |
| `require` e `module.exports` | `import` e `export` |
| Um objeto com todas as funções, `export default { a, b }` | Exportações nomeadas |
| `import tudo from 'biblioteca'` | `import { uma } from 'biblioteca'` |
| Código solto no topo do arquivo | Código dentro de funções |

Veja o segundo caso acontecer:

```js objeto.js
export default {
  somar: (a, b) => a + b,
  relatorioGigante: () => 'mil linhas que ninguém usa',
}
```

```js usaobjeto.js
import util from './objeto.js'

console.log(util.somar(1, 2))
```

```bash
esbuild usaobjeto.js --bundle --format=esm
```

```text saída
// objeto.js
var objeto_default = {
  somar: (a, b) => a + b,
  relatorioGigante: () => "mil linhas que ningu\xE9m usa"
};

// usaobjeto.js
console.log(objeto_default.somar(1, 2));
```

Desta vez o relatório veio junto: um objeto é levado inteiro.

> [!atencao] Meça, não imagine
>
> Para saber o que pesa, use um visualizador, como `rollup-plugin-visualizer`, que desenha o pacote em blocos. Quase sempre há uma ou duas bibliotecas ocupando metade, e é por elas que se começa.
