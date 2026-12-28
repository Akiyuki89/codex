> [!definicao]
>
> A **análise** é uma **medição automática** durante a publicação. Um **AnalysisTemplate** descreve a conta, e cada execução dela, um **AnalysisRun**, termina em sucesso ou falha.

> [!analogia] O inspetor da fábrica de biscoitos
>
> Na esteira passa um biscoito por segundo. O inspetor não prova todos: a cada dez minutos ele pega **alguns da fornada nova**, pesa e anota. Dentro da faixa? A esteira segue. Dois fora da faixa? Ele aperta o botão vermelho, e a esteira volta para a massa de ontem. Ninguém precisou chamar o gerente.

```animacao
inspetor-de-biscoitos-argocd
```

## O que medir

Escolha um número que caia quando o **cliente** sofre:

| Medida | Boa para |
| --- | --- |
| Porcentagem de respostas sem erro | quase todo serviço |
| Tempo de resposta dos 5% mais lentos | páginas e APIs |
| Pedidos concluídos por minuto | o que importa para o negócio |
| Uso de CPU | quase nunca: ele sobe por mil motivos |

## A conta

```yaml analise.yaml
apiVersion: argoproj.io/v1alpha1
kind: AnalysisTemplate
metadata:
  name: taxa-de-acerto
spec:
  args:
    - name: versao
  metrics:
    - name: taxa-de-acerto
      initialDelay: 30s
      interval: 10s
      count: 3
      failureLimit: 1
      successCondition: result[0] >= 0.95
      provider:
        prometheus:
          address: http://prometheus.canario.svc:9090
          query: |
            sum(rate(http_request_duration_seconds_count{versao="{{args.versao}}",path!~"healthz|readyz|metrics",status!~"5.."}[30s]))
            /
            sum(rate(http_request_duration_seconds_count{versao="{{args.versao}}",path!~"healthz|readyz|metrics"}[30s]))
```

| Campo | Diz |
| --- | --- |
| `initialDelay` | espere juntar dados antes de medir |
| `interval` e `count` | três medidas, a cada 10 segundos |
| `successCondition` | cada medida precisa dar 95% ou mais |
| `failureLimit: 1` | tolera uma medida ruim; a segunda reprova |

A consulta divide as respostas boas pelo total, **só da versão pedida**. O `path!~` tira da conta as checagens que o próprio Kubernetes faz. Sem ele, uma versão que nenhum cliente visitou seria aprovada com 100%.

A etiqueta `versao` não existe sozinha. Ela é criada na coleta do Prometheus, a partir do rótulo `rollouts-pod-template-hash`, que o Argo Rollouts põe em cada pod:

```yaml prometheus.yaml
relabel_configs:
  - source_labels: [__meta_kubernetes_pod_label_rollouts_pod_template_hash]
    target_label: versao
```

## Ligar a conta às etapas

```yaml rollout.yaml
      steps:
        - setWeight: 25
        - analysis:
            templates:
              - templateName: taxa-de-acerto
            args:
              - name: versao
                valueFrom:
                  podTemplateHashValue: Latest
        - setWeight: 50
        - pause:
            duration: 20s
```

A etapa `analysis` ocupou o lugar da pausa manual. `podTemplateHashValue: Latest` entrega à conta o código da versão **nova**.

## Uma versão com defeito

Para ver a conta trabalhar, é preciso uma versão ruim. O programa do exemplo tem uma opção que faz parte das respostas falhar de propósito:

```yaml rollout.yaml
          image: ghcr.io/stefanprodan/podinfo:7.1.0
          command: ["./podinfo", "--port=9898", "--random-error=true"]
```

Envie ao Git, mantenha alguém acessando o site e acompanhe:

```bash
kubectl argo rollouts get rollout vitrine -n canario --watch
kubectl get analysisrun -n canario
```

**O que acontece**

```fluxo
Uma cópia nova entra, com perto de 25% dos acessos
Passam 30 segundos para juntar dados
A primeira medida fica abaixo de 95%: ele tolera
A segunda também fica: a análise reprova
O Rollout aborta, e as quatro cópias voltam a ser da versão estável
```

O `AnalysisRun` termina como `Failed` e guarda cada medida, com o valor lido. O Rollout fica `Degraded` até você reverter o commit. Um Deployment comum teria levado esse defeito a todos.

## O que mais dá para medir

Além do Prometheus, há integrações com Datadog, CloudWatch, New Relic e outros. Duas são úteis para começar:

- `web`: chama um endereço e lê o JSON da resposta.
- `job`: roda uma tarefa do Kubernetes. Terminou com zero? Passou. Serve para um teste de ponta a ponta.

A conta também pode rodar **no fundo**, durante todas as etapas, em `strategy.canary.analysis`. No [blue/green](/conceitos/blue-green-com-argo-rollouts), ela entra antes ou depois da virada: `prePromotionAnalysis` e `postPromotionAnalysis`.

> [!sim] Ensaie antes de dar poder a ela
>
> O campo `dryRun` mede e registra sem reprovar ninguém. Deixe assim por umas semanas, ajuste o limite e só então confie.

> [!nao] Um limite que a versão atual não cumpre
>
> Se hoje você acerta 94%, exigir 95% reprova toda publicação. Meça o normal primeiro.

> [!atencao] Sem acessos, a conta não tem resposta
>
> Sem visita de cliente, a consulta volta **vazia**, e cada medida sai como erro. Depois de cinco erros seguidos, o Rollout aborta: num horário vazio, uma versão perfeita é barrada. Garanta tráfego de teste durante a publicação, ou publique quando há gente.
