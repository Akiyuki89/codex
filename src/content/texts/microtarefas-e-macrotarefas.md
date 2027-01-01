> [!definicao]
>
> Os recados assíncronos esperam em **duas filas**. A de **microtarefas** recebe o que vem das Promises. A de **tarefas** (ou macrotarefas) recebe `setTimeout`, cliques e respostas da rede. A de microtarefas tem **prioridade total**.

> [!analogia] O caixa do banco
>
> Há uma fila comum. Mas, entre um cliente e outro, o caixa resolve **todos os bilhetinhos** que os colegas deixaram no balcão. Se, ao resolver um, aparece mais um bilhete, ele resolve também. Só quando o balcão está limpo ele chama "**próximo**".

```animacao
bilhetes-do-caixa-js
```

## A ordem

```js ordem.js
console.log('1. código comum')

setTimeout(() => console.log('5. setTimeout'), 0)

Promise.resolve()
  .then(() => console.log('3. promise'))
  .then(() => console.log('4. outra promise'))

console.log('2. código comum')
```

O resultado:

```text saída
1. código comum
2. código comum
3. promise
4. outra promise
5. setTimeout
```

A segunda Promise só entrou na fila **depois** da primeira rodar, e mesmo assim passou na frente do `setTimeout`.

**Uma volta completa**

```fluxo
Código comum | Roda até a pilha esvaziar
Microtarefas | Todas, inclusive as que surgirem
Tela | O navegador pode pintar
Próxima tarefa | Uma só: um clique, um setTimeout
```

## Onde o await entra

```js await.js
async function pedir() {
  console.log('2. dentro, antes do await')
  await null
  console.log('4. dentro, depois do await')
}

console.log('1. antes')
pedir()
console.log('3. depois de chamar')
```

O resultado:

```text saída
1. antes
2. dentro, antes do await
3. depois de chamar
4. dentro, depois do await
```

A função `async` roda normalmente **até o primeiro `await`**. O resto vira uma microtarefa, mesmo que não haja nada para esperar.

## Quem vai para onde

| Microtarefa | Tarefa |
| --- | --- |
| `.then`, `.catch`, `.finally` | `setTimeout`, `setInterval` |
| O que vem depois de um `await` | Cliques, teclas |
| `queueMicrotask(f)` | Mensagens entre janelas |
| `MutationObserver` | Resposta da rede chegando |

## Dá para travar a tela com microtarefas

```js
function semFim() {
  Promise.resolve().then(semFim)   // nunca deixa a tela pintar
}
```

Como o caixa só chama o próximo com o balcão limpo, um bilhete que gera outro bilhete **para tudo**, igual a um `while (true)`. Com `setTimeout(semFim, 0)`, a tela respira entre uma volta e outra.

> [!atencao] Não escreva código que dependa disso
>
> Se o seu programa só funciona porque uma Promise roda antes de um `setTimeout`, ele está por um fio. Diga a ordem com `await`. Conhecer as filas serve para **entender** o que acontece, e para responder em entrevistas.
