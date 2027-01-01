> [!definicao]
>
> Quando há várias cópias, alguém escolhe qual atende. No mesh, quem escolhe é o **proxy de quem chama**, a cada pedido, seguindo um **algoritmo** que você pode trocar na DestinationRule.

> [!analogia] Filas do mercado
>
> Quem usa **rodízio** vai ao próximo caixa, mesmo que ali haja um carrinho cheio. Quem usa o **padrão** olha dois caixas ao acaso e entra no de fila menor. Não é a melhor fila do mercado, mas quase nunca é a pior, e ninguém perde tempo olhando todas.

```animacao
filas-do-mercado-istio
```

## Os três que se usam

| Nome | Como escolhe | Quando |
| --- | --- | --- |
| **LEAST_REQUEST** | Sorteia duas, usa a menos ocupada | O padrão: quase sempre |
| **ROUND_ROBIN** | Uma depois da outra | Pedidos muito parecidos |
| **RANDOM** | Sorteia uma | Muitas cópias, muito tráfego |

Há um quarto, `PASSTHROUGH`, que não escolhe nada e usa o endereço original. É para casos raros.

## A diferença, medida

Quatro cópias do serviço de pedidos, e **uma** delas é lenta: demora 300 ms, quando as outras respondem na hora. Mil pedidos, vinte ao mesmo tempo:

```yaml lento.yaml
apiVersion: apps/v1
kind: Deployment
metadata: { name: lento }
spec:
  selector: { matchLabels: { app: lento } }
  replicas: 4
  template:
    metadata: { labels: { app: lento } }
    spec:
      containers:
        - name: api
          image: hashicorp/http-echo:1.0
          args: ["-text=ok"]
---
apiVersion: v1
kind: Service
metadata: { name: lento }
spec: { selector: { app: lento }, ports: [{ name: http, port: 80, targetPort: 5678 }] }
```

```yaml escolha.yaml
apiVersion: networking.istio.io/v1
kind: DestinationRule
metadata: { name: lento }
spec:
  host: lento
  trafficPolicy: { loadBalancer: { simple: ROUND_ROBIN } } # e depois os outros dois
```

```bash
kubectl exec deploy/carga -- fortio load -c 20 -qps 0 -n 2000 http://lento/
```

Um resumo das três medidas, com tempo médio, p90 e pedidos por segundo:

```text saída
algoritmo	média	p90	por segundo
ROUND_ROBIN	76 ms	313 ms	212
RANDOM	76 ms	305 ms	206
LEAST_REQUEST	21 ms	2 ms	588
```

O rodízio insiste em mandar **um quarto** dos pedidos à cópia lenta. O padrão percebe que ela está sempre ocupada e a procura muito menos.

## Por que importa mais com HTTP/2

O Kubernetes sozinho divide **ligações**. Com gRPC, uma ligação dura horas, e todos os pedidos dela caem na mesma cópia. O proxy lê os pedidos e divide **cada um**, mesmo na mesma ligação. É um dos ganhos mais imediatos do mesh.

```ramos
As cópias estão desequilibradas. Por quê?
Uma está doente -> outlierDetection, para tirá-la
Uma acabou de nascer -> Aquecimento
Há sessão presa -> É esperado: poucos clientes grandes pesam
Quem chama não tem proxy -> Volta a ser por ligação
Há preferência por região -> É de propósito
```

> [!nao] Trocar para ROUND_ROBIN porque "é mais justo"
>
> Justo no número de pedidos, e injusto no trabalho. A própria documentação do Istio recomenda LEAST_REQUEST no lugar dele em quase todos os casos.

> [!atencao] Olhe duas filas, entre na menor
>
> O padrão já é o LEAST_REQUEST. Mude só com uma medida na mão que mostre ganho.
