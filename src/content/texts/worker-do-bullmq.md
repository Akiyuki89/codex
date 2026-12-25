> [!definicao]
>
> O **Worker** pega jobs da fila e chama a sua função, o **processor**. O que ela devolve é guardado como resultado. Se lançar erro, o job falha.

> [!analogia] O cozinheiro e as panelas
>
> Com quatro panelas no fogo, ele mexe uma enquanto as outras cozinham: isso é **esperar rede**. Mas se ele precisa sovar massa com as duas mãos, **quatro massas não andam juntas**: isso é CPU.

## Opções

```ts
import { Worker } from "bullmq";

const worker = new Worker(
  "relatorios",
  async (job) => {
    const linhas = await buscarLinhas(job.data.relatorioId);
    await job.updateProgress(50);
    await job.log(`${linhas.length} linhas`);
    return { url: await salvarPdf(linhas) };
  },
  {
    connection,
    concurrency: 10,
    lockDuration: 30_000,    // quanto vale a trava
    stalledInterval: 30_000, // de quanto em quanto procura travados
    autorun: false,          // só começa quando você mandar
  },
);

await prepararTudo();
worker.run();
```

## Um worker para vários tipos

```ts
const worker = new Worker("emails", async (job) => {
  switch (job.name) {
    case "boas-vindas": return enviarBoasVindas(job.data);
    case "recibo": return enviarRecibo(job.data);
    default: throw new Error(`Job desconhecido: ${job.name}`);
  }
}, { connection });
```

## Trabalho pesado de CPU

Passe o **caminho de um arquivo** em vez da função. O BullMQ executa em outro processo, e o seu continua respondendo:

```ts
new Worker("imagens", new URL("./processar-imagem.js", import.meta.url), { connection });
```

No nosso teste, uma conta pesada rodou lá, e o processo principal nunca parou por mais de 36 ms.

> [!nao] Subir a concorrência de um job de CPU
>
> O JavaScript faz uma conta por vez. Com `concurrency: 10`, os dez ficam lentos, a trava vence, e outro worker **repete** o trabalho.

## Limite para a fila toda

`concurrency: 5` em 3 instâncias dá 15. Para um teto geral:

```ts
await fila.setGlobalConcurrency(2); // no máximo 2, some quantos workers houver
```
