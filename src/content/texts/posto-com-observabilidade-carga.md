> [!definicao]
>
> Um **teste de carga** pergunta se o serviço cumpre o que promete com muita gente ao mesmo tempo. Ele só faz sentido com um número combinado antes. Sem promessa, “aguentou mil por segundo” não quer dizer nada.

> [!analogia] A festa no apartamento
>
> Com dez pessoas, todos circulam. Com trinta, ainda se chega à cozinha. Com sessenta, ninguém anda, **nem quem só queria um copo d’água**. O dono esperto descobre esse número num ensaio, e escreve no convite um menor.

```animacao
festa-no-apartamento-observabilidade
```

## A promessa antes de publicar

```js medir/carga.js
// k6 run -e BASE=… -e RITMO=200 -e TEMPO=20s medir/carga.js. Sai com erro se a promessa for quebrada.
import http from 'k6/http'

const base = __ENV.BASE || 'http://127.0.0.1:8080'
const dia = (n) => new Date(Date.now() + n * 86400000).toISOString().slice(0, 10)
export const options = {
  scenarios: {
    gente: {
      executor: 'constant-arrival-rate', rate: Number(__ENV.RITMO || 200), timeUnit: '1s',
      duration: __ENV.TEMPO || '20s', preAllocatedVUs: 100, maxVUs: 2000,
    },
  },
  thresholds: { http_req_duration: ['p(99)<300'], http_req_failed: ['rate<0.01'], dropped_iterations: ['count<10'] },
  summaryTrendStats: ['med', 'p(95)', 'p(99)', 'max'],
}

export default function () {
  const sorte = Math.random(), opcoes = { timeout: '10s' }
  if (sorte < 0.6) http.get(`${base}/vagas?dia=${dia(1 + Math.floor(Math.random() * 20))}`, opcoes)
  else if (sorte < 0.8) http.get(`${base}/marcacoes?dia=${dia(1)}`, opcoes)
  else {
    const hora = __ENV.MESMA_HORA ? '10:00' : `${String(8 + (__ITER % 10)).padStart(2, '0')}:00`
    const quando = __ENV.MESMA_HORA ? 3 : 3 + Math.floor(Math.random() * 20) // as pessoas se espalham pela agenda
    const corpo = { cartao: `carga-${__VU}-${__ITER}-${Date.now()}`, nascimento: '1990-01-01', vacina: 'hpv', dia: dia(quando), hora }
    http.post(`${base}/marcacoes`, JSON.stringify(corpo), opcoes)
  }
}
```

- **Ritmo fixo.** `constant-arrival-rate` manda duzentos por segundo, mesmo que as respostas atrasem. Se cada pessoa esperasse a resposta anterior, a carga diminuiria **justo quando o serviço piora**, e esconderia o problema.
- **`thresholds`** faz o k6 sair com erro. A esteira entende isso sem ninguém ler gráfico.
- **Mistura de verdade.** Seis em cada dez só olham as vagas, e só dois marcam. E o dia mais procurado já tem vinte mil marcações.

## A mesma promessa, em produção

```yaml prometheus/regras.yml
groups:
  - name: promessa # 99% das respostas em até 0,3 s e sem erro nosso
    rules:
      - record: agenda:ruins:proporcao_1m
        expr: >
          1 - (sum(rate(http_duracao_segundos_bucket{le="0.3",status!="500",rota=~".*(vagas|marcacoes)"}[1m]))
          / sum(rate(http_duracao_segundos_count{rota=~".*(vagas|marcacoes)"}[1m])))
      - record: agenda:ruins:proporcao_5m
        expr: >
          1 - (sum(rate(http_duracao_segundos_bucket{le="0.3",status!="500",rota=~".*(vagas|marcacoes)"}[5m]))
          / sum(rate(http_duracao_segundos_count{rota=~".*(vagas|marcacoes)"}[5m])))
      - alert: AgendaQuebrandoPromessa
        expr: agenda:ruins:proporcao_1m > 0.144 and agenda:ruins:proporcao_5m > 0.144 # 14,4 vezes o permitido
        annotations: { resumo: "{{ $value | humanizePercentage }} das respostas ruins ou lentas" }
```

