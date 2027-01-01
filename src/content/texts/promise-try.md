> [!definicao]
>
> **`Promise.try(f)`** chama `f` e embrulha o que acontecer em uma Promise: valor comum, outra Promise ou **erro lançado**. É útil quando você não sabe se a função é síncrona ou assíncrona.

> [!analogia] A caixa de correio do prédio
>
> Uns vizinhos deixam a resposta **na hora**, outros mandam **dias depois**, e há quem **grite na porta**. Com a caixa, tudo chega do mesmo jeito: um envelope. Você só precisa olhar em um lugar.

```animacao
caixa-de-correio-js
```

## O problema

```js problema.mjs
function validar(sabor) {
  if (!sabor) throw new Error('faltou o sabor')   // erro na hora
  return Promise.resolve(`ok, ${sabor}`)          // resposta depois
}

try {
  validar('').catch((e) => console.log('catch da promise:', e.message))
} catch (e) {
  console.log('escapou do .catch:', e.message)
}
```

O resultado:

```text saída
escapou do .catch: faltou o sabor
```

A função explodiu **antes** de devolver uma Promise. O `.catch` nem chegou a existir, e seria preciso tratar erros em dois lugares.

## Com Promise.try

```js resolvido.mjs
function validar(sabor) {
  if (!sabor) throw new Error('faltou o sabor')
  return Promise.resolve(`ok, ${sabor}`)
}

Promise.try(validar, 'uva').then(console.log)
Promise.try(validar, '').catch((e) => console.log('peguei:', e.message))
Promise.try(() => 42).then((n) => console.log('valor comum:', n))
```

O resultado:

```text saída
peguei: faltou o sabor
valor comum: 42
ok, uva
```

Os parâmetros vão depois da função: `Promise.try(validar, 'uva')`.

## Por que não Promise.resolve().then(f)?

Porque isso adia `f` para a próxima microtarefa. O `Promise.try` roda **já**:

```js agora.mjs
Promise.resolve().then(() => console.log('3. com then'))
Promise.try(() => console.log('1. com try'))
console.log('2. código comum')
```

O resultado:

```text saída
1. com try
2. código comum
3. com then
```

| Situação | Use |
| --- | --- |
| Receber uma função de outra pessoa (plugin, callback) | `Promise.try` |
| Dentro de uma função `async` | `try { await f() }` |
| Você sabe que a função é `async` | Chame direto |

> [!nao] Posso usar hoje?
>
> Chegou ao padrão em 2025. Está nos navegadores e no Node.js atuais. Para versões antigas, `new Promise((ok) => ok(f()))` tem o mesmo efeito.

> [!atencao] Não enfeite o que já funciona
>
> Uma função `async` **nunca** lança na hora: o erro dela já sai embrulhado. Envolver `Promise.try` em volta dela não acrescenta nada.
