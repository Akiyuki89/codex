> [!definicao]
>
> Os três sinais respondem a perguntas diferentes, e o valor está em **pular de um para o outro**. A métrica vê todos os pedidos e não conhece nenhum. O rastro conhece um pedido por dentro. O log guarda o que o programa disse naquela hora.

> [!analogia] A dor nas costas
>
> O termômetro diz que há febre. A radiografia mostra **qual** osso. E a conversa conta que você carregou um sofá no sábado. Nenhum dos três cura sozinho, e o médico que usa só um deles receita repouso para tudo.

```animacao
escada-de-perguntas-opentelemetry
```

## As pontes no Grafana

```yaml grafana/fontes.yaml
apiVersion: 1
datasources:
  - name: Prometheus
    uid: prometheus
    type: prometheus
    url: http://prometheus:9090
    isDefault: true
    jsonData: # do ponto no gráfico para o rastro
      exemplarTraceIdDestinations: [{ name: trace_id, datasourceUid: tempo }]
  - name: Tempo
    uid: tempo
    type: tempo
    url: http://tempo:3200
    jsonData: # do rastro para os logs dele
      tracesToLogsV2:
        datasourceUid: loki
        spanStartTimeShift: "-5m"
        spanEndTimeShift: "5m"
        customQuery: true
        query: '{service_name=~".+"} | trace_id = `$${__trace.traceId}`'
  - name: Loki
    uid: loki
    type: loki
    url: http://loki:3100
    jsonData: # do log para o rastro
      derivedFields:
        - { name: rastro, matcherType: label, matcherRegex: trace_id, url: "$${__value.raw}", datasourceUid: tempo }
```

- **Do gráfico para o rastro.** Alguns pontos do histograma carregam o número de um pedido de exemplo (exemplar). Clicar nele abre o rastro.
- **Do rastro para os logs**, e **do log para o rastro**, pelo mesmo `trace_id`.

## As quatro perguntas

O mesmo caminho, sem cliques:

```bash medir/investigar.sh
#!/usr/bin/env bash
# Do número ao culpado, em quatro perguntas. Antes, rode a carga.
set -euo pipefail
prom=http://127.0.0.1:${PORTA_PROMETHEUS:-9090}; export TEMPO=${TEMPO:-http://127.0.0.1:${PORTA_TEMPO:-3200}}
loki=http://127.0.0.1:${PORTA_LOKI:-3100}; cd "$(dirname "$0")"

echo '1. Que trabalho está lento? (p95 em ms, todos os pedidos)'
curl -s "$prom/api/v1/query" --data-urlencode \
  'query=topk(5, histogram_quantile(0.95, sum by (le, service_name, span_name) (rate(rastro_duration_milliseconds_bucket{span_name!~"tratar.*|POST|GET"}[2m]))))' |
  jq -r '.data.result[] | "   \(.value[1] | tonumber | round) ms  \(.metric.service_name): \(.metric.span_name)"'

echo '2. Um exemplo guardado?'
rastro=$(curl -sG "$TEMPO/api/search" --data-urlencode "q={ name = \"POST /pedidos\" && duration > ${1:-280ms} && duration < ${2:-600ms} && status != error }" \
  --data-urlencode start=$(($(date +%s) - 90)) --data-urlencode end="$(date +%s)" | jq -r '.traces[0].traceID // empty')
[[ $rastro ]] || { echo '   nenhum pedido ficou nessa faixa'; exit 0; }
echo "   $rastro"

echo '3. Onde o tempo foi embora?'
node arvore.mjs "$rastro"

echo '4. O que os programas disseram sobre ele?'
curl -sG "$loki/loki/api/v1/query_range" --data-urlencode "query={service_name=~\".+\"} | trace_id = \`$(printf '%32s' "$rastro" | tr ' ' 0)\`" |
  jq -r '.data.result[] | "   \(.stream.service_name): \(.values[0][1])"'
```

E o programa que desenha a árvore:

