> [!definicao]
>
> Aqui cada dependência ganha uma regra de falha conforme o **papel** dela: o frete tem **prazo** curto, o catálogo tem **nova tentativa**, o pagamento **não se repete**, e cópias doentes **descansam**.

> [!analogia] Quando o forno falha
>
> Sem **pão de entrada**, o jantar continua. Sem **prato principal**, tenta-se o segundo forno. A **conta**, essa nunca se passa duas vezes "para garantir". Cada falha tem uma resposta, combinada antes do sábado à noite.

```animacao
quando-o-forno-falha-istio
```

## A decisão, por serviço

| Dependência | Prazo | Repetir? | Por quê |
| --- | --- | --- | --- |
| frete | 300 ms | Não | Há plano B: "a combinar" |
| catalogo | 2 s | Sim, até 3 vezes | Só leitura, e sem ele não há loja |
| pedidos | 5 s | Não | Grava |
| pagamento | 4 s | **Nunca** | Cobraria duas vezes |

Os prazos **encaixam**: quem está por fora espera mais do que quem está por dentro. Pedidos espera 5 s por algo que o pagamento resolve em até 4.

## As regras

```yaml falhas.yaml
apiVersion: gateway.networking.k8s.io/v1
kind: HTTPRoute
metadata: { name: frete, namespace: loja }
spec:
  parentRefs: [{ group: "", kind: Service, name: frete, port: 80 }]
  rules:
    - timeouts: { request: 300ms }
      backendRefs: [{ name: frete-v1, port: 80, weight: 100 }, { name: frete-v2, port: 80, weight: 0 }]
---
apiVersion: gateway.networking.k8s.io/v1
kind: HTTPRoute
metadata: { name: catalogo, namespace: loja }
spec:
  parentRefs: [{ group: "", kind: Service, name: catalogo, port: 80 }]
  rules:
    - matches: [{ method: GET }]
      timeouts: { request: 2s }
      retry: { attempts: 3, codes: [500, 503], backoff: 50ms }
      backendRefs: [{ name: catalogo, port: 80 }]
---
apiVersion: gateway.networking.k8s.io/v1
kind: HTTPRoute
metadata: { name: pagamento, namespace: financeiro }
spec:
  parentRefs: [{ group: "", kind: Service, name: pagamento, port: 80 }]
  rules:
    - timeouts: { request: 4s }
      retry: { attempts: 0 } # o padrão do Istio repetiria falhas de ligação
      backendRefs: [{ name: pagamento, port: 80 }]
---
apiVersion: networking.istio.io/v1
kind: DestinationRule
metadata: { name: catalogo, namespace: loja }
spec:
  host: catalogo.loja.svc.cluster.local
  trafficPolicy:
    outlierDetection: { consecutive5xxErrors: 5, interval: 5s, baseEjectionTime: 30s, maxEjectionPercent: 50 }
```

## Um dia ruim, sem as regras

O frete demora 2 segundos, e o catálogo erra em um de cada quatro pedidos:

```bash
kubectl set env deployment/frete-v1    -n loja ATRASO=2
kubectl set env deployment/catalogo-v1 -n loja FALHA=0.25
visitar() {
  kubectl exec -n loja teste -- sh -c 'for i in $(seq 40); do
    curl -s -o /dev/null -w "%{http_code} %{time_total}\n" vitrine; done' |
    awk '{ c[$1]++; t += $2 } END { for (k in c) print k ": " c[k]; printf "tempo médio: %.2f s\n", t/NR }'
}
visitar
```

```text saída
200: 32
502: 8
tempo médio: 1.61 s
```

## O mesmo dia, com as regras

```bash
kubectl apply -f falhas.yaml
visitar
kubectl exec -n loja teste -- curl -s vitrine
```

```text saída
200: 40
tempo médio: 0.32 s
{"itens": ["caneca", "camiseta"], "frete": "a combinar"}
```

O catálogo continua errando e o frete continua lento. O visitante vê a loja, com "a combinar" no lugar do valor.

**O que aconteceu com um pedido**

```fluxo
A vitrine pede o catálogo e recebe 500
O waypoint espera 50 ms e tenta de novo: 200
A vitrine pede o frete
Aos 300 ms, o waypoint desiste e responde 504
A vitrine usa a reserva: "a combinar"
```

## O pagamento não se repete

Prove, em vez de confiar. Com o pagamento falhando sempre, **uma** compra precisa gerar **uma** chamada:

```bash
kubectl set env deployment/pagamento-v1 -n financeiro FALHA=1
kubectl exec -n loja teste -- curl -s -X POST vitrine/compra
kubectl exec -n financeiro deploy/waypoint -- pilot-agent request GET stats/prometheus |
  grep '^istio_requests_total' | grep pagamento | grep -oE 'response_code="[0-9]+"|[0-9]+$' | paste - -
```

```text saída
{"erro": "vitrine: HTTP Error 502: Bad Gateway"}
response_code="500"	1
```

> [!sim] E se a resposta se perder depois da cobrança?
>
> O mesh não resolve isso. A saída é a [idempotência](/conceitos/idempotencia-na-infraestrutura): o pedido leva um número, e o pagamento, ao ver o mesmo número de novo, devolve o resultado anterior em vez de cobrar.

> [!nao] Pôr nova tentativa em todas as camadas
>
> Se vitrine, pedidos e pagamento tentam 3 vezes cada, uma falha no fim vira até 27 chamadas. Repita em **um** lugar só, o mais perto do erro.

> [!atencao] Uma resposta para cada forno
>
> Opcional tem prazo curto e plano B, leitura se repete, dinheiro não. Os prazos encaixam de dentro para fora, e tudo é provado com a falha ligada.
