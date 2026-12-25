## O que é o CommonJS?

> [!definicao]
>
> O **CommonJS (CJS)** é o sistema de módulos histórico do Node.js. O JavaScript moderno (ES6+) trouxe os **ES Modules** (`import` e `export`), mas o CommonJS ainda é a espinha dorsal de milhões de projetos e bibliotecas no npm.

## O conceito fundamental

O CommonJS foi desenhado para rodar no servidor. A sua característica principal é o carregamento **síncrono** dos módulos.

Quando você chama `require("./arquivo")`, o Node.js **para** e segue estes passos:

```fluxo
Vai ao disco e lê o arquivo
Executa o código dele
Devolve o objeto exportado
```

Isso funciona bem no servidor, porque a leitura de disco é rápida. No navegador, é inviável: a interface travaria enquanto o arquivo é baixado.

## Exportando dados — a diferença entre module.exports e exports

Aqui mora a maior confusão do CommonJS. Todo arquivo no Node é um módulo e tem um objeto interno chamado `module`.

### O objeto module.exports

É o que **realmente** volta quando alguém faz um `require` do seu arquivo. Você pode exportar um objeto, uma função, uma classe ou uma string.

```js logger.js
const log = (msg) => console.log(`[LOG]: ${msg}`);

// Opção A: exportar um objeto (o mais comum)
module.exports = {
  log,
  version: "1.0.0",
};

// Opção B: exportar uma função diretamente
// module.exports = (msg) => console.log(msg);
```

### O atalho exports

O Node oferece uma variável chamada `exports`, que é só uma **referência** para `module.exports`.

```js utils.js
// FUNCIONA: acrescenta propriedades ao objeto referenciado
exports.soma = (a, b) => a + b;
exports.multiplica = (a, b) => a * b;
```

```js quebrado.js
// NÃO FUNCIONA: a variável passa a apontar para outro objeto
exports = { soma: (a, b) => a + b };
```

---

> [!sim] A regra de ouro
>
> Para exportar um único objeto ou função, substituindo tudo, use `module.exports`. Para apenas “pendurar” funções no objeto que já existe, pode usar `exports`. Na dúvida, use sempre `module.exports`.

## Importando dados — a função require

O `require` é a função que carrega o módulo. Ele procura nesta ordem:

1. **Módulos nativos:** `require("node:http")` carrega um módulo que já vem dentro do Node.
2. **Arquivos:** se o caminho começa com `./` ou `../`, ele procura o arquivo físico.
3. **`node_modules`:** sem caminho relativo, como em `require("dayjs")`, ele procura na pasta `node_modules` e sobe pelas pastas acima até encontrar.

```js app.js
const path = require("node:path"); // nativo
const logger = require("./logger"); // local (o .js é opcional)
const { soma } = require("./utils"); // destructuring do objeto exportado

logger.log(soma(2, 2)); // [LOG]: 4
```

## Por baixo dos panos — o module wrapper

De onde vêm as variáveis `require`, `exports`, `module`, `__filename` e `__dirname`? Elas não são globais do JavaScript. São argumentos de uma função.

Antes de executar o seu código, o Node.js pega o conteúdo do arquivo, **envolve** em uma função e a chama com esses argumentos:

```js
(function (exports, require, module, __filename, __dirname) {
  // SEU CÓDIGO ENTRA AQUI
  const x = 10;
  module.exports = x;
});
```

É por isso que as variáveis declaradas no topo de um arquivo, como `const x`, não vazam para o escopo global. Elas são locais dessa função.

## O sistema de cache — singleton

Isso é crucial para a arquitetura: **os módulos ficam em cache depois da primeira carga.**

Se 10 arquivos fizerem `require("./config")`, o código de `config.js` roda **apenas na primeira vez**. Nas outras nove, o Node devolve o objeto que já está na memória.

Um exemplo de [Singleton](/conceitos/singleton), acidental ou proposital:

```js contador.js
let count = 0;

module.exports = {
  increment: () => count++,
  get: () => count,
};
```

```js a.js
const contador = require("./contador");

contador.increment(); // count vira 1
```

```js b.js
const contador = require("./contador");

console.log(contador.get()); // 1, e NÃO 0: o estado é compartilhado
```

```js main.js
// Os dois arquivos rodam no mesmo processo, nesta ordem
require("./a");
require("./b");
```

Para evitar isso, exporte uma classe ou uma função factory, que cria novas instâncias.

## CommonJS vs. ES Modules

Como Tech Lead, você vai lidar com essa transição. O Node moderno aceita ESM nativamente: basta pôr `"type": "module"` no `package.json`.

| | CommonJS (CJS) | ES Modules (ESM) |
| --- | --- | --- |
| **Sintaxe** | `require` e `module.exports` | `import` e `export` |
| **Carregamento** | Síncrono, durante a execução | Assíncrono, com análise estática |
| **Localização** | O `require` pode ficar dentro de um `if` | O `import` fica fora de blocos e funções |
| **Strict mode** | Opcional | Sempre ativo |
| **Caminho do arquivo** | `__dirname` e `__filename` | `import.meta.dirname` e `import.meta.filename` |

O ESM também tem o `import()` dinâmico, que pode ficar dentro de funções e devolve uma Promise.

## Quando usar qual?

- **Back-end Node legado e muitas ferramentas de CLI:** o CommonJS ainda reina.
- **NestJS e TypeScript:** você escreve com a sintaxe do ESM (`import`), e o compilador gera CommonJS ou ESM na pasta `dist`, conforme a configuração.
- **Novos projetos Node.js:** a tendência é o ESM nativo. Ainda assim, o ecossistema CJS é tão grande que o suporte a ele deve durar muito tempo.
