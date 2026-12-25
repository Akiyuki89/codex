## O que é o módulo util?

> [!definicao]
>
> O módulo **Util (`util`)** é o “canivete suíço” do Node.js: funções criadas para o próprio núcleo do Node que acabaram úteis para todo mundo.

Ele se destaca em duas tarefas: **integrar código legado**, transformando callbacks em Promises, e **depurar**, mostrando o que realmente há dentro de um objeto.

## A ponte para o futuro — de callback para Promise

O `util.promisify` converte funções que seguem o padrão **error-first callback** em funções que devolvem **Promises**.

```js Antes
// Biblioteca antiga, só com callback
const libLegada = {
  processarDados(dados, callback) {
    if (!dados) return callback(new Error("Sem dados"));
    callback(null, `Processado: ${dados}`);
  },
};

libLegada.processarDados("info", (erro, resultado) => {
  if (erro) return console.error(erro);
  console.log(resultado);
});
```

```js Depois
import { promisify } from "node:util";

const processar = promisify(libLegada.processarDados);

try {
  console.log(await processar("info")); // Processado: info
} catch (erro) {
  console.error(erro);
}
```

> [!atencao] O this se perde
>
> Se o método usa `this` por dentro, passe o objeto junto: `promisify(lib.metodo.bind(lib))`.

### Quando a função foge do padrão

Se o callback não segue a ordem `(erro, valor)`, o `promisify` comum interpreta errado. Você pode ensinar a conversão correta com `promisify.custom`:

```js
import { promisify } from "node:util";

function funcaoEstranha(callback) {
  callback("sucesso"); // o valor vem no lugar do erro
}

funcaoEstranha[promisify.custom] = () =>
  new Promise((resolve) => funcaoEstranha(resolve));

const versaoAsync = promisify(funcaoEstranha);
console.log(await versaoAsync()); // sucesso
```

---

## Visão de raio-x — inspect

O `console.log` usa o `util.inspect` por dentro. Para não poluir o terminal, ele resume os níveis mais profundos como `[Object]`. Quando você precisa ver tudo, chame o `inspect` diretamente.

```js
import { inspect } from "node:util";

const objeto = { a: { b: { c: { d: { nome: "Carlos" } } } } };

console.log(objeto);
// { a: { b: { c: [Object] } } }  (perdeu dados)

console.log(inspect(objeto, { depth: null, colors: true }));
// mostra todos os níveis, com cores
```

### Referências circulares

Um objeto que aponta para si mesmo quebra o `JSON.stringify`. O `inspect` detecta e mostra sem erro:

```js
const obj = { a: 1 };
obj.self = obj;

// JSON.stringify(obj) lança TypeError
console.log(inspect(obj)); // <ref *1> { a: 1, self: [Circular *1] }
```

---

## Dados sensíveis fora dos logs

Você não quer senhas nem tokens nos logs. Uma classe pode definir como aparece no `console.log` com o símbolo `inspect.custom`:

```js
import { inspect } from "node:util";

class Usuario {
  constructor(nome, senha, cartao) {
    this.nome = nome;
    this.senha = senha;
    this.cartao = cartao;
  }

  // O Node chama este método ao exibir a instância
  [inspect.custom]() {
    return {
      nome: this.nome,
      senha: "[REDACTED]",
      cartao: `****-${this.cartao.slice(-4)}`,
    };
  }
}

console.log(new Usuario("Ana", "123456", "4111222233334444"));
// { nome: 'Ana', senha: '[REDACTED]', cartao: '****-4444' }
```

> [!nao] Isso não protege o JSON
>
> O `JSON.stringify` **ignora** o `inspect.custom` e mostra a senha inteira. É ele que entra em cena em respostas de API e em muitos loggers. Para esses casos, defina também um método `toJSON()` ou configure a opção de ocultar campos do seu logger, como o `redact` do Pino.

## Outras ferramentas úteis

### Checar tipos com util.types

Mais confiável que `typeof` e `instanceof` para os tipos nativos:

```js
import { types } from "node:util";

types.isDate(new Date()); // true
types.isPromise(Promise.resolve()); // true
types.isAsyncFunction(async () => {}); // true
```

### Avisar que algo vai sair com deprecate

Mantém uma biblioteca interna? Avise antes de remover uma função. O aviso aparece uma vez só.

```js
import { deprecate } from "node:util";

export const funcaoVelha = deprecate(
  () => funcaoNova(),
  "funcaoVelha() está obsoleta. Use funcaoNova().",
  "LIB001",
);
```

### Ler argumentos com parseArgs

Para scripts de linha de comando, sem instalar nada:

```js
import { parseArgs } from "node:util";

// node script.js --porta 3000 --verbose
const { values } = parseArgs({
  options: { porta: { type: "string" }, verbose: { type: "boolean" } },
});

console.log(values.porta, values.verbose); // 3000 true
```

---

## Resumo

1. **Fim do callback hell:** use `promisify` para modernizar bibliotecas antigas.
2. **Depuração de verdade:** quando aparecer `[Object]`, use `inspect(obj, { depth: null })`.
3. **Logs seguros:** `inspect.custom` protege o `console.log`. Para JSON, use `toJSON()` ou o recurso do logger.
