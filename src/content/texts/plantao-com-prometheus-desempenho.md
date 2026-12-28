> [!definicao]
>
> Antes de confiar num alerta, dá para fazê-lo **viver uma semana que já passou**. O `promtool` importa medidas antigas para um Prometheus à parte, e uma consulta responde em que minutos cada regra estaria tocando.

> [!analogia] A prova do travesseiro
>
> Na loja, todo travesseiro parece bom por dez segundos. Quem escolhe direito dorme uma semana com cada um, **na mesma cama**, e anota quantas vezes acordou. O melhor é o que deixa dormir e ainda permite ouvir o alarme.

```animacao
noites-de-sono-prometheus
```

## A semana inventada

```js medir/semana.mjs
// Uma semana inventada, um ponto por minuto, no formato que o promtool importa.
// O gerador é fixo: a mesma semente dá sempre a mesma semana.
let semente = 42
const sorte = () => {
  semente = (semente + 0x6d2b79f5) | 0
  let t = Math.imul(semente ^ (semente >>> 15), 1 | semente)
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}
const DIA = 1440, comeco = Number(process.argv[2])
const em = (dia, hora) => dia * DIA + hora * 60

const incidentes = [
  { nome: 'queda total por 10 min', de: em(1, 14), ate: em(1, 14) + 10, erro: 1 },
  { nome: '4% de falha por 1 h, de madrugada', de: em(3, 3), ate: em(3, 4), erro: 0.04 },
  { nome: '0,8% de falha por 12 h', de: em(5, 8), ate: em(5, 20), erro: 0.008 },
]
// Solavancos: 24 vezes na semana, de um a dois minutos com 3% a 8% de falha.
const solavancos = Array.from({ length: 24 }, () => {
  const de = Math.floor(sorte() * 7 * DIA)
  return { de, ate: de + 1 + Math.floor(sorte() * 2), erro: 0.03 + sorte() * 0.05 }
})

let ok = 0, erro = 0
const linhasOk = [], linhasErro = []
for (let m = 0; m < 7 * DIA; m++) {
  const hora = (m % DIA) / 60
  const pedidos = Math.round((hora < 6 ? 60 : 600) * (0.8 + sorte() * 0.4)) // de noite, um por segundo
  const parte = Math.max(0.0001, ...[...incidentes, ...solavancos].filter((i) => m >= i.de && m < i.ate).map((i) => i.erro))
  let falhas = 0
  for (let p = 0; p < pedidos; p++) if (sorte() < parte) falhas++
  erro += falhas
  ok += pedidos - falhas
  linhasOk.push(`recargas_total{resultado="ok"} ${ok} ${comeco + m * 60}`)
  linhasErro.push(`recargas_total{resultado="erro"} ${erro} ${comeco + m * 60}`)
}
console.log(['# TYPE recargas counter', ...linhasOk, ...linhasErro, '# EOF'].join('\n'))
```

A semana é sempre a mesma, porque a semente do sorteio é fixa. Sem isso, um alerta poderia parecer melhor por ter pegado uma semana mais calma.

## Quantas vezes o telefone toca

```js medir/contar.mjs
// Pergunta ao Prometheus, minuto a minuto, quando cada alerta estaria tocando.
const [base, comeco] = [process.argv[2], Number(process.argv[3])]
const alertas = {
  'ingênuo: qualquer falha em 5 min': 'sum(rate(recargas_total{resultado="erro"}[5m])) > 0',
  'comum: mais de 1% em 5 min': 'recarga:erros:proporcao_5m > 0.01',
  'comum com for: 10m': 'min_over_time((recarga:erros:proporcao_5m > bool 0.01)[10m:1m]) == 1',
  'projeto, telefone': `(recarga:erros:proporcao_1h > 0.0144 and recarga:erros:proporcao_5m > 0.0144)
     or (recarga:erros:proporcao_6h > 0.006 and recarga:erros:proporcao_30m > 0.006)`,
  'projeto, tarefa': 'recarga:erros:proporcao_3d > 0.001 and recarga:erros:proporcao_6h > 0.001',
}
const incidentes = { queda: 1440 + 840, madrugada: 3 * 1440 + 180, vazamento: 5 * 1440 + 480 }

for (const [nome, expr] of Object.entries(alertas)) {
  const corpo = new URLSearchParams({ query: expr, start: comeco, end: comeco + 7 * 86400 - 60, step: 60 })
  const { data } = await (await fetch(`${base}/api/v1/query_range`, { method: 'POST', body: corpo })).json()
  // As duas metades de um "or" voltam como séries separadas. Juntamos as duas.
  const minutos = data.result.flatMap((s) => s.values.map(([t]) => Math.round((t - comeco) / 60))).sort((a, b) => a - b)
  const toques = minutos.filter((m, i) => i === 0 || m - minutos[i - 1] > 5) // cinco minutos de silêncio separam dois toques
  const demora = Object.entries(incidentes).map(([i, de]) => {
    const m = minutos.find((m) => m >= de && m < de + 720)
    return `${i} ${m === undefined ? 'não viu' : `${m - de} min`}`
  })
  console.log(`${nome.padEnd(34)} ${String(toques.length).padStart(4)} toques   ${demora.join('   ')}`)
}
```

