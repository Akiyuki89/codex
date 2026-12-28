> [!definicao]
>
> Observar custa. O programa gasta processador e memória para contar o que faz, e alguém guarda o que ele contou. Vale medir **onde** está o custo, porque a economia mais comum mexe no lugar errado.

> [!analogia] A mochila da trilha
>
> Na loja, cada item parece leve: a lanterna, o canivete, a corda. No quinto quilômetro, os ombros fazem a soma. Quem é esperto pesa a mochila **antes de sair**, item por item, e descobre que o problema era a garrafa de vidro.

```animacao
mochila-da-trilha-opentelemetry
```

## A carga

```js medir/carga.js
// k6 run -e BASE=… -e RITMO=50 -e TEMPO=60s medir/carga.js
import http from 'k6/http'
import { check } from 'k6'

const tipos = ['rosa', 'lirio', 'girassol', 'tulipa', 'orquidea', 'cravo', 'dalia', 'jasmim', 'hortensia', 'violeta', 'begonia', 'gerbera']
export const options = {
  scenarios: {
    pedidos: {
      executor: 'constant-arrival-rate', rate: Number(__ENV.RITMO || 50), timeUnit: '1s',
      duration: __ENV.TEMPO || '60s', preAllocatedVUs: 50, maxVUs: 400,
    },
  },
  summaryTrendStats: ['med', 'p(95)', 'p(99)'],
}

export default function () {
  const quantos = __ITER % 10 === 0 ? 12 : 1 + (__ITER % 3) // um em cada dez é um arranjo grande
  const flores = tipos.slice(0, quantos).map((tipo) => ({ tipo, quantidade: 2 }))
  const corpo = JSON.stringify({ flores, bairro: 'Centro', cliente: `cliente-${__VU}@exemplo.com` })
  const resposta = http.post(`${__ENV.BASE || 'http://127.0.0.1:8080'}/pedidos`, corpo, { tags: { grande: String(quantos === 12) } })
  check(resposta, { 'respondeu 200': (r) => r.status === 200 })
}
```

## Desligada, tudo, um décimo

```bash medir/custo.sh
#!/usr/bin/env bash
# Quanto a telemetria cobra dos seis serviços? Três modos, três voltas alternadas.
set -euo pipefail
cd "$(dirname "$0")/.."
SEIS=(balcao precos estoque pagamento montagem entrega); RITMO=${RITMO:-150}; SEGUNDOS=${SEGUNDOS:-30}
le() { docker compose exec -T "$1" cat "/sys/fs/cgroup/$2"; }
cpu() { local soma=0 s; for s in "$@"; do soma=$((soma + $(le "$s" cpu.stat | awk '/^usage_usec/ {print $2}'))); done; echo $soma; }
mem() { local soma=0 s; for s in "$@"; do soma=$((soma + $(le "$s" memory.current))); done; echo $((soma / 1048576)); }
# A imagem do coletor não tem shell. Perguntamos a ele, de dentro de um vizinho.
coletor() { docker compose exec -T estoque wget -qO- http://coletor:8888/metrics | awk '/^otelcol_process_cpu_seconds/ {printf "%d", $2 * 1e6}'; }
subir() { docker compose up -d --wait "${SEIS[@]}" >/dev/null 2>&1; }

printf '%-10s %14s %12s %12s %10s %10s\n' modo 'CPU/pedido ms' 'coletor ms' 'memória MB' 'p50 ms' 'p99 ms'
for volta in 1 2 3; do
  for modo in desligada tudo um-decimo; do
    case $modo in
      desligada) export NODE_OPTIONS_LOJA="" SORTEIO=always_off PARTE=0 ;;
      tudo) unset NODE_OPTIONS_LOJA; export SORTEIO=parentbased_always_on PARTE=1 ;;
      um-decimo) unset NODE_OPTIONS_LOJA; export SORTEIO=parentbased_traceidratio PARTE=0.1 ;;
    esac
    subir
    carga() { k6 run -q -e BASE="${BALCAO:-http://127.0.0.1:8080}" -e RITMO="$RITMO" -e TEMPO="$1" --summary-export="$2" medir/carga.js >/dev/null; }
    carga 10s /dev/null # aquecimento, fora da conta
    antes=$(cpu "${SEIS[@]}"); coletor_antes=$(coletor)
    carga "${SEGUNDOS}s" /tmp/custo.json
    sleep 3; depois=$(cpu "${SEIS[@]}"); coletor_depois=$(coletor)
    n=$(jq .metrics.iterations.count /tmp/custo.json)
    printf '%-10s %14s %12s %12s %10s %10s\n' $modo "$(jq -n "($depois-$antes)/$n/10|round/100")" "$(jq -n "($coletor_depois-$coletor_antes)/$n/10|round/100")" "$(mem "${SEIS[@]}")" \
      "$(jq '.metrics.http_req_duration.med*10|round/10' /tmp/custo.json)" "$(jq '.metrics.http_req_duration["p(99)"]*10|round/10' /tmp/custo.json)"
  done
done
```

