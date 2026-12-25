## O que são worker threads?

> [!definicao]
>
> **Worker threads** são threads de verdade dentro do mesmo processo. Servem para executar **cálculo pesado** em paralelo, sem travar o event loop.

Cada uma tem o próprio V8 e o próprio event loop. Diferente do [cluster](/conceitos/clusterizacao-e-load-balancing), elas **podem compartilhar memória**.

```animacao
calculo-fora-do-event-loop
```

## O básico — uma thread por tarefa

```js main.js
import { Worker } from "node:worker_threads";

function executar(dados) {
  return new Promise((resolve, reject) => {
    const worker = new Worker(new URL("./worker.js", import.meta.url), {
      workerData: dados,
    });
    worker.once("message", resolve);
    worker.once("error", reject);
    worker.once("exit", (codigo) => {
      if (codigo !== 0) reject(new Error(`Worker saiu com código ${codigo}`));
    });
  });
}

console.log(await executar({ repeticoes: 300_000_000 }));
```

```js worker.js
import { parentPort, workerData } from "node:worker_threads";

let total = 0;
for (let i = 0; i < workerData.repeticoes; i++) total += Math.sqrt(i);

parentPort.postMessage(total);
```

Medimos esse cálculo no Node 26. Na thread principal, o event loop ficou parado por **cerca de 740 ms**. Com o worker, o atraso foi de **1 ms**. Os números mudam de máquina para máquina, mas a diferença continua.

## Quando usar

> [!sim] Trabalho de CPU
>
> Processar imagens, interpretar arquivos enormes, simulações, cálculos estatísticos, inferência de modelos.

> [!nao] Trabalho de espera
>
> Banco, HTTP, filas. Isso já é assíncrono e não ocupa o event loop. Uma thread só acrescentaria custo.

> [!atencao] Parte do Node já faz isso por você
>
> As versões assíncronas de `crypto.scrypt`, `crypto.pbkdf2` e das funções do `zlib` já rodam na thread pool da libuv. Antes de criar um worker, veja se basta trocar a versão `Sync` pela assíncrona.

## Pool de threads

Criar um worker por tarefa é caro, porque cada um inicia um V8. Em carga real, use um **pool**, que reaproveita as threads. A biblioteca mais conhecida é a **Piscina**.

```js pool.js
import { Piscina } from "piscina";

const pool = new Piscina({
  filename: new URL("./calculo.js", import.meta.url).href,
  maxThreads: 4,
  maxQueue: 100, // recusa se a fila passar disso
});

const resultados = await Promise.all([
  pool.run({ repeticoes: 5_000_000 }),
  pool.run({ repeticoes: 5_000_000 }),
]);
```

```js calculo.js
// Com a Piscina, basta exportar a função
export default function calcular({ repeticoes }) {
  let total = 0;
  for (let i = 0; i < repeticoes; i++) total += Math.sqrt(i);
  return total;
}
```

Threads demais disputam os mesmos núcleos. Comece com o número de núcleos disponíveis, ou menos, e meça.

## Passando dados entre threads

- **Copiar (o padrão):** o `postMessage` faz uma cópia. Simples, mas caro com dados grandes.
- **Transferir:** passa a **posse** de um `ArrayBuffer`, sem copiar. Quem enviou deixa de ter acesso.
- **Compartilhar:** um `SharedArrayBuffer` é visto por todas as threads ao mesmo tempo.

```js
const buffer = new ArrayBuffer(50_000_000);

worker.postMessage(buffer, [buffer]); // transfere

console.log(buffer.byteLength); // 0: não é mais seu
```

> [!atencao] Memória compartilhada traz condição de corrida
>
> Duas threads escrevendo no mesmo lugar podem apagar o trabalho uma da outra. O `Atomics` existe para coordenar isso. Só vá por esse caminho se a cópia for, comprovadamente, o gargalo.

## Cluster ou worker threads?

| | Cluster ou PM2 | Worker threads |
| --- | --- | --- |
| Unidade | Processo, isolado | Thread, no mesmo processo |
| Resolve | Atender **mais** requisições | Tirar cálculo pesado do event loop |
| Memória | Separada | Pode ser compartilhada |
| Comunicação | Mensagens entre processos | Mensagens e memória compartilhada |
| Se um cair | Os outros continuam | Um erro não tratado encerra só a thread, se você ouvir o evento `error` |
| Uso típico | Escalar uma API | Descarregar um cálculo |

É comum usar os dois: vários processos atendendo a API, cada um com um pequeno pool de threads.

## Resumo

1. **API com muita carga:** cluster, PM2 ou mais contêineres.
2. **Tarefa que trava o event loop:** worker thread, com pool.
3. **Espera por banco ou rede:** nenhum dos dois. O `async/await` já resolve.
