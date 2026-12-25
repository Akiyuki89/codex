## O que são os ES Modules?

> [!definicao]
>
> Os **ES Modules (ESM)** são o padrão oficial da linguagem JavaScript (ECMAScript) para trabalhar com módulos. O [CommonJS](/conceitos/commonjs) nasceu em uma época em que o JavaScript não tinha módulos nativos. O ESM veio para unificar o front-end (navegadores) e o back-end.

## Ativando os ES Modules no Node.js

Há duas formas de dizer ao Node “trate isto como ESM”:

- **Pelo `package.json`:** acrescente `"type": "module"`. É o padrão do mercado.
- **Pela extensão:** renomeie o arquivo para `.mjs`.

```json package.json
{
  "name": "meu-projeto",
  "type": "module"
}
```

A partir daí, todos os arquivos `.js` do projeto são ESM. Se precisar de um arquivo CommonJS, use a extensão `.cjs`.

> [!atencao] E se eu não disser nada?
>
> O Node trata o `.js` como CommonJS. Nas versões atuais, se encontrar `import` ou `export`, ele tenta de novo como ESM, com um custo a mais. Declare sempre o `type`.

## Sintaxe — import e export

O ESM é mais estrito e declarativo.

### Named exports (exportações nomeadas)

Permitem exportar vários valores. São as preferidas em projetos grandes, como os de NestJS, porque facilitam a refatoração e o tree shaking.

```js math.js
export const PI = 3.14;

export function somar(a, b) {
  return a + b;
}
```

```js app.js
import { PI, somar } from "./math.js"; // a extensão .js é obrigatória!

console.log(somar(PI, 1));
```

### Default export (exportação padrão)

Cada módulo pode ter um único `export default`. Quem importa escolhe o nome.

```js database.js
export default class Database {
  connect() {
    return "conectado";
  }
}
```

```js app.js
import DbConnection from "./database.js"; // pode ser qualquer nome

console.log(new DbConnection().connect());
```

---

> [!atencao] A extensão é obrigatória
>
> No Node.js, sem um bundler, você **deve** incluir a extensão do arquivo: `import ... from "./file.js"`. O Node não “adivinha” extensões como o Webpack faz.

## Análise estática vs. dinâmica

Esta é a maior diferença arquitetural entre CJS e ESM.

- **CommonJS (dinâmico):** o `require` roda durante a execução, linha a linha. Dá para escrever `if (x) { require("./a") } else { require("./b") }`.
- **ES Modules (estático):** o `import` é resolvido **antes** da execução. O Node monta a árvore de dependências inteira antes de rodar a primeira linha.

O que se ganha com a análise estática:

- **Erros mais cedo:** se você importar algo que não existe, o erro aparece antes de o código rodar.
- **Tree shaking:** as ferramentas de build removem funções exportadas e nunca importadas, porque sabem exatamente o que é usado.

## Live bindings — a grande diferença de memória

No CommonJS, exportar um valor primitivo **copia** esse valor. No ESM, ele é **referenciado**. Esse comportamento pega muita gente de surpresa:

```js counter.js
export let count = 0;

export function increment() {
  count++;
}
```

```js main.js
import { count, increment } from "./counter.js";

console.log(count); // 0
increment();
console.log(count); // 1  <-- no ESM, isto atualiza!
```

No CommonJS, com `module.exports = { count, increment }`, o `count` do `main.js` ficaria em `0` para sempre: seria uma cópia feita no momento do `require`.

**No ESM, a importação é uma “visualização ao vivo” (live binding) da variável do módulo original.** Quem importa só pode ler. Quem altera é o módulo dono.

## As pegadinhas da migração

Ao mudar para `"type": "module"`, algumas variáveis do CommonJS deixam de existir.

### 1. require não existe

Se precisar muito dele, crie um:

```js
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
```

### 2. \_\_dirname e \_\_filename não existem

Nas versões atuais, o Node já entrega os dois prontos:

```js Node atual
const pasta = import.meta.dirname;
const arquivo = import.meta.filename;
```

```js Node antigo
import { fileURLToPath } from "node:url";
import { dirname } from "node:path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
```

### 3. Top-level await

Esta é uma vantagem do ESM: o `await` funciona na raiz do arquivo, fora de funções `async`. É ótimo para a conexão inicial com o banco.

```js db.js
const connection = await connectToDb();

export default connection;
```

## Interoperabilidade — CJS e ESM juntos

Como o ecossistema é misto, você vai encontrar projetos híbridos.

### ESM importando CJS

Funciona bem. O caminho seguro é o import padrão:

```js
import lodash from "lodash"; // o Lodash é CJS, e o Node adapta

console.log(lodash.chunk([1, 2, 3], 2)); // [[1, 2], [3]]
```

### CJS importando ESM

A partir do Node 20.19 e do 22.12, o `require` também carrega ESM. O `export default` fica na propriedade `default`:

```js legado.cjs
const { default: pacote } = require("pacote-esm");
```

```js Node antigo ou top-level await
(async () => {
  const { default: pacote } = await import("pacote-esm");
})();
```

Se o módulo usar **top-level await**, o `require` falha com `ERR_REQUIRE_ASYNC_MODULE`. Nesse caso e nas versões antigas, use o `import()` dinâmico, que devolve uma Promise.

---

## Resumo

No dia a dia com **NestJS e TypeScript**, você escreve com `import` e `export`. O compilador (`tsc`) gera CommonJS ou ESM na pasta `dist`, conforme a configuração.

O ecossistema está mudando. Bibliotecas famosas, como `node-fetch` (v3+) e `chalk` (v5+), são **só ESM**. Isso levou muitos projetos a gerar ESM nativo, com `"module": "NodeNext"` no `tsconfig.json`.
