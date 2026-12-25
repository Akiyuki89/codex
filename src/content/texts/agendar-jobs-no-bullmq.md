> [!definicao]
>
> Um **Job Scheduler** é uma agenda guardada no Redis. Na hora marcada, ela coloca um job novo na fila.

> [!analogia] O despertador da cozinha
>
> Existe **um** despertador na parede. Se três cozinheiros forem ajustá-lo para as 8h, ele continua sendo um só e toca uma vez.
>
> Já se cada um trouxer o próprio, tocam três. É o que acontece com um cron dentro de cada instância.

## Criar a agenda

```animacao
uma-agenda-para-todos
```

```ts
await relatorios.upsertJobScheduler(
  "resumo-diario",                                   // o id da agenda
  { pattern: "0 8 * * *", tz: "America/Sao_Paulo" }, // quando
  { name: "resumo", data: { tipo: "diario" }, opts: { attempts: 3 } },
);
```

Ou em intervalos fixos: `{ every: 60_000 }`.

*Upsert* quer dizer "crie, ou atualize se já existe". Por isso, chame na inicialização de **todas** as instâncias. No teste com três ao mesmo tempo, a agenda foi uma só.

## Mudar o horário

Use o **mesmo id** com o horário novo. A agenda antiga é substituída:

```ts
await relatorios.upsertJobScheduler("resumo-diario", { pattern: "0 9 * * *", tz: "America/Sao_Paulo" });

await relatorios.getJobSchedulers();               // lista
await relatorios.removeJobScheduler("resumo-diario"); // apaga
```

> [!atencao] Tirar do código não apaga
>
> A agenda mora no Redis. Se você remover a chamada e não chamar `removeJobScheduler`, ela **continua** criando jobs.

## E o "repeat"?

> [!nao] O jeito antigo falha em silêncio
>
> `add("resumo", {}, { repeat: { every: 1000 } })` era o caminho até a versão 5. No **BullMQ 6** ele foi removido: no nosso teste, o job entrou, rodou uma vez e **nunca repetiu**, sem erro.

> [!sim] Se a execução passar do intervalo
>
> O próximo job só é criado quando o anterior **começa**. Se o trabalho demora mais do que o intervalo, a agenda atrasa em vez de acumular.
