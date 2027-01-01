> [!definicao]
>
> **Latência** é a demora entre pedir e receber. No Redis, o normal é **menos de 1 milissegundo**. Quando há **picos**, a média esconde, e alguns visitantes sofrem. O Redis tem ferramentas para pegá-los.

> [!analogia] A média não conta o dia ruim
>
> "Em média, a pizza sai em 20 minutos." Parece bom. Mas 99 saíram em 15, e **uma demorou 8 horas**. Para a média, tudo certo; para a Rosa, a noite acabou. O Beto passou a anotar só **os atrasos grandes**, com a hora e o que acontecia na cozinha. Em uma semana, percebeu: sempre na hora da **entrega de farinha**.

```animacao
atraso-da-farinha-redis
```

## Medir de onde você está

```bash
timeout 3 redis-cli --latency -i 1
```

```text saída
min: 0.102 | max: 0.531 | média: 0.167 | medidas: 99
```

Em milissegundos. Rode **da máquina do seu site**, e não da do Redis: assim a rede entra na conta.

| Média | Leitura |
| --- | --- |
| Até 0,3 ms | Mesma máquina ou mesma rede. Ótimo |
| 0,5 a 1 ms | Mesma região na nuvem, zonas diferentes. Normal |
| 10 ms ou mais | Cidades diferentes. Aproxime o site do Redis |

`--latency-history` guarda uma linha a cada 15 segundos. `--intrinsic-latency 10`, rodado **na máquina do servidor**, mede quanto o próprio sistema atrasa, sem Redis nenhum.

## Ligar o monitor de picos

De fábrica, está desligado. Diga a partir de quantos milissegundos é "pico":

```text conversa
> CONFIG SET latency-monitor-threshold 5
OK
> LATENCY LATEST
1) 1) "command"
   2) (integer) 1798826648
   3) (integer) 17
   4) (integer) 649
> LATENCY HISTORY command
1) 1) (integer) 1798826647
   2) (integer) 649
2) 1) (integer) 1798826648
   2) (integer) 17
```

Em `LATENCY LATEST`: o tipo de evento, quando foi o último, quanto demorou e o **pior de todos**. `command` quer dizer "um comando demorado".

| Evento | Causa |
| --- | --- |
| `command` | Um comando lento. Veja o `SLOWLOG` |
| `fork` | Criar o processo filho para gravar. Memória grande demais |
| `aof-fsync-always`, `aof-write-pending-fsync` | O disco não acompanha |
| `expire-cycle` | Chaves demais vencendo juntas |
| `eviction-cycle` | Memória cheia, expulsando chaves |
| `active-defrag-cycle` | A arrumação da memória |

## Pedir um palpite

```text conversa
> LATENCY DOCTOR
"Dave, I have observed latency spikes in this Redis instance. You don't mind talking about it, do you Dave?\n\n1. command: 2 latency spikes (average 333ms, mean deviation 316ms, period 0.50 sec). Worst all time event 649ms.\n\nI have a few advices for you:\n\n- Your current Slow Log configuration only logs events that are slower than your configured latency monitor threshold. Please use 'CONFIG SET slowlog-log-slower-than 5000'.\n- Check your Slow Log to understand what are the commands you are running which are too slow to execute. Please check https://redis.io/commands/slowlog for more information.\n- Deleting, expiring or evicting (because of maxmemory policy) large objects is a blocking operation. If you have very large objects that are often deleted, expired, or evicted, try to fragment those objects into multiple smaller objects.\n"
```

Ele fala como o computador HAL, do filme *2001: Uma Odisseia no Espaço* ("Dave, observei picos…"). Atrás da brincadeira, há conteúdo: conta os picos, a média e a pior marca de cada evento, e lista sugestões. Aqui, manda olhar o `SLOWLOG`.

`LATENCY RESET` recomeça a contagem.

## O retrato por comando

Este vem ligado e não depende do monitor:

```bash
redis-cli INFO latencystats | grep -E 'set:|keys:'
```

```text saída
latency_percentiles_usec_set:p50=1.003,p99=10.047,p99.9=31.103
latency_percentiles_usec_config|set:p50=13.055,p99=13.055,p99.9=13.055
latency_percentiles_usec_keys:p50=17301.503,p99=27787.263,p99.9=27787.263
```

Como ler: `p50` é "metade foi mais rápida que isto"; `p99`, "99 em cada 100"; `p99.9`, "999 em cada 1.000". Os tempos estão em **microssegundos**. Um `p99` distante do `p50` é sinal de picos.

`LATENCY HISTOGRAM set` mostra a distribuição completa.

## As causas mais comuns

```ramos
O que os picos têm em comum?
Acontecem a cada poucos minutos -> Gravação em disco: fotos menos frequentes, ou na réplica
Coincidem com a hora cheia -> Milhares de chaves vencendo juntas: espalhe os prazos
Aparecem com um comando no SLOWLOG -> Troque o comando ou divida a chave
Só na primeira ordem de cada pedido -> Conexão nova toda vez: use um pool
Sem padrão, em servidor de nuvem -> Vizinho barulhento ou páginas gigantes do Linux
```

Sobre a última: o Linux tem um recurso chamado *transparent huge pages*, que causa pausas ao gravar. O Redis já tenta se proteger dele. Se você vir o aviso no registro, siga a instrução que ele mesmo dá.

> [!atencao] Não persiga microssegundos
>
> De 0,2 para 0,1 milissegundo, ninguém percebe. Uma página que faz **100 ordens em fila** gasta 20 milissegundos só em idas e voltas. Juntá-las em uma viagem ganha mais que qualquer ajuste no servidor.
