> [!definicao]
>
> **`redis-benchmark`** finge ser muitos clientes, manda uma enxurrada de ordens e mede **quantas por segundo** e **quanto demorou** cada uma. Serve para comparar duas situações **na mesma máquina**.

> [!analogia] O teste antes da inauguração
>
> Antes de abrir, o Beto chamou **cinquenta primos** e mandou todos pedirem ao mesmo tempo. Descobriu quantos pedidos por minuto a cozinha aguenta. Mas os primos pediram todos **a mesma pizza de queijo**, de pé, ao lado do forno. Num sábado de verdade, com gente indecisa, o número é outro. O teste foi bom para **comparar** dois fornos, e não para prever o sábado.

```animacao
cinquenta-primos-redis
```

## O primeiro teste

```bash
redis-benchmark -q -t set,get,incr,lpush,hset -n 100000
```

```text saída
SET: 136986.30 requests per second, p50=0.175 msec
GET: 126582.27 requests per second, p50=0.223 msec
INCR: 126262.62 requests per second, p50=0.231 msec
LPUSH: 118343.19 requests per second, p50=0.255 msec
HSET: 117647.05 requests per second, p50=0.231 msec
```

- `-q` mostra só o resumo.
- `-t` escolhe os comandos.
- `-n` é o total de ordens. Os 50 clientes são o padrão.
- `p50` é o tempo em que **metade** das ordens já tinha voltado.

Os números desta página são de uma máquina comum, com tudo dentro dela. Os seus serão outros.

## Mudar uma coisa de cada vez

```bash
redis-benchmark -q -t get -n 200000 -c 1
redis-benchmark -q -t get -n 200000 -c 50
redis-benchmark -q -t get -n 200000 -c 50 -P 16
redis-benchmark -q -t set -n 50000 -c 50 -d 10000
```

```text saída
1 cliente            GET: 16823.69 requests per second, p50=0.039 msec
50 clientes          GET: 100502.52 requests per second, p50=0.255 msec
com pipeline de 16   GET: 687285.19 requests per second, p50=0.775 msec
valores de 10 KB     SET: 64432.99 requests per second, p50=0.375 msec
```

| Opção | Muda | O que ensina |
| --- | --- | --- |
| `-c` | Quantos clientes | Com um só, quem limita é a **ida e volta** |
| `-P` | Quantas ordens por viagem | O pipeline multiplica |
| `-d` | Bytes do valor | Valores grandes gastam rede |
| `-r 100000` | Chaves sorteadas | Sem ele, todos batem na **mesma** chave |
| `--threads 4` | Linhas de execução do **teste** | Às vezes quem não aguenta é o testador |

## Testar o seu comando

Os prontos podem não se parecer com o seu uso. Passe o comando no fim:

```bash
redis-benchmark -q -n 50000 -r 10000 ZADD placar __rand_int__ jogador:__rand_int__
redis-benchmark -q -n 50000 -r 10000 ZRANGE placar 0 9 REV WITHSCORES
```

```text saída
ZADD placar __rand_int__ jogador:__rand_int__: 100200.40 requests per second, p50=0.287 msec
ZRANGE placar 0 9 REV WITHSCORES: 49504.95 requests per second, p50=0.423 msec
```

`__rand_int__` vira um número sorteado, até o limite do `-r`.

## Como comparar de verdade

1. **Uma mudança por vez.** Ligou o AOF? Não mude mais nada.
2. **Repita três vezes** e fique com o valor do meio.
3. **Rode de outra máquina**, na mesma rede. Na mesma máquina, o testador disputa o processador com o testado.
4. Olhe o **p99**, e não só a quantidade por segundo.
5. Use comandos, tamanhos e proporção de leitura iguais aos seus.

Um exemplo: quanto custa gravar em disco a cada ordem?

```bash
redis-cli CONFIG SET appendonly yes
redis-benchmark -q -t set -n 20000
redis-cli CONFIG SET appendfsync always
redis-benchmark -q -t set -n 20000
```

```text saída
everysec SET: 150375.94 requests per second, p50=0.167 msec
always   SET: 20855.06 requests per second, p50=2.007 msec
```

Com 50 clientes juntos, o `always` agrupa várias escritas por gravação. Com um cliente só, a queda é bem maior.

> [!nao] Outras ferramentas
>
> O **memtier_benchmark**, da empresa do Redis, mistura leituras e escritas em proporções escolhidas e é melhor para estudos sérios. Não o usamos aqui.

> [!atencao] Milhão por segundo não é o seu site
>
> O número da propaganda usa pipeline, valores de 3 bytes e uma máquina enorme. O seu site faz uma ordem, pensa, faz outra. O que importa para ele é a demora de **uma** ordem e quantas ele faz por página.
