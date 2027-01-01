> [!definicao]
>
> No Node.js, o ciclo que busca os recados é feito por uma biblioteca chamada **libuv** e passa por **etapas** em ordem fixa. Além das filas do navegador, há dois recados próprios: **`process.nextTick`** e **`setImmediate`**.

> [!analogia] A ronda do vigia
>
> O vigia faz sempre o **mesmo percurso**: olha os relógios, recolhe a correspondência, passa na sala dos "logo em seguida". E recomeça. Em **cada porta**, antes de seguir, lê todos os bilhetes colados nela: as microtarefas.

```animacao
ronda-do-vigia-js
```

## As etapas

**Uma ronda**

```fluxo
timers | setTimeout e setInterval que venceram
poll | Rede, arquivos: espera aqui se não há mais nada
check | setImmediate
close | Conexões que fecharam
```

Entre um recado e outro, ele esvazia duas filas: primeiro a do `nextTick`, depois a das Promises.

## Tudo junto

```js ordem.cjs
setTimeout(() => console.log('5. setTimeout'), 0)
setImmediate(() => console.log('6. setImmediate'))

Promise.resolve().then(() => console.log('4. promise'))
process.nextTick(() => console.log('3. nextTick'))

console.log('1. começo')
console.log('2. fim do código comum')

const t = Date.now()
while (Date.now() - t < 5);
```

O resultado:

```text saída
1. começo
2. fim do código comum
3. nextTick
4. promise
5. setTimeout
6. setImmediate
```

O laço do fim só garante que o relógio de `0` já tenha vencido quando a ronda começar. Sem ele, a ordem entre `setTimeout` e `setImmediate` **pode variar** de uma execução para outra.

## Depois de ler um arquivo, não varia

```js arquivo.cjs
const fs = require('node:fs')

fs.readFile(__filename, () => {
  setTimeout(() => console.log('setTimeout'), 0)
  setImmediate(() => console.log('setImmediate'))
})
```

O resultado:

```text saída
setImmediate
setTimeout
```

A resposta do arquivo chega na etapa **poll**, e a seguinte é a **check**. O relógio só será olhado na próxima ronda.

## Em módulos ES, uma diferença

```js modulo.mjs
process.nextTick(() => console.log('nextTick'))
Promise.resolve().then(() => console.log('promise'))
```

O resultado:

```text saída
promise
nextTick
```

Inverteu! Um arquivo ES já é executado **dentro** de uma microtarefa. A fila das Promises está sendo esvaziada, e termina antes de o `nextTick` ter vez.

| Recado | Quando |
| --- | --- |
| `process.nextTick` | Antes de tudo; use só para manter compatibilidade |
| `queueMicrotask` | Junto com as Promises |
| `setImmediate` | Depois da entrada e saída: bom para dividir trabalho longo |
| `setTimeout(f, 0)` | Na etapa de relógios; o mínimo é 1 ms |

> [!atencao] Um cálculo longo para o servidor inteiro
>
> No servidor, todas as pessoas dividem **a mesma** ronda. Uma conta de dois segundos segura todos os pedidos. Mande o cálculo para um worker, ou divida em pedaços com `setImmediate` entre eles.
