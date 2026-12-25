> [!definicao]
>
> Um **job** é uma tarefa na fila: um nome, os dados e o histórico. O **estado** diz em que ponto ela está.

> [!analogia] A comanda muda de lugar
>
> No balcão, ela **espera**. Na mão do cozinheiro, está **ativa**. No espeto, está **concluída**. Se o prato queimou, vai para a pilha dos **problemas**, com um bilhete explicando.

## O caminho

```animacao
estados-de-um-job
```

| Estado | O que significa |
| --- | --- |
| `waiting` | Na fila, esperando um worker |
| `prioritized` | Esperando, com prioridade definida |
| `delayed` | Marcado para depois, ou aguardando nova tentativa |
| `active` | Um worker está executando |
| `waiting-children` | Um job pai esperando os filhos |
| `completed` | Terminou, com o resultado guardado |
| `failed` | Acabaram as tentativas, com o erro guardado |

## Consultar

```ts
const job = await fila.getJob("relatorio-91");

console.log(await job?.getState());    // "completed"
console.log(job?.returnvalue);         // o que o worker devolveu
console.log(job?.failedReason);        // a mensagem do último erro
console.log(await fila.getJobCounts()); // quantos há em cada estado
```

> [!atencao] No BullMQ 6, "paused" deixou de ser estado
>
> Ao pausar a fila, os jobs aparecem em `waiting`. Código antigo que contava `paused` precisa ser revisto.
