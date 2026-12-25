## O problema raiz

O Node executa o seu JavaScript em **uma** thread, a do event loop. Para APIs, isso funciona muito bem: enquanto uma requisição espera o banco, outras são atendidas. Mas há dois limites:

### Só um núcleo

Em uma máquina de 8 núcleos, um processo Node aproveita cerca de 1/8 da capacidade. A solução é a **clusterização**, o tema deste artigo.

### Cálculo pesado para tudo

Uma tarefa que ocupa a CPU trava **todas** as requisições. A solução são as [worker threads](/conceitos/worker-threads).

---

As duas se complementam. Não são concorrentes.

## Clusterização

> [!definicao]
>
> O módulo **`cluster`** cria vários processos Node a partir de um **processo primário**. Todos atendem na mesma porta, e o primário distribui as conexões entre eles.

```animacao
um-processo-por-nucleo
```

```js server.js
import cluster from "node:cluster";
import http from "node:http";
import { availableParallelism } from "node:os";

if (cluster.isPrimary) {
  for (let i = 0; i < availableParallelism(); i++) cluster.fork();

  // Se um worker morrer, sobe outro
  cluster.on("exit", (worker, codigo, sinal) => {
    console.warn(`Worker ${worker.process.pid} caiu (${sinal || codigo})`);
    cluster.fork();
  });
} else {
  http
    .createServer((req, res) => res.end(`Atendido pelo PID ${process.pid}\n`))
    .listen(3000);
}
```

Dois pontos importantes em produção:

- **Distribuição:** no Linux e no macOS, o primário entrega uma conexão para cada worker, em rodízio (round-robin). No Windows, quem distribui é o sistema operacional, e a carga pode ficar desigual.
- **Memória isolada:** cada worker é um processo. Um cache, um contador ou uma sessão em um `Map` existe **separado em cada um**.

> [!nao] Estado em memória quebra em silêncio
>
> Com 8 workers, um rate limit em memória deixa passar até 8 vezes o limite, e uma sessão “some” quando a próxima requisição cai em outro worker. Leve esse estado para fora, em geral para o Redis.

## PM2

Em servidores e máquinas virtuais, pouca gente escreve esse código. O **PM2** é um gerenciador de processos que usa o mesmo módulo e acrescenta supervisão, recarga sem queda e monitoramento.

```js ecosystem.config.cjs
module.exports = {
  apps: [
    {
      name: "api",
      script: "./dist/main.js",
      exec_mode: "cluster", // vários processos na mesma porta
      instances: "max", // um por núcleo
      max_memory_restart: "512M", // reinicia se passar disso
      env: { NODE_ENV: "production" },
    },
  ],
};
```

A extensão `.cjs` evita erro em projetos com `"type": "module"`, porque o arquivo usa `module.exports`.

Suba tudo com `pm2 start ecosystem.config.cjs`. No dia a dia, os comandos são estes:

- **`pm2 reload api`:** troca os workers **um a um**, sem deixar a porta sem ninguém. É o maior ganho sobre o `cluster` puro.
- **`pm2 scale api +2`:** aumenta o número de processos na hora.
- **`pm2 monit`:** mostra CPU e memória de cada um.
- **`pm2 logs api`:** junta os logs.

No modo `fork`, os processos não dividem a porta. Para uma API HTTP, use `cluster`.

## Load balancing — dois níveis

### Dentro da máquina

O primário, ou o PM2, distribui entre os workers do **mesmo servidor**.

### Entre máquinas

Nginx, AWS ALB ou NLB distribuem entre **vários servidores ou contêineres**.

---

O balanceador externo pode trabalhar em duas camadas:

- **Camada 4 (NLB):** distribui conexões TCP, sem olhar o conteúdo. Mais simples e rápido.
- **Camada 7 (ALB, Nginx):** entende HTTP. Escolhe o destino pelo caminho ou pelo cabeçalho e verifica a saúde de cada instância.

Uma API REST sem estado não se importa com qual instância atende. Já o **Socket.IO** precisa de dois cuidados:

- **Sticky session:** mantém o mesmo cliente na mesma instância. É necessária enquanto o Socket.IO usar o long polling, que faz várias requisições por conexão.
- **Adapter do Redis:** permite que uma instância envie mensagens a clientes conectados em outra.

Um não substitui o outro.

---

## E em contêineres?

> [!sim] A regra prática
>
> **Máquina virtual com vários núcleos:** use cluster ou PM2. **Kubernetes ou ECS:** use **um processo por contêiner** e deixe o orquestrador criar mais cópias.

Com um limite de 1 CPU por contêiner, o cluster não ganha nada. E ainda atrapalha: o orquestrador vê um contêiner só, sem saber que um dos processos lá dentro caiu.

## Armadilhas

### 1. Cron duplicado

Com 8 workers, uma tarefa agendada roda **8 vezes**. Separe o agendador em um processo próprio ou use uma trava distribuída. No PM2, uma saída simples é agendar só quando `process.env.NODE_APP_INSTANCE === "0"`, mas isso não vale entre máquinas.

### 2. Desligar sem avisar

Trate o `SIGTERM`: pare de aceitar conexões, termine as que estão em andamento e só então feche o banco. Sem isso, cada deploy corta requisições no meio.

```js
process.on("SIGTERM", () => {
  server.close(async () => {
    await pool.end(); // o banco fecha por último
    process.exit(0);
  });

  // Se algo travar, sai de qualquer forma
  setTimeout(() => process.exit(1), 10_000).unref();
});
```

O PM2 envia `SIGINT` por padrão. Use o mesmo tratamento para os dois sinais e aumente o `kill_timeout`, que é de só 1,6 segundo.

### 3. Conexões com o banco

O limite do pool é **por processo**. Com 8 workers e um pool de 20, são até 160 conexões.
