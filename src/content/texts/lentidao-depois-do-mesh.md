> [!definicao]
>
> Um pedido no mesh tem quatro tempos: o proxy de quem chama, a rede, o proxy de quem recebe e o **programa**. "O Istio deixou lento" é uma hipótese. Medir as quatro partes mostra onde está a demora.

> [!analogia] O trajeto que ficou maior
>
> Depois da catraca nova, a ida ao trabalho passou de 40 para 65 minutos. Culpa da catraca? Cronometre: a catraca leva **cinco segundos**. O que mudou foi o ônibus, que agora passa **cheio** e não para no primeiro ponto. A catraca só foi a novidade da semana.

```animacao
catraca-e-onibus-cheio-istio
```

## Comece pela comparação justa

Dois clientes no mesmo cluster, o mesmo serviço, mil chamadas cada:

```text sem proxy nenhum, e com proxy dos dois lados
sem mesh: p50 0.58 ms   p99 0.99 ms
com mesh: p50 1.55 ms   p99 3.47 ms
```

A diferença é o custo dos dois proxies, em um laboratório pequeno. O seu número será outro, e a **ordem de grandeza** é esta: milissegundos. Se a sua página ficou um segundo mais lenta, a causa é outra.

## O log separa as partes

```bash
kubectl exec deploy/site -- curl -s -o /dev/null pedidos/delay/0.3
for quem in site pedidos; do
  kubectl logs deploy/$quem -c istio-proxy | grep delay | tail -1
done
```

```text os dois números que importam: duração total e tempo do outro lado
proxy do site: total 306 ms, do outro lado 306 ms
proxy do pedidos: total 301 ms, do outro lado 301 ms
```

O proxy do `pedidos` diz que o **programa** levou quase tudo. A conta entre as linhas dá o resto:

**Quem ficou com o tempo?**

```fluxo
"do outro lado" no proxy do pedidos: o PROGRAMA
total no proxy do pedidos, menos isso: o proxy que recebeu
"do outro lado" no proxy do site, menos o total do pedidos: a REDE
total no proxy do site, menos "do outro lado": o proxy que chamou
```

## Quando o culpado é mesmo o proxy

O mais comum é **falta de CPU**. O limite do sidecar é baixo, o tráfego cresce, e o Kubernetes segura o proxy por instantes. O p50 fica bom, e o p99 dispara:

```bash
kubectl patch deployment frete-v1 frete-v2 fortio -p '{"spec":{"template":{"metadata":{"annotations":{
  "sidecar.istio.io/proxyCPU": "10m", "sidecar.istio.io/proxyCPULimit": "20m"}}}}}'
```

```text a mesma medida, com o proxy apertado em 0,02 de CPU
com mesh, sem CPU: p50 1.8 ms   p99 210 ms
```

Confira no seu cluster com `container_cpu_cfs_throttled_periods_total`, filtrando `container="istio-proxy"`. O ajuste está em [Recursos do proxy](/conceitos/recursos-do-proxy-do-istio).

## Outros suspeitos

| Sintoma | Procure |
| --- | --- |
| Lento só no **primeiro** pedido | Conexão nova a cada chamada: o programa não reaproveita |
| Lento e com mais carga no destino | Repetições: `x-envoy-attempt-count` maior que 1 |
| 5 segundos exatos | [DNS](/conceitos/falhas-de-dns-no-istio) |
| Lento só para uma cópia | Uma máquina ruim: compare por `destination_workload` e pod |
| Lento em chamada longa | Um `EnvoyFilter` ou Wasm no caminho |
| Lento com muitos serviços | Proxy com configuração enorme: [diminua](/conceitos/diminuir-a-configuracao-enviada) |

```ramos
Em que percentil dói?
p50 e p99 subiram juntos, poucos ms -> é o custo do proxy: decida se vale
Só o p99 -> CPU apertada, conexão nova, repetição
Tudo, e muito -> não é o proxy: siga o rastro até o programa
```

> [!nao] Desligar o mesh inteiro como teste
>
> Muda dez coisas de uma vez e não prova nada. Tire o sidecar de **um** par de serviços, com `sidecar.istio.io/inject: "false"`, e compare lado a lado no mesmo minuto.

> [!atencao] Cronometre antes de culpar
>
> O log dá o total e o tempo do outro lado, nos dois proxies: quatro partes. Poucos milissegundos são do mesh. Centenas são CPU, repetição, DNS ou o programa.
