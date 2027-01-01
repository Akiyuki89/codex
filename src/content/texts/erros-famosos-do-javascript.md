> [!definicao]
>
> As mensagens que todo mundo encontra, com a **causa mais comum** e o **primeiro lugar para olhar**.

> [!analogia] O dicionário de viagem
>
> Em outro país, a placa parece ameaçadora. Você abre o dicionário: dizia "**empurre**". As mensagens de erro também são assim: assustam em inglês, e quase sempre dizem exatamente o que houve.

```animacao
dicionario-de-viagem-js
```

## Provocados de propósito

```js erros.js
const pedido = {}
const casos = {
  'pedido.cliente.nome': () => pedido.cliente.nome,
  'pedido.total()': () => pedido.total(),
  'pedidos.length': () => pedidos.length,
  'const x = 1; x = 2': () => { const x = 1; x = 2 },
  'usar antes do let': () => { y; let y = 1 },
  'for (const a of {})': () => { for (const a of {}); },
  "JSON.parse('<html>')": () => JSON.parse('<html>'),
  'JSON.stringify(circular)': () => { const o = {}; o.o = o; JSON.stringify(o) },
  'função sem fim': () => { const f = () => f(); f() },
  'new (() => {})': () => { const F = () => {}; new F() },
  '1n + 1': () => 1n + 1,
}
for (const [codigo, f] of Object.entries(casos)) {
  try { f() } catch (e) { console.log(`${codigo}\n    ${e.name}: ${e.message.split('\n')[0]}`) }
}
```

O resultado:

```text saída
pedido.cliente.nome
    TypeError: Cannot read properties of undefined (reading 'nome')
pedido.total()
    TypeError: pedido.total is not a function
pedidos.length
    ReferenceError: pedidos is not defined
const x = 1; x = 2
    TypeError: Assignment to constant variable.
usar antes do let
    ReferenceError: Cannot access 'y' before initialization
for (const a of {})
    TypeError: {} is not iterable
JSON.parse('<html>')
    SyntaxError: Unexpected token '<', "<html>" is not valid JSON
JSON.stringify(circular)
    TypeError: Converting circular structure to JSON
função sem fim
    RangeError: Maximum call stack size exceeded
new (() => {})
    TypeError: F is not a constructor
1n + 1
    TypeError: Cannot mix BigInt and other types, use explicit conversions
```

As frases são do V8 (Chrome, Edge e Node.js). Firefox e Safari dizem o mesmo com outras palavras.

## O que olhar primeiro

| Mensagem | Olhe |
| --- | --- |
| `Cannot read properties of undefined (reading 'nome')` | O que vem **antes** de `.nome`. Chegou vazio? Faltou `await`? |
| `... of null (reading ...)` | Um `querySelector` que não achou nada |
| `X is not a function` | Nome errado, `import` errado, ou uma variável com o mesmo nome |
| `X is not defined` | Erro de digitação ou `import` esquecido |
| `Cannot access 'X' before initialization` | Usou acima do `const`; ou dois módulos se importam em círculo |
| `Assignment to constant variable` | Troque `const` por `let`, ou crie outra variável |
| `X is not iterable` | Não é lista. É objeto? `Object.entries`. É `undefined`? |
| `Unexpected token '<', "<!DOCTYPE "...` | O servidor mandou HTML: confira o status |
| `Converting circular structure to JSON` | O objeto aponta para si mesmo |
| `Maximum call stack size exceeded` | Função que se chama sem parar |

## Ao ler o arquivo

Estes impedem **tudo** de rodar:

| Mensagem | Causa |
| --- | --- |
| `Unexpected end of input` | Faltou fechar `}` ou `)` |
| `Unexpected identifier 'x'` | Faltou vírgula ou operador |
| `missing ) after argument list` | Aspas dentro de aspas, ou parêntese |
| `Cannot use import statement outside a module` | Falta `type="module"`, ou `"type": "module"` no `package.json` |
| `Identifier 'x' has already been declared` | Dois `const` com o mesmo nome |
| `await is only valid in async functions...` | Falta `async` |

## Na rede e no Node.js

| Mensagem | Causa |
| --- | --- |
| `Failed to fetch` | Rede, endereço ou CORS |
| `blocked by CORS policy` | O servidor não autorizou a sua página |
| `ERR_MODULE_NOT_FOUND`, `Cannot find module` | Caminho errado, falta `.js`, ou faltou `npm install` |
| `EADDRINUSE` | A porta já está ocupada por outro programa |
| `ECONNREFUSED` | Ninguém escuta naquela porta |
| `ENOENT` | O arquivo não existe **a partir da pasta atual** |
| `heap out of memory` | Dados demais ou vazamento |

## O método

- Leia a **primeira** linha inteira, com calma.
- Ache na pilha a primeira linha que é **sua**.
- Imprima o que está à esquerda do ponto.
- Só depois copie a mensagem para a busca, **sem** os nomes do seu projeto.

> [!atencao] O ?. que esconde
>
> Pôr `pedido?.cliente?.nome` faz o erro sumir, e a tela mostra um espaço vazio. Se o cliente **deveria** existir, o erro estava certo. Descubra por que ele não veio.
