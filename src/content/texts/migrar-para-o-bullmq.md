> [!definicao]
>
> Migrar é fazer Bull e BullMQ **rodarem juntos** por um tempo: os jobs novos vão para a fila nova, e a antiga esvazia sozinha.

> [!analogia] Mudar de caixa sem fechar a loja
>
> Você abre o caixa novo ao lado e manda **quem chega** para ele. Quem já estava na fila antiga é atendido lá mesmo. Quando ela acaba, você fecha.

## O passo a passo

```animacao
migrar-sem-parar
```

1. **Torne os jobs idempotentes.** Durante a troca, algo pode rodar duas vezes.
2. **Escolha uma fila** pouco crítica.
3. **Suba o worker novo** em uma fila de outro nome, ou com outro `prefix`.
4. **Mude o producer.** O worker antigo continua, até esvaziar.
5. **Compare** falhas, duração e backlog.
6. **Desligue** o antigo quando `getJobCounts()` zerar, **incluindo os atrasados**.

> [!nao] Reusar o mesmo nome e prefixo
>
> As chaves são parecidas, mas o conteúdo não. Os dois se atrapalham no mesmo lugar.

## O que muda no código

| Bull | BullMQ |
| --- | --- |
| `queue.process(5, fn)` | `new Worker(nome, fn, { concurrency: 5 })` |
| `queue.on("global:completed")` | `new QueueEvents(nome).on("completed")` |
| `repeat: { cron }` | `upsertJobScheduler(id, { pattern })` |
| Opção `redis` | Opção `connection` |
| `limiter` na fila | `limiter` no worker |
| `job.progress(50)` | `job.updateProgress(50)` |
| `attemptsMade` conta só falhas | Conta toda execução terminada |

> [!atencao] Não esqueça das agendas
>
> As repetições antigas continuam criando jobs. Remova cada uma no Bull antes de criar no BullMQ, ou o resumo diário sai em dobro.
