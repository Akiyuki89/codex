## O que é uma Promise?

Enquanto os [callbacks](/conceitos/callbacks) tratam de **agendar uma execução** (“faça isto quando acabar”), as Promises tratam de **valores futuros** e de **confiabilidade**.

> [!definicao]
>
> Uma **Promise** é um objeto que representa o sucesso ou a falha futura de uma operação assíncrona.

## Você recupera o controle

Lembra da inversão de controle nos callbacks? Você entregava o seu código para uma biblioteca de terceiros executar.

Com **Promises**, a função assíncrona não executa o seu callback: ela devolve um objeto, e **você** decide o que fazer com ele.

> [!sim] A garantia
>
> Uma Promise só pode ser resolvida (sucesso) ou rejeitada (erro) **uma única vez**. Depois disso, ela não muda mais. Isso elimina o risco de uma biblioteca chamar o seu código de sucesso várias vezes por acidente.

## A máquina de estados

Uma Promise é, na essência, uma máquina com três estados:

- **Pending (pendente):** o estado inicial. A operação ainda está em andamento.
- **Fulfilled (realizada):** a operação terminou com sucesso e tem um **valor**.
- **Rejected (rejeitada):** a operação falhou e tem um **motivo** (o erro).

Quando sai de `pending`, a Promise está **settled** (concluída). Tentar mudar o estado de novo não faz nada, e nenhum erro aparece.

## A microtask queue

Aqui está o detalhe técnico que explica a ordem de execução no Node.js. O `setTimeout` e o I/O vão para a fila de **macrotasks**. Já os callbacks de Promises (`.then`, `.catch` e `.finally`) vão para a **microtask queue**.

> [!sim] A regra de ouro do event loop
>
> Ele **esvazia completamente** a fila de microtasks antes de passar para a próxima macrotask.

```js
console.log("1. Início");

setTimeout(() => {
  console.log("4. setTimeout (macrotask)");
}, 0);

Promise.resolve().then(() => {
  console.log("3. Promise (microtask)"); // fura a fila do setTimeout!
});

console.log("2. Fim");
```

```text Saída
1. Início
2. Fim
3. Promise (microtask)
4. setTimeout (macrotask)
```

> [!atencao] O risco
>
> Se uma Promise criar outra sem parar, a fila de microtasks nunca esvazia. O event loop trava, e nenhum I/O (rede ou disco) é processado. É a **starvation** das macrotasks.

## Encadeamento e propagação de erros

O `.then()` sempre devolve uma **nova Promise**, e isso permite encadear. Se você devolver um valor simples dentro dele, esse valor é “embrulhado” em uma Promise resolvida para o próximo `.then`.

Também não é preciso tratar o erro em cada etapa: ele “borbulha” até o primeiro `.catch`.

```js
buscarUsuario(id)
  .then((usuario) => buscarPermissoes(usuario.role)) // devolve uma Promise
  .then((permissoes) => validarAcesso(permissoes)) // devolve um booleano
  .then((temAcesso) => {
    if (!temAcesso) throw new Error("Acesso negado"); // vai para o catch
    return "Sucesso";
  })
  .catch((err) => {
    // Captura erros de qualquer uma das etapas acima
    console.error("Erro no fluxo:", err);
  });
```

## Orquestração de concorrência

Quatro métodos esperam várias Promises de uma vez. O que muda é quando eles terminam:

| Método | Termina quando | Use para |
| --- | --- | --- |
| `Promise.all` | **Todas** dão certo, ou a primeira falha | Precisar de todas as respostas |
| `Promise.allSettled` | **Todas** terminam, bem ou mal | Tarefas independentes |
| `Promise.race` | A **primeira** termina, bem ou mal | Timeouts |
| `Promise.any` | A **primeira** dá certo | Redundância |

### Promise.all: o tudo ou nada

Se **uma** falhar, ele rejeita na hora (fail-fast). As outras operações continuam rodando, mas os resultados delas são ignorados.

### Promise.allSettled: a resiliente (ES2020)

Boa para enviar e-mail a três usuários ou notificar o Slack: a falha de uma tarefa não quebra o fluxo. Devolve uma lista com `{ status: "fulfilled", value }` ou `{ status: "rejected", reason }`.

### Promise.race: a mais rápida

Coloque a consulta ao banco para correr contra um `setTimeout` de 5 segundos. Quem terminar primeiro define o resultado. A consulta que perdeu não é cancelada.

### Promise.any: o primeiro sucesso (ES2021)

Chame três APIs de CEP e use a primeira que responder com sucesso. Só rejeita se **todas** falharem, com um `AggregateError`.

---

## Anti-patterns comuns

### 1. Constructor anti-pattern

É envolver em `new Promise` um código que já devolve uma Promise.

```js Ruim
function getUser() {
  return new Promise((resolve, reject) => {
    db.findUser().then((u) => resolve(u)).catch((e) => reject(e));
  });
}
```

```js Bom
function getUser() {
  return db.findUser(); // apenas devolva a Promise original!
}
```

### 2. Nesting hell

É o callback hell com Promises: `.then()` dentro de `.then()`, sem necessidade. A solução é sempre devolver a Promise e encadear no nível de cima.

### 3. Dangling promises (promessas soltas)

É iniciar uma Promise sem `return`, sem `await` e sem `.catch`. Ninguém espera por ela, e o processo pode ser encerrado antes de ela terminar.

Se ela falhar, vira uma **unhandled rejection**. Desde o Node 15, isso **derruba o processo**, com código de saída 1.

---

## Resumo

A Promise é a “cola” da arquitetura assíncrona moderna. Mesmo com [async/await](/conceitos/async-await), você usa Promises por baixo dos panos: o `async` faz a função devolver uma Promise, e o `await` pausa a função até a Promise terminar.