```bash medir/semana.sh
#!/usr/bin/env bash
# Recria uma semana de medidas num Prometheus à parte e conta quantas vezes cada alerta tocaria.
set -euo pipefail
cd "$(dirname "$0")/.."
imagem=prom/prometheus:v3.17.0; nome=${PROJETO:-plantao}-semana; porta=${PORTA_SEMANA:-9190}
comeco=$((($(date +%s) / 86400 - 8) * 86400))
trap 'docker rm -f "$nome" >/dev/null 2>&1; docker volume rm "$nome" >/dev/null 2>&1' EXIT
docker volume create --label codex=lab "$nome" >/dev/null
node medir/semana.mjs "$comeco" >/tmp/semana.om

docker run -d --name "$nome" --label codex=lab --memory 1g -v "$nome:/prometheus" -v "$PWD/prometheus/regras:/regras:ro" \
  -v /tmp/semana.om:/semana.om:ro -p "127.0.0.1:$porta:9090" "$imagem" \
  --config.file=/etc/prometheus/prometheus.yml --storage.tsdb.path=/prometheus --storage.tsdb.retention.time=35d >/dev/null
docker exec "$nome" promtool tsdb create-blocks-from openmetrics /semana.om /prometheus >/dev/null
docker restart "$nome" >/dev/null; sleep 5
docker exec -w /tmp "$nome" promtool tsdb create-blocks-from rules --start="$comeco" --end=$((comeco + 7 * 86400)) \
  --eval-interval=1m --url=http://localhost:9090 --output-dir=/prometheus /regras/1-medidas.yml >/dev/null 2>&1
docker restart "$nome" >/dev/null; sleep 5
node medir/contar.mjs "http://127.0.0.1:$porta" "$comeco"
```

O roteiro importa os pontos, calcula as regras de gravação para trás e faz as perguntas. São sete dias em cerca de 40 segundos:

| Alerta | Toques | Queda total | 4% às 3 h | 0,8% por 12 h |
| --- | --- | --- | --- | --- |
| Qualquer falha em 5 min | 257 | na hora | na hora | na hora |
| Mais de 1% em 5 min | 52 | 1 min | 1 min | 15 min |
| O mesmo, com `for: 10m` | **2** | 10 min | 10 min | **não viu** |
| Projeto, telefone | **3** | 1 min | 19 min | 266 min |
| Projeto, tarefa | 9 | 1 min | 30 min | 275 min |

- **O alerta comum acerta tudo**, e ninguém o ouve mais depois da décima vez.
- **`for: 10m` parece a cura.** Só que a falha de 0,8% nunca passa de 1% por dez minutos seguidos, e gasta o orçamento em silêncio. A queda total também só avisa quando já está acabando.
- **O do projeto demora de propósito.** Uma falha de 0,8% leva mais de quatro horas para tocar, porque nesse ritmo o orçamento do mês dura quase quatro dias.

A conta feita no papel bate com a medida. Com 4% de falha, a média de uma hora cruza 1,44% em 0,36 h, ou 21,6 minutos. Medimos 19. Com 0,8%, a média de seis horas cruza 0,6% em 270 minutos. Medimos 266.

> [!nao] Os nove toques da tarefa
>
> Ela tocou nove vezes porque aqui ela foi contada sozinha. No projeto, o Alertmanager cala a tarefa enquanto o telefone toca pelo mesmo assunto.

## O preço de um rótulo

A tentação é registrar também o número do cartão, “para ajudar na investigação”. Cada valor novo cria **12 séries** neste histograma: dez degraus, a soma e a contagem.

