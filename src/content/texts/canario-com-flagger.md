> [!definicao]
>
> O **Flagger** faz canário automático sem trocar o seu Deployment. Você escreve um objeto **Canary** ao lado, e ele cria o resto: a cópia estável, os Services, o VirtualService e os pesos.

> [!analogia] O provador da cozinha
>
> Você cozinha como sempre. Ao lado, contrataram um **provador**: a cada panela nova, ele separa a antiga, serve um pouco da nova, olha as reações e decide. Você não mudou a receita nem o fogão.

```animacao
provador-da-cozinha-istio
```

## O arquivo

```yaml frete-canary.yaml
apiVersion: flagger.app/v1beta1
kind: Canary
metadata: { name: frete }
spec:
  targetRef: { apiVersion: apps/v1, kind: Deployment, name: frete }
  service: { port: 80, targetPort: 5678 }
  analysis:
    interval: 15s # confere a cada 15 segundos
    threshold: 2 # desiste na 2ª reprovação
    stepWeight: 25 # sobe de 25 em 25
    maxWeight: 50 # e, aprovado em 50, promove
    metrics:
      - { name: request-success-rate, thresholdRange: { min: 99 }, interval: 30s }
      - { name: request-duration, thresholdRange: { max: 500 }, interval: 30s }
```

As duas métricas são nomes prontos: porcentagem de respostas sem erro 5xx, e o p99 do tempo, em milissegundos.

## O que ele cria

```bash
kubectl apply -f frete-canary.yaml
kubectl wait canary/frete --for=condition=promoted --timeout=120s
kubectl get deployment,service,virtualservice -o name | grep frete
```

```text saída
canary.flagger.app/frete created
canary.flagger.app/frete condition met
deployment.apps/frete
deployment.apps/frete-primary
deployment.apps/frete-v1
deployment.apps/frete-v2
service/frete
service/frete-canary
service/frete-primary
virtualservice.networking.istio.io/frete
```

O `frete-primary` é a cópia **estável**, que atende o público. O seu `frete` vira o lugar onde a versão nova é testada, e fica com zero cópias quando não há teste.

## Uma versão boa

```bash
kubectl patch deployment frete --type=json \
  -p '[{"op":"replace","path":"/spec/template/spec/containers/0/command/1","value":"-text=frete v2"}]'

for i in $(seq 20); do
  sleep 8; kubectl get canary frete --no-headers | awk '{print $2, $3"%"}'
done | uniq
kubectl exec deploy/site -- curl -s frete
```

```text saída
deployment.apps/frete patched
Initialized 0%
Progressing 0%
Progressing 25%
Progressing 50%
Promoting 50%
Finalising 0%
Succeeded 0%
frete v2
```

Subiu, foi aprovada, e o Flagger **copiou** a versão nova para o `frete-primary`. O histórico fica nos eventos:

```bash
kubectl get events --field-selector involvedObject.kind=Canary -o custom-columns=:.message | tail -6
```

```text saída
Advance frete.default canary weight 25
Halt advancement no values found for istio metric request-success-rate probably frete.default is not receiving
Advance frete.default canary weight 50
Copying frete.default template spec to frete-primary.default
Routing all traffic to primary
Promotion completed! Scaling down frete.default
```

## Flagger ou Argo Rollouts?

| | Flagger | Argo Rollouts |
| --- | --- | --- |
| Seu Deployment | Continua igual | Vira um Rollout |
| Regras do Istio | Ele cria | Você cria, ele muda os pesos |
| Métricas | Duas prontas, e as suas | As suas consultas |
| Passos | Regulares, ou uma lista | Um a um, com pausas e aprovação |
| Painel | Pelo Grafana | Próprio, e no Argo CD |
| Combina com | Flux | Argo CD |

```ramos
Qual combina comigo?
Quero mudar o mínimo -> Flagger
Quero aprovação de alguém no meio -> Argo Rollouts
Já uso Flux -> Flagger
Já uso Argo CD -> Argo Rollouts
```

> [!nao] Sem visitas, o canário não anda
>
> O Flagger precisa de tráfego para medir. Em um serviço parado, ele espera e desiste. Para ambientes de teste, há um gerador de carga feito para ele, o *load tester*, chamado pelo próprio Canary.

> [!atencao] O provador ao lado
>
> Deployment intacto, um objeto Canary com passo, teto e limites, e o resto criado sozinho. Precisa de tráfego de verdade para decidir.
