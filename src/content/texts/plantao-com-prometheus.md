> [!definicao]
>
> **Plantão** é a pessoa que atende quando o sistema quebra fora de hora. O **Prometheus** coleta números do serviço e decide quando há problema. O **Alertmanager** entrega o aviso. O **Grafana** mostra a história. O projeto é fazer os três só interromperem o sono por um bom motivo.

> [!analogia] O bebê e a babá eletrônica
>
> Os pais de primeira viagem levantam a cada suspiro. Em duas semanas, estão exaustos e **dormem no choro de verdade**. Com o tempo, aprendem: suspiro não é nada, choro que dura é fome, e tosse a noite inteira merece o médico **de manhã**.

```animacao
baba-eletronica-prometheus
```

## O que vamos vigiar

Um serviço que recarrega o bilhete do ônibus: recebe o cartão e o valor, cobra e responde. São cerca de trinta pedidos por segundo, mandados por um programa que finge ser os passageiros.

| Perigo | O que dá errado | Como resolvemos |
| --- | --- | --- |
| Alarme falso | Toca por qualquer tropeço, e todos param de olhar | Alerta pelo gasto da promessa, em duas janelas |
| Falha lenta | 0,8% de erro por doze horas não passa do limite | Uma segunda dupla de janelas, maior |
| Ligação sem pista | “Erro alto” às três da manhã, e mais nada | O aviso leva o motivo, o movimento e os links |
| Métrica que explode | Um rótulo com o número do cartão derruba o Prometheus | Rótulos contados e um corte na coleta |

## As pastas

```arvore
plantao/
├── compose.yaml
├── servico/  # a recarga, em Node.js
├── prometheus/
│   ├── prometheus.yml  # o que coletar
│   ├── regras/
│   │   ├── 1-medidas.yml  # contas prontas
│   │   └── 2-alertas.yml  # quando avisar
│   └── testes/
├── alertmanager/
│   └── alertmanager.yml  # a quem avisar
├── grafana/
│   ├── gerar.mjs  # escreve o painel
│   ├── paineis/
│   └── provisioning/
├── treino/  # passageiros e telefone de mentira
├── medir/
└── testes/
```

## O conjunto

```yaml compose.yaml
name: ${PROJETO:-plantao}

services:
  recarga:
    build: ./servico
    image: ${PROJETO:-plantao}-recarga
    environment: { DEFEITOS: "sim" } # só no treino: libera a porta que provoca falhas
    networks: [casa]
    restart: unless-stopped

  passageiros: # o movimento de mentira
    image: node:24-alpine
    init: true
    command: node /treino/passageiros.mjs http://recarga:3000
    volumes: ["./treino:/treino:ro"]
    networks: [casa]

  prometheus:
    image: prom/prometheus:v3.17.0
    command:
      - --config.file=/etc/prometheus/prometheus.yml
      - --storage.tsdb.path=/prometheus
      - --storage.tsdb.retention.time=35d
      - --storage.tsdb.retention.size=8GB
      - --web.enable-lifecycle
      - --web.external-url=http://localhost:${PORTA_PROMETHEUS:-9090}
    volumes: ["./prometheus:/etc/prometheus:ro", "series:/prometheus"]
    ports: ["127.0.0.1:${PORTA_PROMETHEUS:-9090}:9090"]
    networks: [casa]
    mem_limit: 1g

  alertmanager:
    image: prom/alertmanager:v0.35.1
    command: [--config.file=/etc/alertmanager/alertmanager.yml, --storage.path=/alertmanager]
    volumes: ["./alertmanager:/etc/alertmanager:ro"]
    networks: [casa]

  telefone: # finge ser o celular de quem está de plantão
    image: node:24-alpine
    init: true
    command: node /treino/telefone.mjs
    volumes: ["./treino:/treino:ro"]
    networks: [casa]

  grafana:
    image: grafana/grafana:12.4.13
    environment:
      GF_AUTH_ANONYMOUS_ENABLED: "true" # treino: qualquer um olha, ninguém edita
      GF_AUTH_ANONYMOUS_ORG_ROLE: Viewer
      GF_SECURITY_ADMIN_PASSWORD__FILE: /run/secrets/senha_grafana
      GF_ANALYTICS_REPORTING_ENABLED: "false"
      GF_ANALYTICS_CHECK_FOR_UPDATES: "false"
    secrets: [senha_grafana]
    volumes:
      - ./grafana/provisioning:/etc/grafana/provisioning:ro
      - ./grafana/paineis:/paineis:ro
    ports: ["127.0.0.1:${PORTA_GRAFANA:-3030}:3000"]
    networks: [casa]
    mem_limit: 512m

networks:
  casa: {}
volumes:
  series: {}
secrets:
  senha_grafana: { file: ./segredos/grafana }
```

