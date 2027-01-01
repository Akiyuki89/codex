> [!definicao]
>
> **Canário** é liberar uma versão nova para uma parte pequena dos pedidos, **medir**, e aumentar aos poucos. Se os números piorarem, tudo volta para a antiga mudando um peso.

> [!analogia] Provar a sopa
>
> Antes de servir o salão, o cozinheiro manda **uma tigela** para uma mesa. Olha a cara das pessoas. Boa? Mais três mesas. Salgada? Só uma mesa reclamou, e a panela antiga ainda está quente.

```animacao
provar-a-sopa-istio
```

## O plano, antes de tudo

| Passo | Peso da nova | Espera | Desisto se |
| --- | --- | --- | --- |
| 1 | 5% | 10 min | Erros acima de 1% |
| 2 | 25% | 30 min | Idem, ou p99 o dobro do normal |
| 3 | 50% | 1 h | Idem |
| 4 | 100% | Um dia | Qualquer aumento de reclamações |

Decidir o "desisto se" **antes** evita a discussão na hora em que os números estão ruins e todos torcem.

## Uma sopa salgada

A v2 deste ensaio tem um defeito: em parte das chamadas, responde erro. Ela começa com 10%:

```yaml frete-canario.yaml
apiVersion: networking.istio.io/v1
kind: DestinationRule
metadata: { name: frete }
spec:
  host: frete
  subsets: [{ name: v1, labels: { version: v1 } }, { name: v2, labels: { version: v2 } }]
---
apiVersion: networking.istio.io/v1
kind: VirtualService
metadata: { name: frete }
spec:
  hosts: [frete]
  http:
    - route:
        - { destination: { host: frete, subset: v1 }, weight: 90 }
        - { destination: { host: frete, subset: v2 }, weight: 10 }
```

```bash
kubectl apply -f frete-canario.yaml
kubectl exec deploy/site -- sh -c 'for i in $(seq 400); do curl -s -o /dev/null frete; done'
```

## Medir por versão

O proxy do site já contou tudo, com a versão de quem respondeu:

```bash
kubectl exec deploy/site -c istio-proxy -- pilot-agent request GET stats/prometheus |
  grep '^istio_requests_total' | grep 'destination_app="frete"' |
  grep -oE 'destination_version="[^"]*"|response_code="[^"]*"|[0-9]+$' | paste - - -
```

```text saída
destination_version="v1"	response_code="200"	361
destination_version="v2"	response_code="500"	39
```

Em produção, essa conta mora no [Prometheus](/conceitos/metricas-prontas-do-istio), com um gráfico por versão. Aqui, o recado é claro: tudo que a v2 atende dá erro. **Desistir.**

## Voltar

```bash
kubectl patch virtualservice frete --type=json -p '[
  {"op":"replace","path":"/spec/http/0/route/0/weight","value":100},
  {"op":"replace","path":"/spec/http/0/route/1/weight","value":0}]'
kubectl exec deploy/site -- sh -c 'for i in $(seq 200); do curl -s -o /dev/null -w "%{http_code}\n" frete; done' | sort | uniq -c
```

```text saída
virtualservice.networking.istio.io/frete patched
    200 200
```

A volta levou o tempo de espalhar uma regra. A v2 continua no ar, sem tráfego, e dá para investigar com calma.

```ramos
Quando o canário não resolve sozinho
Mudou o formato do banco -> A versão antiga precisa conviver com ele
A versão nova publica mensagens diferentes -> Quem as consome precisa entender as duas
Pouquíssimo tráfego -> 5% de quase nada não prova nada: espere mais, ou use espelho
```

> [!sim] Compare com a antiga, e não com zero
>
> Se a v1 tem 0,8% de erros e a v2 tem 0,9%, o problema é da rede ou do dia. Olhe as **duas** versões no mesmo período.

> [!nao] Esquecer a regra em 50 e 50
>
> O canário precisa de fim. Terminou, a nova vira 100%, a antiga sai, e a regra é limpa. Uma ferramenta como o [Argo Rollouts](/conceitos/canario-com-argo-rollouts-e-istio) faz isso sem depender de memória.

> [!atencao] Uma tigela antes do salão
>
> Pouco tráfego, números por versão, passo seguinte. O critério de desistência vem escrito antes, e voltar é um peso.
