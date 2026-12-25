## O que é o módulo os?

> [!definicao]
>
> O módulo **OS (`os`)** é a sua janela para a máquina em que o Node.js está rodando.

Você não o usa em regras de negócio. Usa para **observabilidade** e para decisões tomadas durante a execução: “quantos workers devo subir?”, “a memória está perigosamente cheia?”.

## Onde estou rodando?

- **`os.platform()`:** o sistema operacional. Devolve `darwin` (macOS), `win32` (Windows, mesmo em 64 bits) ou `linux`.
- **`os.arch()`:** a arquitetura do processador, como `x64` ou `arm64`.

```js
import os from "node:os";

const comando = os.platform() === "win32" ? "dir" : "ls";
```

> [!nao] Não use para montar caminhos
>
> Para isso existe o módulo `path`. O `os.platform()` serve para escolher comandos de terminal ou binários diferentes.

## Quantos núcleos eu tenho?

O Node executa o seu JavaScript em uma única thread. Em um servidor com 16 núcleos, um processo só deixa quase todos parados. Por isso é comum criar **um worker por núcleo**.

O `os.cpus()` lista os núcleos lógicos, com modelo, velocidade e tempos de uso. Para decidir quantos workers criar, use o `os.availableParallelism()`, que diz quantas tarefas o programa pode, de fato, executar em paralelo.

```js
import cluster from "node:cluster";
import os from "node:os";

if (cluster.isPrimary) {
  const total = os.availableParallelism();
  console.log(`Criando ${total} workers`);

  for (let i = 0; i < total; i++) cluster.fork();
} else {
  // O código do servidor, que roda em cada worker
  console.log(`Worker ${process.pid} iniciado`);
}
```

> [!atencao] Contêiner enxerga a máquina inteira
>
> Dentro do Docker, `os.cpus()` mostra os núcleos do **host**, e não o limite do contêiner. Em um host de 16 núcleos com `--cpus=2`, ele devolve 16. Criar 16 workers ali só faz com que disputem os mesmos 2 núcleos. O `availableParallelism()` respeita o limite nas versões atuais do Node e devolve 2.

## Quanta memória eu tenho?

- **`os.totalmem()`:** o total de RAM da máquina, em bytes.
- **`os.freemem()`:** a RAM disponível no momento, em bytes.

```js
import os from "node:os";

const emMB = (bytes) => Math.round(bytes / 1024 / 1024);

export function statusDaMemoria() {
  const total = os.totalmem();
  const livre = os.freemem();
  const uso = ((total - livre) / total) * 100;

  return { totalMB: emMB(total), livreMB: emMB(livre), uso: `${uso.toFixed(1)}%` };
}

// { totalMB: 16384, livreMB: 4502, uso: "72.5%" }
```

> [!atencao] Livre ou disponível?
>
> O Linux usa a RAM ociosa como cache de disco e a devolve quando alguém precisa. Por isso, a memória “livre” do sistema parece sempre baixa. As versões atuais do Node já consideram esse cache no `freemem()`, mas outras ferramentas podem mostrar um número bem menor.

Em contêineres, `totalmem()` e `freemem()` também falam do **host**. Para saber o limite do contêiner, use `process.constrainedMemory()` e `process.availableMemory()`.

## Outros recursos úteis

- **`os.homedir()`:** a pasta do usuário. Útil para guardar a configuração de uma ferramenta de linha de comando.
- **`os.uptime()`:** há quantos segundos o **sistema** está ligado. O tempo do seu processo é `process.uptime()`.
- **`os.EOL`:** a quebra de linha do sistema: `\n` no Linux e no macOS, `\r\n` no Windows.
- **`os.loadavg()`:** a carga média do sistema em 1, 5 e 15 minutos. No Windows, devolve sempre zeros.

## Resumo

Uma aplicação robusta pergunta ao `os`:

1. **“Quantos braços eu tenho?”** Use `availableParallelism()` para definir os workers.
2. **“Quanto espaço eu tenho?”** Use `freemem()` ou, em contêiner, `process.availableMemory()`.
3. **“Onde eu estou?”** Use `platform()` para executar os comandos certos.

## Desafio prático

Rode este monitor e responda: por que o **load average** é diferente do uso de CPU instantâneo?

```js monitor.js
import os from "node:os";
import { statusDaMemoria } from "./memoria.js";

setInterval(() => {
  const [umMinuto] = os.loadavg();

  console.clear();
  console.log(`Plataforma: ${os.platform()} (${os.arch()})`);
  console.log(`Memória em uso: ${statusDaMemoria().uso}`);
  console.log(`Load average (1 min): ${umMinuto.toFixed(2)}`);
  console.log(`Paralelismo: ${os.availableParallelism()}`);
}, 1000);
```

> [!sim] Resposta
>
> O load average é uma **média ao longo do tempo** de quantas tarefas estavam executando ou esperando a vez. No Linux, também conta quem espera o disco. Já o uso de CPU é a ocupação **naquele instante**. Um load de 8 em uma máquina de 4 núcleos indica fila, mesmo com a CPU sempre em 100%.