```bash
mkdir -p segredos && openssl rand -hex 16 > segredos/grafana
node grafana/gerar.mjs
docker compose up -d --build
```

Os dois programas do treino, os passageiros e o telefone:

```js treino/passageiros.mjs
// Cerca de 30 recargas por segundo, sem parar. Uma em cada dez é de cartão recusado.
const base = process.argv[2]
setInterval(() => {
  const cartao = Math.floor(Math.random() * 1e6)
  fetch(`${base}/recargas?cartao=${cartao}&centavos=2000`, { method: 'POST' })
    .then((r) => r.arrayBuffer(), () => {})
}, 33)
```

```js treino/telefone.mjs
// Mostra o que chegaria a cada destino. GET / devolve a contagem.
import { createServer } from 'node:http'
const recebidos = { ligar: 0, tarefa: 0, batimento: 0 }
createServer(async (pedido, resposta) => {
  const destino = pedido.url.slice(1)
  if (!destino) return resposta.end(JSON.stringify(recebidos))
  let corpo = ''
  for await (const parte of pedido) corpo += parte
  recebidos[destino]++
  if (destino !== 'batimento') {
    const { status, alerts } = JSON.parse(corpo)
    console.log(`\n[${destino}] ${status === 'firing' ? 'TOCANDO' : 'resolvido'}`)
    for (const { labels, annotations } of alerts) {
      console.log(`  ${labels.alertname}`)
      for (const [nome, texto] of Object.entries(annotations)) console.log(`    ${nome}: ${texto}`)
    }
  }
  resposta.end()
}).listen(8000)
```

O Prometheus abre em `http://localhost:9090`, e o painel em `http://localhost:3030/d/recarga`. O “telefone” é um programa que escreve no registro o que chegaria ao celular:

```bash
docker compose logs -f telefone
```

## Provocar uma falha

O banco de treino aceita um pedido de defeito. Aqui, 40% das cobranças passam a falhar:

```bash
docker compose exec recarga node -e \
  "fetch('http://127.0.0.1:3000/defeito?fora=0.4',{method:'POST'}).then(()=>process.exit())"
```

No nosso teste, a ligação chegou **66 segundos** depois:

```text
[ligar] TOCANDO
  RecargaFalhandoMuito
    movimento: 10.3 pedidos por segundo agora.
    painel: http://localhost:3030/d/recarga?from=now-3h
    pista: Motivo que mais aparece: banco.
    resumo: 14.04% das recargas falham por culpa nossa
    roteiro: https://exemplo.interno/roteiros/recarga#falhando
```

Os 14% são a conta da última **hora**. O conjunto estava no ar havia poucos minutos, quase todos sem erro.

> [!nao] Alertar em tudo o que tem número
>
> Processador em 90% pode ser ótimo: a máquina está trabalhando. Quem está de plantão precisa saber se o **passageiro** está sofrendo. O resto vira gráfico, para consultar depois da ligação.

> [!atencao] Um serviço, de propósito
>
> O exemplo vigia um programa só, para caber na leitura. Com dez, as regras são as mesmas, com um rótulo a mais dizendo de quem se fala. O que cresce é a conversa com cada time sobre **qual promessa** ele faz.
