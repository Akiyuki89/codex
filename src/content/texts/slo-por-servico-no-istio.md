> [!definicao]
>
> Um **SLO** é a promessa que a equipe faz sobre um serviço, com número e prazo: "99,9% dos pedidos bem respondidos, em 30 dias". O 0,1% que falta é a **cota de erro**: quanto dá para falhar sem quebrar a promessa.

> [!analogia] A mesada do mês
>
> A mesada é de cem reais para trinta dias. Gastou dois num dia? Normal. Gastou **quarenta até o almoço**? Nesse ritmo, acaba depois de amanhã, e é hora de conversar **agora**, e não no dia trinta. O que importa é o ritmo do gasto.

```animacao
mesada-do-mes-istio
```

## Quanto dá para errar

```js cota.mjs
const porMes = 10_000_000;       // pedidos em 30 dias
for (const meta of [99, 99.9, 99.99]) {
  const sobra = (100 - meta) / 100;
  console.log(`${meta}%  ${Math.round(porMes * sobra).toLocaleString("pt-BR").padStart(7)} pedidos ruins,`,
    `ou ${(sobra * 30 * 24 * 60).toFixed(0)} minutos parado`);
}
```

```bash
node cota.mjs
```

```text saída
99%  100.000 pedidos ruins, ou 432 minutos parado
99.9%   10.000 pedidos ruins, ou 43 minutos parado
99.99%    1.000 pedidos ruins, ou 4 minutos parado
```

Cada nove a mais divide a cota por dez e multiplica o trabalho. Escolha a menor meta com que os usuários não reclamam.

## O que é um pedido "bom"?

Decida antes de medir. Uma definição comum: **não deu 5xx e respondeu em até 500 ms**.

```promql
# disponibilidade: a parte dos pedidos que não falhou
sum by (destination_service_name) (rate(istio_requests_total{reporter="destination", response_code!~"5.."}[5m]))
  / sum by (destination_service_name) (rate(istio_requests_total{reporter="destination"}[5m]))

# rapidez: a parte que respondeu em até 500 ms
sum by (destination_service_name) (rate(istio_request_duration_milliseconds_bucket{reporter="destination", le="500.0"}[5m]))
  / sum by (destination_service_name) (rate(istio_request_duration_milliseconds_count{reporter="destination"}[5m]))
```

O `le` precisa ser uma **gaveta que existe** no histograma. O Istio tem gavetas em 100, 250, 500 e 1000 ms, entre outras. Com `le="300.0"` a consulta volta vazia, sem erro.

E há uma pegadinha de versão: o proxy publica `le="500"`, mas o **Prometheus 3** guarda como `le="500.0"`. No Prometheus 2 era `"500"`. Uma consulta copiada de um exemplo antigo volta vazia por causa desse `.0`.

## Medir de verdade

Um minuto de tráfego, com alguns erros e algumas demoras no `pedidos`:

```text pedidos que não falharam
frete  100%
pedidos  98.041%
```

```text pedidos em até 500 ms
frete  100%
pedidos  98.079%
```

Com a meta de 99,9%, o `frete` cumpre e o `pedidos` não.

## O ritmo do gasto

*Burn rate* é quantas vezes mais rápido que o permitido você está gastando a cota:

```bash
node -e '
const meta = 0.999;
for (const erro of [0.001, 0.0144, 0.05]) {
  const ritmo = erro / (1 - meta);
  console.log(`${(erro * 100).toFixed(2)}% de erro = ritmo ${ritmo.toFixed(1)}: a cota de 30 dias acaba em ${(30 / ritmo).toFixed(1)} dias`);
}'
```

```text saída
0.10% de erro = ritmo 1.0: a cota de 30 dias acaba em 30.0 dias
1.44% de erro = ritmo 14.4: a cota de 30 dias acaba em 2.1 dias
5.00% de erro = ritmo 50.0: a cota de 30 dias acaba em 0.6 dias
```

O alerta clássico usa **duas janelas** ao mesmo tempo: uma longa, para não gritar por um tropeço, e uma curta, para calar assim que passar.

```yaml alerta.yaml
groups:
  - name: slo-pedidos
    rules:
      - record: slo:erro:rate1h
        expr: |
          sum(rate(istio_requests_total{reporter="destination", destination_service_name="pedidos", response_code=~"5.."}[1h]))
            / sum(rate(istio_requests_total{reporter="destination", destination_service_name="pedidos"}[1h]))
      - record: slo:erro:rate5m
        expr: |
          sum(rate(istio_requests_total{reporter="destination", destination_service_name="pedidos", response_code=~"5.."}[5m]))
            / sum(rate(istio_requests_total{reporter="destination", destination_service_name="pedidos"}[5m]))
      - alert: PedidosGastandoACotaDepressa
        expr: slo:erro:rate1h > 14.4 * 0.001 and slo:erro:rate5m > 14.4 * 0.001
        labels: { gravidade: acorda }
        annotations:
          resumo: "pedidos: neste ritmo, a cota do mês acaba em dois dias"
```

```bash
kubectl exec -i -n istio-system deploy/prometheus -c prometheus-server -- \
  sh -c 'cat > /tmp/a.yaml && promtool check rules /tmp/a.yaml' < alerta.yaml
```

```text saída
Checking /tmp/a.yaml
  SUCCESS: 3 rules found
```

## O que fazer com a cota

```ramos
Como está a cota do mês?
Sobra muito -> pode arriscar: publique mais, ensaie falhas
Perto do fim -> só conserto e estabilidade até virar o mês
Estourada -> pare as novidades e trate a causa
Sobra sempre, todo mês -> a meta está frouxa, ou ninguém está inovando
```

É essa conversa que faz o SLO valer. Sem ela, é mais um gráfico.

> [!nao] Prometer 100%
>
> Com 100% a cota é zero, e todo deploy é uma quebra de promessa. Nem o celular do usuário entrega isso: a rede dele falha mais que o seu serviço.

> [!atencao] Promessa, cota e ritmo
>
> Escolha a meta, defina "bom", meça com `istio_requests_total` e o histograma, e alerte pelo ritmo do gasto. O mesh dá a medida igual para todos os serviços.