```js medir/arvore.mjs
// Desenha um rastro guardado no Tempo: node medir/arvore.mjs <identificador>
const tempo = process.env.TEMPO ?? 'http://127.0.0.1:3200'

export async function buscar(id) {
  const resposta = await fetch(`${tempo}/api/v2/traces/${id}`)
  if (!resposta.ok) return []
  const { trace } = await resposta.json()
  return (trace?.resourceSpans ?? []).flatMap((recurso) => {
    const servico = recurso.resource.attributes.find((a) => a.key === 'service.name').value.stringValue
    return recurso.scopeSpans.flatMap((escopo) => escopo.spans).map((t) => ({
      id: t.spanId, pai: t.parentSpanId, servico, nome: t.name, erro: t.status?.code === 'STATUS_CODE_ERROR',
      de: Number(BigInt(t.startTimeUnixNano) / 1000n) / 1000, ate: Number(BigInt(t.endTimeUnixNano) / 1000n) / 1000,
      dados: Object.fromEntries((t.attributes ?? []).map((a) => [a.key, Object.values(a.value)[0]])),
    }))
  })
}

export function desenhar(trechos) {
  const inicio = Math.min(...trechos.map((t) => t.de))
  const linhas = []
  const descer = (pai, nivel) => {
    for (const t of trechos.filter((t) => (pai ? t.pai === pai : !trechos.some((x) => x.id === t.pai))).sort((a, b) => a.de - b.de)) {
      const quando = `${(t.de - inicio).toFixed(0).padStart(5)} +${(t.ate - t.de).toFixed(0).padEnd(5)}`
      linhas.push(`${quando} ${'  '.repeat(nivel)}${t.servico}: ${t.nome}${t.erro ? '  << ERRO' : ''}`)
      descer(t.id, nivel + 1)
    }
  }
  descer(undefined, 0)
  return linhas.join('\n')
}

if (process.argv[1]?.endsWith('arvore.mjs')) console.log(desenhar(await buscar(process.argv[2])))
```

## O defeito 1: a escada

Ligamos a versão antiga de `precos`, com `UM_A_UM=sim`, e mandamos 50 pedidos por segundo. Um em cada dez é um arranjo com doze tipos de flor:

```text
1. Que trabalho está lento? (p95 em ms, todos os pedidos)
   280 ms  balcao: POST /pedidos
   248 ms  precos: descobrir frescor
   248 ms  precos: POST /orcamento
   49 ms  pagamento: falar com a operadora
   49 ms  pagamento: POST /cobrar
2. Um exemplo guardado?
   c7af23ef27de18c3889113e808e63b2f
3. Onde o tempo foi embora?
    0 +293   balcao: POST /pedidos
    1 +244     balcao: POST
    1 +244       precos: POST /orcamento
    1 +244         precos: descobrir frescor
    1 +20            precos: GET
    1 +20              estoque: GET /frescor
   22 +20            precos: GET
   22 +20              estoque: GET /frescor
   42 +20            precos: GET
                     … mais nove iguais …
  245 +15      balcao: POST
  245 +15        estoque: POST /reservar
  260 +31      balcao: POST
  260 +31        pagamento: POST /cobrar
  261 +31          pagamento: falar com a operadora
  292 +1       balcao: publicar montar
  293 +84        montagem: tratar montar
  293 +40          montagem: amarrar o buquê
  376 +1           montagem: publicar entregar
  377 +25            entrega: tratar entregar
4. O que os programas disseram sobre ele?
   entrega: saiu para entrega
   balcao: pedido aceito
```

O gráfico do estoque estava perfeito: cada resposta em 20 ms. O dos preços acusava os preços. Só o desenho mostra a **escada**, com uma pergunta por flor, uma esperando a outra.

A cura é perguntar por todas de uma vez:

| | p50 | p95 |
| --- | --- | --- |
| Uma pergunta por flor | 92 ms | 300 ms |
| Uma pergunta só | 71 ms | **74 ms** |

## O defeito 2: o vazio

Volte à árvore e olhe a montagem. `tratar montar` durou 84 ms. Amarrar o buquê levou 40, e publicar levou 1. **Faltam 43 ms sem dono**, entre o fim de um e o começo do outro.

Um vazio num rastro é uma espera que ninguém mediu. Ali só existe uma pergunta curta ao RabbitMQ, para garantir que a fila existe. Quarenta milissegundos é o tempo que um computador segura uma confirmação de rede, na esperança de mandar tudo junto. O outro lado também esperava juntar mais bytes. Os dois ficaram se olhando.

A opção `noDelay: true` na conexão manda sem juntar. Contamos quantas mensagens passaram de 50 ms na montagem:

| | Mensagens | Acima de 50 ms |
| --- | --- | --- |
| Antes | 11.279 | 2.315 (20%) |
| Com `noDelay` | 2.500 | **1** |

Não procurávamos isso. A média da montagem era de 42 ms, e ninguém abriria um chamado por ela.

> [!nao] Exemplo que não abre
>
> O exemplar nasce na contagem, **antes** do sorteio. Muitos apontam para rastros que o coletor jogou fora, e o Tempo responde que não achou. Para casos lentos ou com erro, eles quase sempre existem. Para os normais, a chance é de 5%.

> [!atencao] Pergunte ao Tempo por forma
>
> Dá para buscar pelo desenho, sem ter um exemplo. `{ name = "GET /frescor" } | count() > 5` acha todo pedido com mais de cinco perguntas iguais. Rode isso uma vez por semana, **antes** de alguém reclamar.
