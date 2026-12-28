> [!definicao]
>
> O **OpenTelemetry** é um jeito comum de os programas contarem o que fazem. O **rastro** é a história de um pedido, e cada **trecho** (span) é uma parte dela, com começo, fim e quem a pediu. O projeto é seguir um buquê do balcão até a porta do cliente, sem perder a trilha no caminho.

> [!analogia] O fio no labirinto
>
> Teseu amarrou a ponta de um novelo na entrada e o foi soltando a cada corredor. Quem segurasse o fio saberia **cada curva** que ele fez, sem perguntar às paredes. E se o fio arrebentasse, todos saberiam em que corredor procurar.

```animacao
fio-no-labirinto-opentelemetry
```

## O caminho do buquê

**Um pedido, seis programas**

```fluxo
balcão: recebe o pedido
preços: pergunta ao estoque se a flor é de hoje
estoque: reserva
pagamento: fala com a operadora
fila: guarda o pedido pago
montagem e entrega: trabalham no próprio ritmo
```

| Perigo | O que dá errado | Como resolvemos |
| --- | --- | --- |
| “Está lento”, dizem | Seis equipes olham seus gráficos, e todas dizem que não é com elas | Um rastro só, com o tempo de cada um |
| A trilha some na fila | O pedido vira duas histórias sem ligação | O identificador viaja no envelope da mensagem |
| Guardar tudo é caro | Sorteia-se 10%, e o erro de ontem não está lá | A decisão só é tomada no **fim** do rastro |
| O e-mail do cliente vaza | Ele aparece em três ferramentas, para a empresa toda | O coletor troca o dado antes de guardar |

## As pastas

```arvore
floricultura/
├── compose.yaml
├── servicos/
│   ├── Dockerfile  # uma imagem, seis comandos
│   └── src/
│       ├── nucleo/  # regras, sem telemetria
│       ├── comum/  # http, fila e sinais
│       ├── telemetria.ts  # liga o OpenTelemetry
│       ├── balcao.ts
│       └── precos.ts  # e mais quatro
├── coletor/  # coletor, Tempo e Prometheus
├── grafana/
├── medir/
└── testes/
```

## O conjunto

```yaml compose.yaml
name: ${PROJETO:-floricultura}

x-servico: &servico
  build: ./servicos
  image: ${PROJETO:-floricultura}-servico
  init: true
  restart: unless-stopped
  networks: [casa]
  mem_limit: 256m
  depends_on: { fila: { condition: service_healthy }, coletor: { condition: service_started } }
  healthcheck:
    test: [CMD, wget, -qO-, http://127.0.0.1:3000/saude]
    interval: 5s
    start_period: 20s
x-ambiente: &ambiente
  OTEL_EXPORTER_OTLP_ENDPOINT: http://coletor:4318
  OTEL_EXPORTER_OTLP_PROTOCOL: http/protobuf
  OTEL_RESOURCE_ATTRIBUTES: service.version=1.0.0,deployment.environment.name=treino
  OTEL_METRIC_EXPORT_INTERVAL: "10000"
  NODE_OPTIONS: "${NODE_OPTIONS_LOJA---import /app/src/telemetria.ts}" # vazio desliga tudo
  OTEL_TRACES_SAMPLER: ${SORTEIO:-parentbased_always_on}
  OTEL_TRACES_SAMPLER_ARG: "${PARTE:-1}"

services:
  balcao:
    <<: *servico
    command: node src/balcao.ts
    environment: { <<: *ambiente, OTEL_SERVICE_NAME: balcao }
    ports: ["127.0.0.1:${PORTA_BALCAO:-8080}:3000"]
  precos:
    <<: *servico
    command: node src/precos.ts
    environment: { <<: *ambiente, OTEL_SERVICE_NAME: precos, UM_A_UM: "${UM_A_UM:-}" }
  estoque:
    <<: *servico
    command: node src/estoque.ts
    environment: { <<: *ambiente, OTEL_SERVICE_NAME: estoque }
  pagamento:
    <<: *servico
    command: node src/pagamento.ts
    environment: { <<: *ambiente, OTEL_SERVICE_NAME: pagamento, FALHA: "${FALHA:-0}", DEMORA: "${DEMORA:-0}" }
  montagem:
    <<: *servico
    command: node src/montagem.ts
    environment: { <<: *ambiente, OTEL_SERVICE_NAME: montagem }
  entrega:
    <<: *servico
    command: node src/entrega.ts
    environment: { <<: *ambiente, OTEL_SERVICE_NAME: entrega }

  fila:
    image: rabbitmq:4-management-alpine
    networks: [casa]
    mem_limit: 512m
    healthcheck: { test: [CMD, rabbitmq-diagnostics, -q, check_port_connectivity], interval: 5s, timeout: 10s, start_period: 40s }

  coletor:
    image: otel/opentelemetry-collector-contrib:0.163.2
    command: [--config=/etc/coletor.yaml]
    volumes: ["./coletor/coletor.yaml:/etc/coletor.yaml:ro"]
    networks: [casa]
    mem_limit: 512m
  tempo:
    image: grafana/tempo:2.10.10
    command: [-config.file=/etc/tempo.yaml]
    volumes: ["./coletor/tempo.yaml:/etc/tempo.yaml:ro", "rastros:/var/tempo"]
    ports: ["127.0.0.1:${PORTA_TEMPO:-3200}:3200"]
    networks: [casa]
    mem_limit: 1g
  loki:
    image: grafana/loki:3.7.9
    ports: ["127.0.0.1:${PORTA_LOKI:-3100}:3100"]
    networks: [casa]
    mem_limit: 512m
  prometheus:
    image: prom/prometheus:v3.17.0
    command:
      - --config.file=/etc/prometheus/prometheus.yml
      - --web.enable-otlp-receiver
      - --enable-feature=exemplar-storage
    volumes: ["./coletor/prometheus.yaml:/etc/prometheus/prometheus.yml:ro"]
    ports: ["127.0.0.1:${PORTA_PROMETHEUS:-9090}:9090"]
    networks: [casa]
    mem_limit: 512m
  grafana:
    image: grafana/grafana:12.4.13
    environment: { GF_AUTH_ANONYMOUS_ENABLED: "true", GF_AUTH_ANONYMOUS_ORG_ROLE: Editor, GF_ANALYTICS_REPORTING_ENABLED: "false" } # treino
    volumes: ["./grafana/fontes.yaml:/etc/grafana/provisioning/datasources/fontes.yaml:ro"]
    ports: ["127.0.0.1:${PORTA_GRAFANA:-3030}:3000"]
    networks: [casa]
    mem_limit: 512m

networks: { casa: {} }
volumes: { rastros: {} }
```

