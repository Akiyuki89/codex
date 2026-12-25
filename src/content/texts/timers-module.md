## O que é o módulo timers?

> [!definicao]
>
> O módulo **Timers (`timers`)** agenda a execução de funções. As suas funções são **globais**: você pode usar `setTimeout` sem importar nada.

Não pense nele só como “agendar coisas”, mas como a forma de **influenciar a ordem de execução no event loop**.

> [!atencao] O tempo não é exato
>
> `setTimeout(fn, 1000)` não garante a execução em exatamente 1.000 ms. Ele garante **no mínimo** 1.000 ms. Se o event loop passar 3 segundos processando um JSON gigante, o seu timer de 1 segundo só roda depois disso.

## O básico — agendar uma vez ou repetir

### Uma vez com setTimeout

Executa a função uma única vez, depois do tempo indicado. Vive na fase **timers** do event loop.

### Várias vezes com setInterval

Executa a função repetidamente, a cada intervalo.

---

O perigo do `setInterval` aparece com funções **assíncronas**. Ele não espera a Promise terminar: se a tarefa leva 2 segundos e o intervalo é de 1, uma nova execução começa com a anterior ainda em andamento. As execuções se sobrepõem e vão se acumulando.

```animacao
intervalo-sobreposto
```

Para tarefas assíncronas, prefira um `setTimeout` que se reagenda. A próxima execução só é marcada quando a anterior termina.

```js Arriscado
// Se a tarefa levar 2 s, as execuções se sobrepõem
setInterval(tarefaPesada, 1000);
```

```js Seguro
async function executar() {
  try {
    await tarefaPesada();
  } catch (erro) {
    console.error(erro); // uma falha não interrompe o ciclo
  }
  setTimeout(executar, 1000); // 1 s APÓS a conclusão
}

setTimeout(executar, 1000);
```

## O grande debate — três formas de dizer “daqui a pouco”

### setImmediate

Roda na fase **check**, logo depois da fase de I/O. É ideal para quebrar uma tarefa longa em pedaços e deixar o Node atender requisições entre eles.

### setTimeout com 0

Roda na fase **timers**, assim que possível. O zero é, na prática, 1 ms: esse é o valor mínimo.

### process.nextTick

Não faz parte das fases do event loop. Roda assim que a operação atual termina, **antes** de o loop continuar.

---

> [!nao] nextTick recursivo
>
> Uma função que se reagenda com `nextTick` impede o event loop de avançar. O I/O nunca é atendido e o servidor para de responder. O nome disso é **I/O starvation**.

## Cancelamento

Cada função de agendamento devolve um objeto. Guarde-o para poder cancelar:

```js
const timer = setTimeout(() => console.log("Nunca vai rodar"), 5000);

clearTimeout(timer);
```

Há um par para cada uma: `clearTimeout`, `clearInterval` e `clearImmediate`.

> [!atencao] Timer também segura memória
>
> Tudo o que a função agendada usa continua na memória até ela rodar ou ser cancelada. Um `setInterval` esquecido segura esses objetos para sempre.

## Recurso avançado — timers que não seguram o processo

Um timer ativo mantém o processo vivo. O método `.unref()` diz ao Node: “se este timer for a única coisa que sobrou, pode encerrar”.

```js
const timer = setInterval(() => console.log("Verificando..."), 1000);

timer.unref(); // não impede o processo de terminar
// timer.ref(); // volta a segurar o processo
```

## A versão com Promises

```js
import { setTimeout as esperar } from "node:timers/promises";

await esperar(1000);
console.log("Um segundo depois");
```

## Ordem de execução

Em um arquivo CommonJS, a ordem é esta:

1. Código síncrono.
2. `process.nextTick`.
3. Promises (`then` e `await`).
4. `setTimeout` e `setInterval`, na fase timers.
5. `setImmediate`, na fase check.

> [!atencao] Duas ressalvas
>
> No arquivo principal, a ordem entre `setTimeout(fn, 0)` e `setImmediate` **pode variar** de uma execução para outra. Dentro de um callback de I/O, o `setImmediate` sempre vem primeiro. E, no nível principal de um **ES Module**, as Promises rodam antes do `nextTick`, porque o próprio módulo já está sendo executado dentro de uma.

## Desafio prático

Qual é a saída deste código, em CommonJS?

```js desafio.cjs
console.log("1. Início");

setTimeout(() => console.log("2. setTimeout"), 0);
setImmediate(() => console.log("3. setImmediate"));
process.nextTick(() => console.log("4. nextTick"));

console.log("5. Fim");
```

> [!sim] Resposta
>
> Primeiro o código síncrono: `1. Início` e `5. Fim`. Depois, `4. nextTick`, que fura a fila. Por último, `2. setTimeout` e `3. setImmediate`, que podem trocar de lugar entre si.
