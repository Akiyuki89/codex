> [!definicao]
>
> **Inferência** é usar um modelo já treinado para responder. A extensão de inferência da Gateway API troca o Service por um **InferencePool**: um grupo de pods com um **escolhedor** (em inglês, *endpoint picker*) que decide, a cada pedido, qual deles atende.

> [!analogia] O fiscal dos caixas
>
> No supermercado sem fiscal, você escolhe a fila mais **curta**, e cai atrás de três carrinhos cheios. Com o **fiscal**, que vê quantos itens há em cada carrinho e qual caixa está travado, a frase é outra: "o senhor, no **sete**". Ele não passa produto nenhum. Só enxerga o que você não enxerga.

```animacao
fiscal-dos-caixas-istio
```

## Por que o balanceamento comum erra

Para o proxy, duas cópias com um pedido cada estão **iguais**. Mas uma pode estar escrevendo uma resposta de dez palavras e a outra, um livro. Só o servidor do modelo sabe da própria fila e da memória da placa, e ele publica isso em métricas. O artigo sobre [lotes e cache](/conceitos/batching-e-kv-cache) mostra por que essa memória importa.

## As peças

**O caminho de uma pergunta**

```fluxo
O pedido chega ao gateway
O gateway pergunta ao escolhedor: quem atende?
O escolhedor compara fila e memória de cada pod, lidas das métricas
Ele responde com o endereço de um pod
O gateway entrega o pedido a esse pod
```

## Ligue e prepare

Instale as definições da extensão e ligue as duas opções:

```bash
kubectl apply -k "github.com/kubernetes-sigs/gateway-api-inference-extension/config/crd?ref=v1.0.1"
istioctl install --set profile=ambient -y \
  --set values.pilot.env.SUPPORT_GATEWAY_API_INFERENCE_EXTENSION=true \
  --set values.pilot.env.ENABLE_GATEWAY_API_INFERENCE_EXTENSION=true
```

Usaremos o [modelo de mentira](/conceitos/mesh-para-modelos-de-ia), em duas cópias. A `modelo-a` diz que tem 20 pedidos na fila e a memória quase cheia. A `modelo-b` está livre.

```yaml grupo.yaml
apiVersion: inference.networking.k8s.io/v1
kind: InferencePool
metadata: { name: falante }
spec:
  selector: { matchLabels: { app: modelo } }
  targetPorts: [{ number: 8000 }]
  endpointPickerRef:
    name: escolhedor
    port: { number: 9002 }
---
apiVersion: gateway.networking.k8s.io/v1
kind: Gateway
metadata:
  name: ia
  annotations: { networking.istio.io/service-type: ClusterIP }
spec:
  gatewayClassName: istio
  listeners: [{ name: http, port: 80, protocol: HTTP }]
---
apiVersion: gateway.networking.k8s.io/v1
kind: HTTPRoute
metadata: { name: ia }
spec:
  parentRefs: [{ name: ia }]
  rules:
    - backendRefs:
        - { group: inference.networking.k8s.io, kind: InferencePool, name: falante }
```

Repare no fim: a rota aponta para um **InferencePool**, e não para um Service.

O escolhedor é um Deployment comum. O que interessa nele são os critérios e os pesos:

```yaml criterios.yaml
apiVersion: v1
kind: ConfigMap
metadata: { name: criterios }
data:
  criterios.yaml: |
    apiVersion: inference.networking.x-k8s.io/v1alpha1
    kind: EndpointPickerConfig
    plugins:
      - type: queue-scorer                  # quem tem menos fila
      - type: kv-cache-utilization-scorer   # quem tem mais memória livre
    schedulingProfiles:
      - name: default
        plugins:
          - { pluginRef: queue-scorer, weight: 2 }
          - { pluginRef: kv-cache-utilization-scorer, weight: 2 }
```

```yaml escolhedor.yaml
apiVersion: apps/v1
kind: Deployment
metadata: { name: escolhedor }
spec:
  selector: { matchLabels: { app: escolhedor } }
  template:
    metadata: { labels: { app: escolhedor } }
    spec:
      containers:
        - name: escolhedor
          image: registry.k8s.io/gateway-api-inference-extension/epp:v1.0.1
          args: [--pool-name, falante, --pool-namespace, default, --config-file, /c/criterios.yaml]
          volumeMounts: [{ name: c, mountPath: /c }]
      volumes: [{ name: c, configMap: { name: criterios } }]
---
apiVersion: v1
kind: Service
metadata: { name: escolhedor }
spec:
  selector: { app: escolhedor }
  ports: [{ port: 9002, appProtocol: http2 }]
---
apiVersion: networking.istio.io/v1
kind: DestinationRule
metadata: { name: escolhedor }
spec:
  host: escolhedor
  trafficPolicy: { tls: { mode: SIMPLE, insecureSkipVerify: true } }   # certificado próprio dele
```

Ele também precisa de permissão para ler pods e InferencePools: um `Role` com `get`, `list` e `watch`, ligado à conta dele.

## Compare

Oito perguntas pelo Service comum e oito pelo grupo:

```bash compara.sh
for alvo in modelo ia-istio; do
  echo "== $alvo"
  for i in 1 2 3 4 5 6 7 8; do
    kubectl exec deploy/site -- curl -s http://$alvo/v1/chat/completions \
      -d '{"model":"falante","max_tokens":1,"messages":[{"role":"user","content":"Oi"}]}' | jq -r .pod
  done | sort | uniq -c
done
```

```bash
bash compara.sh
```

```text saída
== modelo
      4 modelo-a
      4 modelo-b
== ia-istio
      8 modelo-b
```

Pelo Service, as duas cópias receberam pedidos, inclusive a que tinha 20 na fila. Pelo grupo, **todos** foram para a `modelo-b`, a que estava livre.

> [!sim] Foi tudo sorteado? Olhe as métricas
>
> O escolhedor só entende uma métrica que declara o próprio tipo, com a linha `# TYPE vllm:num_requests_waiting gauge` antes dela. Sem essa linha, ele lê zero nas duas cópias, não acusa erro e sorteia. Os servidores de modelo conhecidos já a escrevem. Em um servidor feito em casa, confira com `curl .../metrics`.

## O que mais o escolhedor sabe

| Critério | Prefere |
| --- | --- |
| `queue-scorer` | Quem tem menos pedidos esperando |
| `kv-cache-utilization-scorer` | Quem tem mais memória de conversa livre |
| `prefix-cache-scorer` | Quem já leu o começo deste mesmo texto |

O último é o que mais economiza em conversas longas: a cópia que já processou o começo não refaz o trabalho.

```ramos
Vale a pena?
Uma cópia só do modelo -> Não há o que escolher
Várias cópias e respostas de tamanhos parecidos -> LEAST_REQUEST talvez baste
Várias cópias, conversas longas, placas cheias -> Vale medir
O modelo é de um provedor de fora -> Não se aplica: a fila é dele
```

> [!nao] Se o escolhedor cair
>
> O grupo tem o campo `failureMode`: com `FailClose`, o padrão, os pedidos param; com `FailOpen`, seguem para qualquer cópia. Rode mais de uma réplica dele e decida isso antes do primeiro problema.

> [!atencao] "O senhor, no sete"
>
> O InferencePool põe um fiscal que vê a fila de verdade de cada cópia. O gateway pergunta, ele aponta, e as placas trabalham parelhas.