```yaml prometheus/prometheus.yml
global: { scrape_interval: 5s, evaluation_interval: 5s }
rule_files: [regras.yml]
scrape_configs:
  - job_name: agenda
    static_configs: [{ targets: [agenda:3000] }]
```

Os dois usam 0,3 segundo e 99%. Quando a promessa mudar, muda nos dois.

## Até onde vai?

```bash medir/degraus.sh
#!/usr/bin/env bash
# Sobe o movimento em degraus até a promessa quebrar.
set -euo pipefail
cd "$(dirname "$0")/.."
cpu() { docker compose exec -T "$1" awk '/^usage_usec/ {print $2}' /sys/fs/cgroup/cpu.stat; }
docker compose up -d --build --wait --force-recreate -V >/dev/null 2>&1
printf '%9s %8s %8s %8s %8s %12s %10s  %s\n' pedidos/s feitos/s 'p50 ms' 'p99 ms' 'erros %' 'CPU agenda' 'CPU banco' promessa
for ritmo in ${DEGRAUS:-100 200 400 600 800 1000 1200}; do
  a=$(cpu agenda); b=$(cpu banco); ok=cumprida
  k6 run -q -e BASE="${AGENDA:-http://127.0.0.1:8080}" -e RITMO="$ritmo" -e TEMPO=20s --summary-export=/tmp/degrau.json medir/carga.js >/dev/null 2>&1 || ok=QUEBRADA
  a=$((($(cpu agenda) - a) / 200000)); b=$((($(cpu banco) - b) / 200000)) # por cento de um processador
  jq -r --arg r "$ritmo" --arg a "$a%" --arg b "$b%" --arg ok "$ok" '.metrics | [$r, (.iterations.rate | round), .http_req_duration.med, .http_req_duration["p(99)"],
    (.http_req_failed.value * 100), $a, $b, $ok] | @tsv' /tmp/degrau.json |
    awk -F'\t' '{printf "%9s %8s %8.1f %8.1f %8.2f %12s %10s  %s\n", $1, $2, $3, $4, $5, $6, $7, $8}'
  sleep 5
done
```

| Pedidos por segundo | Atendidos | p50 | p99 | Processador da agenda | Promessa |
| --- | --- | --- | --- | --- | --- |
| 100 | 100 | 1,7 ms | 9,9 ms | 16% | cumprida |
| 400 | 400 | 1,7 ms | 11,1 ms | 41% | cumprida |
| 800 | 800 | 2,5 ms | 19,3 ms | 70% | cumprida |
| 1.200 | 1.183 | 4,8 ms | 254,6 ms | 88% | **quebrada** |
| 1.600 | 1.513 | 388 ms | 624 ms | 119% | **quebrada** |
| 2.000 | 1.502 | 1.203 ms | 1.462 ms | 138% | **quebrada** |

Num computador de 16 processadores lógicos, com o k6 na mesma máquina. “Quebrada” em 1.200 veio de pedidos que o k6 nem conseguiu mandar a tempo.

- **O teto fica perto de 1.500 por segundo.** Mandar 2.000 não atende mais ninguém: só faz todos esperarem quatro vezes mais.
- **O p50 mente até o fim.** Em 1.200, metade das pessoas ainda recebia em 5 ms, e o p99 já era 25 vezes maior que em 100.
- **Quem acabou primeiro foi o Node**, que usa um processador para o código. O caminho seria uma segunda cópia da agenda, e não um banco maior.
- **O número balança.** Em outra volta, 1.400 por segundo ainda cumpriam a promessa. Meça mais de uma vez, e fique com o pior.

> [!nao] Testar no servidor do vizinho
>
> Carga em produção, sem combinar, é um ataque com boa intenção. Use uma cópia do ambiente, e avise quem cuida dos serviços do outro lado. O SMS de verdade cobraria por mensagem.

> [!atencao] Escreva o número no convite
>
> Se a promessa quebra em um ritmo, trabalhe com **metade** dele como teto. A folga cobre o dia de campanha, a máquina que caiu e a consulta nova que ninguém mediu.
