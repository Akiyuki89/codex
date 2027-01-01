> [!definicao]
>
> O **Fortio** é um programa de teste de carga que nasceu dentro do projeto Istio. Ele manda pedidos em um **ritmo fixo** e conta quanto demorou cada um.

> [!analogia] O teste da ponte nova
>
> Antes de abrir a ponte, os engenheiros estacionam **caminhões cheios de areia** e medem quanto ela cede. Com um, com cinco, com dez. Sabem o peso de cada um e anotam cada medida. Ninguém descobre o limite no dia da inauguração, com o público em cima.

```animacao
teste-da-ponte-istio
```

## Suba o medidor e o alvo

O mesmo programa faz os dois papéis:

```yaml medidor.yaml
apiVersion: apps/v1
kind: Deployment
metadata: { name: medidor }
spec:
  selector: { matchLabels: { app: medidor } }
  template:
    metadata: { labels: { app: medidor } }
    spec:
      containers: [{ name: fortio, image: "fortio/fortio:latest", args: [server], imagePullPolicy: IfNotPresent }]
```

## O primeiro teste

```bash
kubectl apply -f medidor.yaml
kubectl exec deploy/medidor -c fortio -- fortio load -qps 50 -c 4 -t 10s http://pedidos/get
```

```text saída
Aggregated Function Time : count 500
   avg 0.0015737346 +/- 0.0002715 min 0.00125243 max 0.003036836 sum 0.786867293
# target 50% 0.00165886
# target 75% 0.00186289
# target 90% 0.00198531
# target 99% 0.0029
# target 99.9% 0.00301842
Sockets used: 4 (for perfect keepalive, would be 4)
Code 200 : 500 (100.0 %)
All done 500 calls (plus 4 warmup) 1.574 ms avg, 50.0 qps
```

| Opção | O que é |
| --- | --- |
| `-qps 50` | Pedidos por segundo. `0` quer dizer "o mais rápido que der" |
| `-c 4` | Conexões ao mesmo tempo |
| `-t 10s` | Duração |
| `-n 500` | Em vez do tempo, um número de pedidos |
| `-json -` | Resultado em JSON, para guardar e comparar |

## Como ler

**As linhas, na ordem de importância**

```fluxo
Code 200 com 100% -> se há erro, o tempo não quer dizer nada
O QPS alcançado -> se ficou abaixo do pedido, algo saturou
p50 -> o pedido típico
p99 -> o pedido azarado, que alguém recebe a cada cem
A média -> por último, porque um valor ruim a distorce
```

Por que o p99 importa? Uma página que faz 30 chamadas tem uma chance em quatro de pegar pelo menos **um** pedido azarado.

## Ache o ponto em que ele cede

Suba o ritmo aos poucos e pare quando o p99 der um salto. Este alvo leva 20 ms por pedido, e só há 4 conexões:

```bash
for ritmo in 50 100 150 250; do
  kubectl exec deploy/medidor -c fortio -- fortio load -qps $ritmo -c 4 -t 8s -quiet -json - http://pedidos/delay/0.02 2>/dev/null |
    jq -r --arg r $ritmo '"pedi \($r)/s   saiu \(.ActualQPS | round)/s   p99 \(.DurationHistogram.Percentiles[] | select(.Percentile == 99) | .Value * 1000 | round) ms"'
done
```

```text saída
pedi 50/s   saiu 50/s   p99 24 ms
pedi 100/s   saiu 100/s   p99 23 ms
pedi 150/s   saiu 150/s   p99 22 ms
pedi 250/s   saiu 186/s   p99 23 ms
```

Quatro conexões, com cerca de 20 ms por pedido, dão perto de 200 por segundo, e nada além. Pedir 250 não faz o serviço ir mais rápido: só mostra que o **medidor** ficou sem conexões. Se o "saiu" é menor que o "pedi", descubra quem saturou antes de concluir.

## Medir direito

```ramos
O número ficou estranho?
Muda muito de uma vez para outra -> Teste curto demais, ou máquina dividida
O primeiro teste é sempre pior -> Aqueça por alguns segundos antes
O medidor usa 100% de CPU -> Você está medindo o medidor
Muito erro 429 ou 503 -> Um limite do próprio mesh agindo
```

> [!nao] Testar carga em produção sem avisar, ou no site dos outros
>
> Um teste de carga é igual a um ataque para quem está do outro lado. Só no que é seu, com hora marcada, com quem cuida do serviço sabendo, e com ritmo que você consegue parar.

> [!atencao] Areia antes do público
>
> Ritmo fixo, poucas conexões, dentro do cluster, com aquecimento e três repetições. Confira os erros antes de ler os tempos, e o p99 antes da média.
