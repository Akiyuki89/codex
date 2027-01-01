> [!definicao]
>
> O **Argo Rollouts** faz o canário por você: sobe a versão nova, muda os pesos no VirtualService, espera, consulta as métricas e **segue ou volta** sem ninguém olhar.

> [!analogia] O piloto automático com alarme
>
> O plano de voo está escrito: subir a 3.000 metros, esperar, conferir os instrumentos, subir mais. Se um instrumento sai da faixa, ele **desce sozinho** e avisa. O comandante escreveu o plano com calma, no chão.

```animacao
plano-de-voo-istio
```

## As peças

| Peça | Papel |
| --- | --- |
| **Rollout** | Um Deployment com plano de voo |
| Dois **Services** | Um para a estável, outro para a nova |
| **VirtualService** | Onde os pesos são mudados |
| **AnalysisTemplate** | A pergunta feita às métricas |

## O plano

```yaml frete-rollout.yaml
apiVersion: argoproj.io/v1alpha1
kind: Rollout
metadata: { name: frete }
spec:
  replicas: 2
  selector: { matchLabels: { app: frete } }
  template:
    metadata: { labels: { app: frete } }
    spec:
      containers:
        - { name: frete, image: "hashicorp/http-echo:1.0", args: ["-text=frete v1"] }
  strategy:
    canary:
      stableService: frete-estavel
      canaryService: frete-canario
      trafficRouting:
        istio: { virtualService: { name: frete, routes: [principal] } }
      analysis: # corre junto, do segundo passo em diante
        startingStep: 1
        templates: [{ templateName: sem-erros }]
      steps:
        - setWeight: 20
        - pause: { duration: 45s }
        - setWeight: 50
        - pause: { duration: 45s }
---
apiVersion: argoproj.io/v1alpha1
kind: AnalysisTemplate
metadata: { name: sem-erros }
spec:
  metrics:
    - name: taxa-de-sucesso
      interval: 10s
      initialDelay: 25s
      failureLimit: 1 # tolera uma reprovação
      successCondition: len(result) == 0 || isNaN(result[0]) || result[0] >= 0.95
      provider:
        prometheus:
          address: http://prometheus.istio-system:9090
          query: |
            (sum(rate(istio_requests_total{destination_service_name="frete-canario",response_code!~"5.."}[30s])) or vector(0))
            / sum(rate(istio_requests_total{destination_service_name="frete-canario"}[30s]))
```

```yaml frete-caminho.yaml
apiVersion: v1
kind: Service
metadata: { name: frete-estavel }
spec: { selector: { app: frete }, ports: [{ name: http, port: 80, targetPort: 5678 }] }
---
apiVersion: v1
kind: Service
metadata: { name: frete-canario }
spec: { selector: { app: frete }, ports: [{ name: http, port: 80, targetPort: 5678 }] }
---
apiVersion: networking.istio.io/v1
kind: VirtualService
metadata: { name: frete }
spec:
  hosts: [frete-estavel]
  http:
    - name: principal
      route:
        - { destination: { host: frete-estavel }, weight: 100 }
        - { destination: { host: frete-canario }, weight: 0 }
```

O Rollouts põe em cada Service uma etiqueta própria, para que um aponte só para a versão estável e o outro só para a nova.

## Uma versão com defeito

Vamos lançar uma v2 que responde 500 e só assistir:

```bash
kubectl patch rollout frete --type=json -p '[{"op":"replace",
  "path":"/spec/template/spec/containers/0/args","value":["-text=frete v2","-status-code=500"]}]'

for i in $(seq 12); do
  sleep 8
  kubectl get rollout,virtualservice frete -o json | jq -r '[.items[0].status.phase,
    "nova: \(.items[1].spec.http[0].route[1].weight)%"] | @tsv'
done | uniq -c
```

```text saída
rollout.argoproj.io/frete patched
      4 Paused	nova: 20%
      9 Degraded	nova: 0%
```

A nova recebeu 20%, a análise reprovou e o peso voltou a **zero** sozinho. O motivo ficou escrito:

```bash
kubectl get rollout frete -o jsonpath='{.status.message}'
kubectl get analysisrun -o json | jq -r '.items[-1].status.metricResults[0].measurements[] | [.phase, .value] | @tsv'
```

```text saída
RolloutAborted: Rollout aborted update to revision 2: Background analysis phase error/failed: Metric 
"taxa-de-sucesso" assessed Failed due to failed (2) > failureLimit (1)
Failed	[0]
Failed	[0]
```

```ramos
O que faço depois de uma volta automática?
Corrigir e lançar outra versão -> Um novo ciclo começa do zero
Voltar o arquivo no Git -> O Rollout fica saudável de novo
Era alarme falso -> Reveja a consulta antes de tentar outra vez
```

> [!sim] O `or vector(0)` não é enfeite
>
> Se **todas** as respostas são erro, não existe nenhuma linha "sem erro" para somar, e a conta inteira dá vazio. No nosso primeiro ensaio faltava esse pedaço: a versão que só respondia 500 foi **aprovada** e chegou a 100%.

> [!nao] A análise aprova porque não há tráfego
>
> Sem pedidos, a conta dá "nada dividido por nada". Aqui, isso foi tratado como aprovado para não reprovar no começo. Em serviços de madrugada, decida o contrário: sem dados, **não** avance.

> [!atencao] Plano escrito no chão
>
> Rollout com passos, uma consulta que reprova e pesos no VirtualService. A volta acontece sozinha, e o motivo fica registrado.