```js medir/exportador.mjs
// Um /metrics com o histograma do projeto repetido para N cartões. N = 0 é o desenho certo, sem cartão.
import { createServer } from 'node:http'
const n = Number(process.argv[2]), degraus = ['0.025', '0.05', '0.1', '0.2', '0.3', '0.5', '1', '2', '5', '+Inf']
let volta = 0
createServer((_, resposta) => {
  volta++
  resposta.writeHead(200, { 'content-type': 'text/plain; version=0.0.4' })
  resposta.write('# TYPE recarga_duracao_segundos histogram\n')
  for (let i = 0; i < Math.max(n, 1); i++) {
    const cartao = n ? `,cartao="${1000000 + i}"` : ''
    let bloco = ''
    for (const le of degraus) bloco += `recarga_duracao_segundos_bucket{resultado="ok"${cartao},le="${le}"} ${volta * 3}\n`
    bloco += `recarga_duracao_segundos_sum{resultado="ok"${cartao}} ${volta * 0.4}\nrecarga_duracao_segundos_count{resultado="ok"${cartao}} ${volta * 3}\n`
    resposta.write(bloco)
  }
  resposta.end()
}).listen(9200)
```

```yaml medir/cardinalidade.yml
global: { scrape_interval: 5s, scrape_timeout: 5s }
scrape_configs:
  - job_name: exportador
    static_configs: [{ targets: [localhost:9200] }]
  - job_name: prometheus
    static_configs: [{ targets: [localhost:9090] }]
```

```bash medir/cardinalidade.sh
printf '%8s %10s %12s %12s %14s\n' cartões séries 'memória MB' 'coleta ms' 'consulta ms'
for n in 0 1000 10000 40000; do
  limpar
  docker run -d --name "$p" --label codex=lab --memory 2g -p "127.0.0.1:$porta:9090" \
    -v "$PWD/medir/cardinalidade.yml:/etc/prometheus/prometheus.yml:ro" prom/prometheus:v3.17.0 >/dev/null
  # Mesma rede do Prometheus: a coleta não depende de rede nenhuma.
  docker run -d --name "$p-exportador" --label codex=lab --memory 512m --network "container:$p" \
    -v "$PWD/medir:/medir:ro" node:24-alpine node /medir/exportador.mjs $n >/dev/null
  sleep 75
  consulta='histogram_quantile(0.99, sum by (le) (rate(recarga_duracao_segundos_bucket[1m])))'
  t=$EPOCHREALTIME; pergunta "$consulta" >/dev/null; ms=$(((${EPOCHREALTIME/./} - ${t/./}) / 1000))
  printf '%8s %10s %12s %12s %14s\n' $n "$(pergunta prometheus_tsdb_head_series)" \
    "$(pergunta 'process_resident_memory_bytes{job="prometheus"} / 1048576' | cut -d. -f1)" \
    "$(pergunta 'scrape_duration_seconds{job="exportador"} * 1000' | cut -d. -f1)" "$ms"
done
```

| Cartões | Séries | Memória | Coleta | Consulta do p99 |
| --- | --- | --- | --- | --- |
| nenhum | 734 | 102 MB | menos de 1 ms | 10 ms |
| 1.000 | 12.722 | 129 MB | 13 ms | 33 ms |
| 10.000 | 120.722 | 370 MB | 150 ms | 295 ms |
| 40.000 | 480.722 | **1.279 MB** | 699 ms | **1.261 ms** |

São medidas de pouco mais de um minuto cada, num computador de 16 processadores lógicos, com uma consulta por linha. Servem para ver o tamanho do degrau, sem casas decimais de confiança.

Quarenta mil cartões são poucos para uma cidade. E a pergunta “o que houve com **este** cartão?” se responde com log ou com rastro, que guardam um caso por vez.

O projeto se defende com o `sample_limit: 2000` do `prometheus.yml`. Se alguém criar um rótulo assim, a coleta daquele serviço é recusada, e o `RecargaSumiu` liga em dois minutos. É melhor perder as medidas de um serviço do que derrubar as de todos.

## O que a medição corrigiu em nós

1. **Toques contados em dobro.** O `or` devolve duas séries, uma para cada metade. Contamos cada uma por si até perceber, e juntamos as duas antes de contar.
2. **Coleta recusada.** O exportador de teste não mandava o cabeçalho `Content-Type`. O Prometheus 3 recusa essa resposta, e a versão 2 aceitava calada.

> [!atencao] O teste do seu alerta
>
> Exporte a taxa de falhas do mês passado e rode o seu alerta atual sobre ela. Se ele tocou vinte vezes e a equipe agiu em duas, você já sabe **quais dezoito apagar**.
