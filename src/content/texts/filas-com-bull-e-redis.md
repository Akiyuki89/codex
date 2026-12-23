## O problema e a solução

> [!nao] O problema
>
> Tarefas longas ou propensas a falhas (enviar e-mails, processar vídeos, gerar relatórios) não devem ser executadas durante uma requisição HTTP, pois isso atrasaria a resposta ao usuário.

> [!sim] A solução
>
> Usar um sistema de filas. A aplicação principal (o **producer**) adiciona uma tarefa (um **job**) a uma fila. Processos separados e independentes (os **workers** ou **consumers**) escutam essa fila, pegam os jobs e os executam em segundo plano.

---

```fluxo
Producer
Fila no Redis
Worker
```

## Bull e BullMQ

São bibliotecas para Node.js que usam o Redis para gerenciar filas de maneira robusta e confiável. Elas oferecem:

- persistência de jobs;
- tentativas automáticas em caso de falha;
- jobs agendados e recorrentes (cron);
- gerenciamento de prioridades;
- integração com o Bull Board, uma interface à parte para visualizar o estado das filas.

> [!atencao] Bull ou BullMQ?
>
> O Bull está em manutenção e só recebe correções. Para projetos novos, use o BullMQ. Veja também [Filas de tarefas](/conceitos/filas-de-tarefas).

## Exemplo com BullMQ

O producer adiciona um job à fila, e o worker o processa.

```js producer.js
import { Queue } from 'bullmq';

const emailQueue = new Queue('email-queue', { connection: { host: 'redis' } });

export async function sendWelcomeEmail(email) {
  await emailQueue.add('send-email', { to: email, subject: 'Bem-vindo!' });
}
```

```js worker.js
import { Worker } from 'bullmq';

const worker = new Worker('email-queue', async job => {
  console.log(`Enviando e-mail para ${job.data.to} com o assunto "${job.data.subject}"`);

  // Lógica de envio de e-mail aqui...
  await new Promise(res => setTimeout(res, 2000)); // Simula o tempo de envio

  console.log('E-mail enviado!');
}, { connection: { host: 'redis' } });
```

O host `redis` é o nome do serviço no [Docker Compose](/conceitos/redis-com-docker). Fora dele, use `localhost`.
