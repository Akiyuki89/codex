> [!definicao]
>
> **Observabilidade** é conseguir responder “o que está acontecendo?” sem parar o sistema. **Teste de carga** é fingir ser uma multidão, para saber antes o que acontece com ela.

> [!analogia] O teste de esforço
>
> O médico não pergunta só “o senhor cansa?”. Ele põe a pessoa na esteira, cola os fios no peito e aumenta a velocidade **aos poucos**, olhando a tela. Sem os fios, a esteira só mostraria alguém caindo. Sem a esteira, os fios só mostrariam alguém sentado. Um precisa do outro.

```animacao
teste-de-esforco-java
```

## O que medir

| Pergunta da Lia | Medida |
| --- | --- |
| A compra está rápida? | `http_server_requests_seconds` da rota `/pedidos` |
| Quanto esperam até o cartão passar? | `loja_pedido_concluido_seconds` |
| O carteiro está entregando? | `loja_avisos_pendentes` |

As de HTTP o Spring já traz. As outras duas são nossas: uma linha no `CobrancaPelaFila` e outra na `Montagem`. Na porta 8081, depois de duas compras:

```text saída
loja_avisos_pendentes 0.0
loja_pedido_concluido_seconds_count{situacao="PAGO"} 1
loja_pedido_concluido_seconds_sum{situacao="PAGO"} 0.283926672
loja_pedido_concluido_seconds_count{situacao="RECUSADO"} 1
loja_pedido_concluido_seconds_sum{situacao="RECUSADO"} 0.214478069
loja_pedido_concluido_seconds_max{situacao="PAGO"} 0.283926672
loja_pedido_concluido_seconds_max{situacao="RECUSADO"} 0.214478069
```

A segunda é a mais importante, e é a que costuma faltar. A loja pode responder em 3 milésimos e deixar todos esperando meia hora pelo cartão.

## Avisar quando importa

```yaml ferramentas/alertas.yml
groups:
  - name: loja
    rules:
      - alert: AvisosParados
        expr: max(loja_avisos_pendentes) > 500
        for: 2m
        annotations: { summary: "O carteiro não está entregando: veja o RabbitMQ" }
      - alert: PagamentoDemorando
        expr: >
          histogram_quantile(0.95, sum by (le) (rate(loja_pedido_concluido_seconds_bucket[5m]))) > 30
        for: 5m
        annotations: { summary: "Clientes esperam mais de 30 s pela confirmação" }
      - alert: CompraFalhando
        expr: >
          sum(rate(http_server_requests_seconds_count{uri="/pedidos",status=~"5.."}[5m]))
          / sum(rate(http_server_requests_seconds_count{uri="/pedidos"}[5m])) > 0.01
        for: 2m
        annotations: { summary: "Mais de 1% das compras termina em erro nosso" }
```

Cada alerta diz o que **o cliente** sente ou o que alguém deve **fazer**. “CPU em 80%” não está ali: pode ser só a loja trabalhando bem.

## Achar um pedido no log

Todo log da cobrança leva o número do pedido. A Bia liga e diz “não recebi”. Você procura o número e vê a história: criado, cobrado, pago, ou repetido.

## A venda de mentira

```js ferramentas/venda.js
import http from 'k6/http';
import { check } from 'k6';
import { Counter } from 'k6/metrics';
import exec from 'k6/execution';

const fichas = open('./fichas.txt').trim().split('\n');
const vendidos = new Counter('vendidos'), acabou = new Counter('acabou');
const ritmo = Number(__ENV.RITMO || 200), produto = __ENV.PRODUTO || 'panetone';

http.setResponseCallback(http.expectedStatuses(200, 201, 409));

export const options = {
  scenarios: {
    comprar: { executor: 'constant-arrival-rate', exec: 'comprar', rate: ritmo, duration: '15s', preAllocatedVUs: 100, maxVUs: 300 },
    olhar:   { executor: 'constant-arrival-rate', exec: 'olhar', rate: ritmo * 2, duration: '15s', preAllocatedVUs: 100, maxVUs: 300 },
  },
  thresholds: { 'http_req_duration{scenario:comprar}': ['p(95)<300'], 'http_req_duration{scenario:olhar}': ['p(95)<100'], http_req_failed: ['rate<0.001'] },
  summaryTrendStats: ['med', 'p(95)', 'p(99)', 'max'],
};

export function comprar() {
  const n = exec.scenario.iterationInTest;
  const r = http.post('http://localhost:8080/pedidos', JSON.stringify({ itens: { [produto]: 1 } }), {
    headers: { Authorization: `Bearer ${fichas[n % fichas.length]}`, 'Content-Type': 'application/json', 'Idempotency-Key': `venda-${n}-0000` },
  });
  if (r.status === 201) vendidos.add(1);
  if (r.status === 409) acabou.add(1);
}
export function olhar() {
  check(http.get('http://localhost:8080/produtos'), { 'vitrine abriu': (r) => r.status === 200 });
}
```

- **`constant-arrival-rate`**: chegam 200 por segundo, com a loja rápida ou lenta. É assim que uma multidão se comporta. Ela não espera a vez
- **`thresholds`**: a nota de corte. Passou dela, o k6 termina com erro, e o pipeline para
- **`fichas.txt`**: 500 fichas de clientes, criadas antes com uma chave de teste

## O requisito: 200 compras e 400 visitas

```text saída
vendidos.......................: 3001   199.999072/s
{ scenario:comprar }.........: med=2.12ms   p(95)=3.56ms   p(99)=6.1ms  max=11.28ms
{ scenario:olhar }...........: med=354.45µs p(95)=777.17µs p(99)=1.8ms  max=9.63ms 
http_req_failed................: 0.00%  0 out of 9002
no fim da venda: PAGO 3001
```

O pedido era 95% abaixo de **300 ms**. Deu **3,56 ms**. E quando triplicamos, para 600 compras e 1.200 visitas por segundo:

```text saída
  █ THRESHOLDS 
http_req_duration{scenario:comprar}
✓ 'p(95)<300' p(95)=16.31ms
http_req_duration{scenario:olhar}
✓ 'p(95)<100' p(95)=2.31ms
http_req_failed
✓ 'rate<0.001' rate=0.00%
```

## Como ler estes números

- Tudo rodou em **um computador só**: a loja com 4 processadores, o banco com 2 e o k6 com 3. Não há internet no meio
- Os ensaios duraram 15 segundos. Vazamento de memória e tabela que cresce só aparecem em **horas**
- Antes de cada medição, a loja foi aquecida. Fria, ela é outra: veja o [último artigo](/conceitos/loja-em-java-desempenho)

Então não leve o “3,56”. Leve o método, e meça no seu servidor.

- [ ] Sei quanto o cliente espera, do clique ao “pago”
- [ ] Cada alerta tem uma ação
- [ ] Ensaiei com o triplo do esperado

> [!nao] Quantas pessoas esperar?
>
> Olhe o ano passado, pergunte onde a Lia vai anunciar e multiplique por três. Errar para mais custa uma tarde. Para menos, custa a venda.

> [!atencao] Ensaiar em produção sem avisar
>
> O teste cria pedidos de verdade, cobra cartões e acorda gente. Use um ambiente à parte, com a maquininha de mentira.