O **Tempo** guarda os rastros, o **Loki** guarda os logs, e o **Prometheus** guarda as métricas. O Grafana mostra os três. Nenhum serviço da floricultura conhece esses nomes: eles só falam com o coletor.

O conjunto inteiro ocupou perto de 1 GB no nosso teste, com carga.

## O primeiro pedido

```bash
docker compose up -d --build --wait
curl localhost:8080/pedidos -d '{
  "flores": [{ "tipo": "rosa", "quantidade": 6 }, { "tipo": "lirio", "quantidade": 2 }, { "tipo": "girassol", "quantidade": 2 }],
  "bairro": "Centro", "cliente": "ana@exemplo.com", "sonda": true
}'
docker compose logs entrega --no-log-prefix | tail -1   # copie o trace_id
node medir/arvore.mjs <trace_id>                        # uns 15 segundos depois
```

O primeiro número é quando começou, e o segundo, quanto durou, em milissegundos:

```text
    0 +135   balcao: POST /pedidos
    7 +61      balcao: POST
   15 +50        precos: POST /orcamento
   17 +48          precos: descobrir frescor
   21 +41            precos: GET
   38 +22              estoque: GET /frescor
   71 +19      balcao: POST
   73 +16        estoque: POST /reservar
   91 +38      balcao: POST
   95 +34        pagamento: POST /cobrar
   98 +31          pagamento: falar com a operadora
  131 +3       balcao: publicar montar
  135 +44        montagem: tratar montar
  135 +41          montagem: amarrar o buquê
  177 +2           montagem: publicar entregar
  180 +26            entrega: tratar entregar
```

O cliente recebeu a resposta em 135 ms, e o trabalho continuou por mais 71. **Uma tela, seis programas, e a fila no meio.**

> [!nao] Seis serviços para vender flor
>
> É exagero, e de propósito: precisávamos de um caminho comprido. Uma floricultura de verdade viveria bem com um programa só. O rastro também serve para ele, com os trechos virando as funções importantes.

> [!atencao] O que é de mentira aqui
>
> O banco, a operadora do cartão e o trabalho de amarrar o buquê são esperas com hora marcada. Assim, sabemos quanto cada trecho **deveria** durar, e dá para conferir se a telemetria está dizendo a verdade.
