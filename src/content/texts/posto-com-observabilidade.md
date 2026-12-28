> [!definicao]
>
> **Qualidade** é descobrir o problema enquanto ele é barato. **Observabilidade** é descobrir o que sobrou antes que alguém reclame. O projeto junta as duas em volta de um serviço pequeno, e mostra onde uma termina e a outra começa.

> [!analogia] A cozinha e o salão
>
> O cozinheiro prova o molho antes de servir. O garçom observa a mesa depois: prato pela metade, cara feia, copo vazio. Restaurante que só prova serve prato frio sem saber. Restaurante que só observa descobre o sal **pela careta do cliente**.

```animacao
prova-e-garcom-observabilidade
```

## O serviço

Uma agenda de vacinação. A pessoa vê as vagas, marca, e recebe uma mensagem no celular. O serviço de mensagens é de outra empresa, e outra equipe lê as marcações para mandar lembretes.

| Perigo | O que dá errado | Quem procura |
| --- | --- | --- |
| Regra errada | Um bebê de cinco meses marca a vacina dos seis | Teste de unidade |
| Vaga vendida duas vezes | Vinte pessoas disputam três vagas | Teste com o banco de verdade |
| Mudança que quebra o vizinho | Um campo muda de nome, e os lembretes param | Teste de contrato |
| Peças que não se encaixam | Uma variável com o nome errado | Teste de ponta a ponta |
| Lento só quando enche | Funciona com dez pessoas, e trava com mil | Teste de carga |
| O que ninguém imaginou | A empresa de mensagens fica lenta | Promessa vigiada em produção |

## As pastas

```arvore
posto/
├── compose.yaml
├── agenda/
│   ├── esquema.sql
│   ├── src/
│   │   ├── nucleo.ts  # regras, sem rede nem banco
│   │   ├── banco.ts
│   │   ├── http.ts
│   │   ├── medidas.ts
│   │   └── main.ts
│   └── testes/  # unidade, integração e contrato
├── lembretes/  # a outra equipe, com o contrato dela
├── sms/  # a empresa de mensagens, de mentira
├── prometheus/  # a promessa vigiada
├── testes/  # ponta a ponta
├── medir/  # carga, defeitos plantados e incidente
└── relatorio/
```

## O conjunto

```yaml compose.yaml
name: ${PROJETO:-posto}

services:
  agenda:
    build: ./agenda
    image: ${PROJETO:-posto}-agenda
    init: true
    environment: { BANCO: "postgres://postgres:treino@banco/postgres", SMS: "http://sms:3000" }
    ports: ["127.0.0.1:${PORTA_AGENDA:-8080}:3000"]
    networks: [casa]
    depends_on: { banco: { condition: service_healthy }, sms: { condition: service_started } }
    healthcheck: { test: [CMD, wget, -qO-, http://127.0.0.1:3000/saude], interval: 3s, start_period: 15s }
    mem_limit: 256m
  sms:
    image: node:24-alpine
    init: true
    command: node /sms/sms.mjs
    volumes: ["./sms:/sms:ro"]
    networks: [casa]
  banco:
    image: postgres:17-alpine
    environment: { POSTGRES_PASSWORD: treino } # só no treino
    volumes: ["./agenda/esquema.sql:/docker-entrypoint-initdb.d/1.sql:ro", "./testes/vagas.sql:/docker-entrypoint-initdb.d/2.sql:ro"]
    networks: [casa]
    healthcheck: { test: [CMD, pg_isready, -U, postgres, -h, 127.0.0.1], interval: 2s, start_period: 20s }
    mem_limit: 512m
  prometheus:
    image: prom/prometheus:v3.17.0
    volumes: ["./prometheus:/etc/prometheus:ro"]
    ports: ["127.0.0.1:${PORTA_PROMETHEUS:-9090}:9090"]
    networks: [casa]
    mem_limit: 512m

networks: { casa: {} }
```

O serviço de mensagens é nosso, para podermos deixá-lo lento quando quisermos:

```js sms/sms.mjs
// O serviço de mensagens de outra empresa, de mentira. POST /humor?ms=3000 deixa todos lentos.
import { createServer } from 'node:http'
import { setTimeout as dormir } from 'node:timers/promises'
let ms = 40, mandadas = 0
createServer(async (pedido, resposta) => {
  const url = new URL(pedido.url, 'http://sms')
  if (url.pathname === '/humor') ms = Number(url.searchParams.get('ms'))
  else if (pedido.method === 'POST') { await dormir(ms); mandadas++ }
  resposta.end(JSON.stringify({ ms, mandadas }))
}).listen(3000)
```

```bash
docker compose up -d --build --wait
curl "localhost:8080/vagas?dia=$(date -d '+5 days' +%F)"
```

> [!nao] Qualidade não é a quantidade de testes
>
> Mil testes que repetem a mesma pergunta deixam as outras cinco sem resposta. Antes de escrever mais um, pergunte que **tipo de erro** ele pegaria e se alguém já pega.

> [!atencao] Teste e observação dividem a conta
>
> Quanto mais cara a surpresa, mais vale testar antes. Quanto mais rara e estranha, mais vale vigiar e desfazer rápido. Ninguém consegue testar “a empresa de mensagens ficou lenta às 15 h” para todas as empresas, mas todos conseguem **medir a própria resposta**.