O roteiro lê o processador gasto direto do contêiner, antes e depois, e divide pelos pedidos. Foram 150 pedidos por segundo durante 30 segundos. A tabela mostra a mediana de cinco voltas alternadas:

| | Desligada | Tudo | Um décimo |
| --- | --- | --- | --- |
| Processador por pedido, nos seis | 4,52 ms | **6,37 ms** | 6,31 ms |
| Processador por pedido, no coletor | 0 | 0,16 ms | 0,04 ms |
| Memória dos seis, somada | 235 MB | 385 MB | 380 MB |
| Resposta, p50 | 69,2 ms | 70,1 ms | 70,1 ms |
| Resposta, p99 | 71,9 ms | 75,5 ms | 76,7 ms |

Num computador de 16 processadores lógicos, com carga e serviços na mesma máquina.

- **O cliente quase não sente.** A resposta passa a vida esperando rede e banco, e 2 ms de trabalho espalhados por seis programas somem ali.
- **O processador sente.** Estes serviços fazem muito pouco, e por isso a parte da telemetria parece enorme. Num serviço que gasta 50 ms por pedido, os mesmos 2 ms seriam 4%.
- **Sortear na entrada quase não alivia.** O programa continua criando o contexto, medindo o tempo de cada chamada, somando métricas e mandando logs. Ele só deixa de enviar os trechos, e isso era a parte barata.

Quer gastar menos nos serviços? Tire instrumentação que ninguém lê e log repetido. O sorteio economiza **no armazenamento**.

## Onde sortear

```bash medir/sorteio.sh
#!/usr/bin/env bash
# Sorteio na entrada ou no fim: quantos pedidos com erro sobram para investigar?
set -euo pipefail
cd "$(dirname "$0")/.."
prom=http://127.0.0.1:${PORTA_PROMETHEUS:-9090}
total() { curl -s "$prom/api/v1/query" --data-urlencode "query=sum(last_over_time($1[10m]))" | jq -r '.data.result[0].value[1] // 0'; }
export FALHA=0.02 DEMORA=0.01
for modo in fim entrada; do
  if [[ $modo == fim ]]; then export SORTEIO=parentbased_always_on PARTE=1; else export SORTEIO=parentbased_traceidratio PARTE=0.1; fi
  docker compose rm -sf coletor prometheus balcao >/dev/null 2>&1 # contadores do zero
  docker compose up -d --wait >/dev/null 2>&1; sleep 5
  k6 run -q -e BASE="${BALCAO:-http://127.0.0.1:8080}" -e RITMO=50 -e TEMPO=60s medir/carga.js >/dev/null 2>&1 || true
  sleep 45 # o coletor decide, e o Prometheus coleta as contas dele
  echo "sorteio no $modo: $(total floricultura_pedidos_total) pedidos, $(total 'floricultura_pedidos_total{desfecho="erro"}') com erro"
  echo "   trechos que saíram dos serviços: $(total otelcol_receiver_accepted_spans)   guardados: $(total otelcol_exporter_sent_spans)"
  echo "   rastros com erro guardados: $(total 'otelcol_processor_tail_sampling_count_traces_sampled{policy="com-erro",sampled="true"}')"
done
```

São 50 pedidos por segundo durante um minuto, com 2% de falha na operadora:

| | Na entrada (10%) | No fim, no coletor |
| --- | --- | --- |
| Pedidos | 3.000 | 3.001 |
| Trechos que saíram dos serviços | 4.632 | 47.794 |
| Trechos guardados no Tempo | 536 | 3.922 (8%) |
| Pedidos com erro | 64 | 74 |
| Erros com rastro guardado | **8** | **74** |

Com o sorteio na entrada, a decisão sai antes de alguém saber que o pedido vai falhar. Nove em cada dez erros vão embora sem deixar rastro.

## O preço do fim

A cauda não é de graça. Todos os trechos viajam até o coletor, e ele segura dez segundos de história na memória. Com 150 pedidos por segundo, são uns 24 mil trechos esperando. O coletor gastou 0,16 ms de processador por pedido, contra 0,04 com o sorteio na entrada.

Muita gente junta os dois: na entrada, um corte leve para o que é enorme e sem graça, e no fim, a escolha.

> [!nao] Medir com a máquina ocupada
>
> Na primeira vez, uma das voltas saiu 30% mais cara que as outras. Havia outro programa trabalhando no computador, e era nosso. Jogamos aquela volta fora e medimos mais três. Se a repetição **não** se parece com a anterior, o número ainda não existe.

> [!atencao] Quantos trechos por pedido?
>
> Aqui, uns dezesseis. Multiplique pelo seu movimento antes de ligar tudo: mil pedidos por segundo são **1,4 bilhão de trechos por dia**. É essa conta que decide se 5% é muito ou pouco.
