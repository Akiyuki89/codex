> [!definicao]
>
> **Profiling** é medir **onde** a aplicação gasta tempo e memória enquanto trabalha. Ele troca o “eu acho que é o banco” por uma linha de código com um número ao lado.

> [!analogia] O exame antes da cirurgia
>
> Ninguém opera porque o paciente “parece cansado”. Primeiro vem o exame, que mostra o lugar exato.
>
> Otimizar sem medir é operar no escuro. Às vezes acerta. Quase sempre deixa uma cicatriz à toa.

## Primeiro, os sinais

Olhe estes números antes de abrir qualquer ferramenta:

| Sinal | O que revela |
| --- | --- |
| **Throughput** | Quantas requisições por segundo você atende |
| **p50, p95, p99** | O tempo da maioria e o dos azarados |
| **Error rate** | Se está rápido porque está falhando |
| **Event loop delay** | Se há CPU demais no processo |
| **Heap e RSS** | Se a memória só cresce |
| **Latência do banco** | Se a espera é lá fora |
| **Queue lag** | Se os workers não dão conta |
| **Uso dos serviços externos** | Se quem está no limite é o vizinho |

A **média mente**. Se 99 pedidos levam 10 ms e um leva 5 segundos, a média é 60 ms, e alguém esperou 5 segundos.

## Qual ferramenta usar

```ramos
Qual é o sintoma?
CPU alta: CPU profile, para achar a função
Lento, com CPU baixa: tracing, para achar a espera
Memória que só cresce: heap snapshot
```

## O event loop

O Node executa o seu JavaScript em **uma** thread. Uma função que ocupa a CPU por 300 ms para **todas** as requisições, inclusive a de verificação de saúde:

```animacao
event-loop-bloqueado
```

Meça o atraso o tempo todo, porque ele custa quase nada:

```ts event-loop.monitor.ts
import {
  Injectable,
  Logger,
  type OnApplicationShutdown,
  type OnModuleInit,
} from '@nestjs/common';
import { monitorEventLoopDelay } from 'node:perf_hooks';

const INTERVAL_MS = 10_000;

@Injectable()
export class EventLoopMonitor implements OnModuleInit, OnApplicationShutdown {
  private readonly logger = new Logger(EventLoopMonitor.name);
  private readonly histogram = monitorEventLoopDelay({ resolution: 20 });
  private timer: NodeJS.Timeout;

  onModuleInit() {
    this.histogram.enable();
    this.timer = setInterval(() => this.report(), INTERVAL_MS);
  }

  report() {
    // Os valores vêm em nanossegundos
    const p99 = Math.round(this.histogram.percentile(99) / 1e6);
    const max = Math.round(this.histogram.max / 1e6);
    if (max > 100) this.logger.warn({ event: 'event_loop_lag', p99, max });
    this.histogram.reset();
  }

  onApplicationShutdown() {
    clearInterval(this.timer);
    this.histogram.disable();
  }
}
```

Com `resolution: 20`, um processo tranquilo marca perto de 20 ms. O que importa é o quanto passa disso.

## CPU profile, passo a passo

```bash
# 1. Inicie com o profiler ligado
node --cpu-prof --cpu-prof-dir=./profiles dist/main.js

# 2. Em outro terminal, gere carga: 50 conexões por 20 segundos
npx autocannon -c 50 -d 20 http://localhost:3000/orders

# 3. Volte ao primeiro e encerre com Ctrl+C: o arquivo é gravado na saída
```

> [!atencao] O arquivo não apareceu?
>
> O perfil só é gravado se o processo encerrar **com calma**. Chame `app.enableShutdownHooks()` no `main.ts`. Sem isso, o Ctrl+C mata o processo, e o perfil some junto.

Abra o `.cpuprofile` no Chrome (DevTools → Performance → carregar) ou no VS Code. No **flame graph**, a largura é o tempo:

- **Barra larga na ponta da pilha:** é ela que está gastando CPU. Comece por aí. No Chrome, a ponta fica embaixo.
- **Barra larga com outras depois dela:** só chamou quem gasta. Siga até a ponta.
- **`JSON.stringify`, `validate`, `transform`:** são os [hot paths](/conceitos/hot-paths) mais comuns em uma API.
- **`(garbage collector)` largo:** você cria objetos demais.

## Achei. E agora?

Nesta ordem, da mais barata para a mais cara:

1. **Não fazer:** paginar, cortar campos, guardar em [cache](/conceitos/caching-estrategico).
2. **Fazer melhor:** trocar o algoritmo ou a biblioteca.
3. **Fazer em outro momento:** mandar para uma [fila](/conceitos/filas-de-tarefas).
4. **Fazer em outra thread:** `worker_threads`, para o que é CPU pura e precisa da resposta na hora.

Meça de novo depois. Sem o segundo número, você não sabe se melhorou.

## Erros comuns

### 1. Medir em desenvolvimento

Dez linhas no banco e um usuário não mostram nada. Use volume e carga parecidos com os reais.

### 2. Gerador de carga na mesma máquina

Ele disputa a CPU com a API, e você mede os dois.

### 3. Achar que `async` libera a CPU

`async` libera durante a **espera**. Um `for` de um milhão de voltas dentro de uma função `async` bloqueia igual.
