## filas-de-tarefas
- O que é demorado vai para uma fila no Redis, e um worker executa depois da resposta.
- Uma tarefa pode rodar mais de uma vez: torne-a idempotente. E guarde o id, não o registro inteiro.
- Use o Redis com `noeviction` e encerre o worker com calma, para não cortar uma tarefa no meio.

## novas-tentativas-no-bullmq
- A tarefa que falha é repetida, com espera fixa ou exponencial (backoff).
- O `jitter` espalha os horários, para que todas não voltem juntas.
- Dado inválido não melhora com repetição: lance `UnrecoverableError`.
