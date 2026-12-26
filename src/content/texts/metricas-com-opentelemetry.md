> [!definicao]
>
> Uma **métrica** é um número medido ao longo do tempo. No OpenTelemetry, você escolhe um **instrumento** de acordo com o jeito que esse número se comporta.

> [!analogia] Quatro aparelhos do carro
>
> **Counter:** o hodômetro, que só sobe. **UpDownCounter:** quantas pessoas estão dentro. **Gauge:** o velocímetro. **Histogram:** o diário com a duração de cada viagem, em faixas.

```animacao
aparelhos-do-carro
```

## Escolhendo

```ramos
O número...
Só aumenta? -> Counter, como pedidos criados
Sobe e desce, e você soma as mudanças? -> UpDownCounter, como conexões abertas
É uma leitura do momento? -> Gauge, como temperatura
Importa a distribuição? -> Histogram, como duração
```

## Na prática

```ts metricas.ts
import { metrics } from "@opentelemetry/api";

const meter = metrics.getMeter("loja.pedidos", "1.0.0");

export const pedidosCriados = meter.createCounter("loja.pedidos.criados", {
  unit: "{pedido}",
  description: "Pedidos criados com sucesso",
});

export const tempoDeFrete = meter.createHistogram("loja.frete.duracao", {
  unit: "s",
  advice: { explicitBucketBoundaries: [0.05, 0.1, 0.25, 0.5, 1, 2] },
});

// Lido sozinho, a cada coleta
declare function tamanhoDaFila(): number;
meter
  .createObservableGauge("loja.fila.tamanho")
  .addCallback((leitura) => leitura.observe(tamanhoDaFila()));

pedidosCriados.add(1, { "loja.pagamento.tipo": "pix" });
tempoDeFrete.record(0.031);
```

No Prometheus, a primeira aparece como `loja_pedidos_criados_total`. Os pontos viram `_`, e contadores ganham `_total`.

> [!atencao] Faixas do histograma
>
> As faixas padrão foram pensadas para milissegundos. Se você mede em **segundos**, defina as suas, ou quase tudo cai na primeira.

## Cardinalidade: a conta que explode

Cada combinação diferente de atributos vira uma **série** guardada separadamente.

```text
100 rotas × 10 status × 5 regiões × 3 versões = 15.000 séries
```

Troque “rota” por “id do usuário” e são milhões.

| Bom atributo | Mau atributo |
| --- | --- |
| Tipo de pagamento | Número do pedido |
| Rota `/pedidos/:id` | Endereço `/pedidos/8731` |
| Código do erro | Mensagem do erro |

No nosso teste, com limite de 5 séries e 50 usuários, o SDK guardou 4 usuários e jogou **os outros 46** em uma série marcada `otel.metric.overflow`. O total continua certo, mas o detalhe se perde.

## Delta ou cumulativo

- **Cumulativo:** “até agora, 1.200”. É o que o Prometheus espera e o padrão do SDK.
- **Delta:** “desde a última vez, 30”. Alguns serviços pagos preferem.
