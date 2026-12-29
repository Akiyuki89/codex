> [!definicao]
>
> O **kube-state-metrics** é um exporter que pergunta ao Kubernetes sobre os **objetos**: quantas cópias foram pedidas, quantas estão prontas, quem está reiniciando, quem não consegue subir. Ele não mede consumo. Mede **situação**.

> [!analogia] A chamada do acampamento
>
> O monitor não quer saber quanto cada criança comeu. Ele tem uma **lista de quem deveria estar** em cada barraca e passa conferindo: faltam duas na barraca 3, uma na enfermaria, uma que ainda não chegou. O kube-state-metrics é essa prancheta.

```animacao
chamada-do-acampamento
```

## Quem conta o quê

| Pergunta | Quem responde |
| --- | --- |
| Quanta memória o *pod* usa? | cAdvisor |
| A máquina está com disco cheio? | Node Exporter |
| Pedi 4 cópias. Quantas estão prontas? | kube-state-metrics |
| Por que este *pod* não sobe? | kube-state-metrics |
| O trabalho agendado terminou bem? | kube-state-metrics |

## Um cluster com problemas

Pedimos três coisas ao cluster de teste: uma API saudável, um serviço de `pagamentos` que morre ao ligar e um `relatorio` que exige 40 processadores, mais do que a máquina tem.

```bash
kubectl get deploy,pods
```

```text saída
NAME                  READY   UP-TO-DATE   AVAILABLE   AGE
api                   4/4     4            4           6m56s
pagamentos            0/2     2            0           4m30s
relatorio             0/1     1            0           4m30s

NAME                                   READY   STATUS             RESTARTS        AGE
api-cc885bb5d-8lttg                    1/1     Running            0               5m49s
api-cc885bb5d-h7sgc                    1/1     Running            0               6m56s
api-cc885bb5d-lfm9l                    1/1     Running            0               5m49s
api-cc885bb5d-p9wjn                    1/1     Running            0               6m56s
pagamentos-9f447c664-tbzxp             0/1     Error              5 (2m40s ago)   4m30s
pagamentos-9f447c664-wjfq6             0/1     CrashLoopBackOff   5 (81s ago)     4m30s
prometheus-casa-0                      2/2     Running            0               6m56s
relatorio-67f5d48cbf-5gt6r             0/1     Pending            0               4m30s
```

Vamos ver se as métricas contam a mesma história.

## 1. Falta alguém?

O que foi pedido, menos o que está pronto:

```promql
kube_deployment_spec_replicas
  - on (namespace, deployment)
kube_deployment_status_replicas_available
```

```text resposta
{deployment="api", namespace="default"} => 0
{deployment="relatorio", namespace="default"} => 1
{deployment="prometheus-operator", namespace="default"} => 0
{deployment="pagamentos", namespace="default"} => 2
```

Zero é saudável. Um alerta com `> 0` durante 15 minutos cobre **qualquer** motivo: imagem errada, falta de máquina, programa quebrado.

## 2. Quem está reiniciando?

```promql
sum by (pod) (
  increase(kube_pod_container_status_restarts_total{namespace="default"}[2m])
) > 0
```

```text resposta
{pod="pagamentos-9f447c664-wjfq6"} => 1.0590224297532749
{pod="pagamentos-9f447c664-tbzxp"} => 1.0590224297532749
```

O valor puro do contador assusta sem necessidade: 5 reinícios espalhados em um ano não são nada. O `increase` mostra os **recentes**.

## 3. Qual é o motivo?

```promql
sum by (pod, reason) (kube_pod_container_status_waiting_reason) > 0
```

```text resposta
{pod="pagamentos-9f447c664-tbzxp", reason="CrashLoopBackOff"} => 1
{pod="pagamentos-9f447c664-wjfq6", reason="CrashLoopBackOff"} => 1
```

`CrashLoopBackOff` quer dizer: “ligou, morreu, liguei de novo, morreu de novo. Agora vou esperar um pouco mais antes de tentar”. A métrica diz **que** ele cai. O **porquê** está no registro do programa:

```bash
kubectl logs deploy/pagamentos --previous
```

Outros valores comuns: `ImagePullBackOff`, quando a imagem não foi encontrada, e `CreateContainerConfigError`, quando falta um segredo ou uma configuração.

## 4. Quem não consegue lugar?

```promql
sum by (namespace, pod) (kube_pod_status_phase{phase="Pending"}) > 0
```

```text resposta
{namespace="default", pod="relatorio-67f5d48cbf-5gt6r"} => 1
```

É o `relatorio`, que pediu demais. *Pending* por alguns segundos é normal. Por minutos, não há máquina que sirva.

E quanto do cluster já foi prometido? Somando os pedidos de processador e dividindo pelo que existe:

```promql
sum(kube_pod_container_resource_requests{resource="cpu"})
  /
sum(kube_node_status_allocatable{resource="cpu"})
```

```text resposta
{} => 2.5725
```

Acima de 1: prometeram mais do que há. A culpa é daquele pedido absurdo.

## Métricas que valem sempre 1

Muitas métricas daqui não medem nada:

```text
kube_pod_status_phase{pod="api-1", phase="Running"} 1
kube_pod_status_phase{pod="api-1", phase="Pending"} 0
```

Existe uma linha para cada situação possível, e só uma delas vale 1. Por isso as consultas têm `== 1` ou `> 0`: sem isso, você listaria também tudo o que **não** está acontecendo.

Outras servem para **emprestar rótulos**. A `kube_pod_info` traz a máquina em que cada *pod* está, e dá para juntá-la ao consumo do cAdvisor.

## Trabalhos agendados

```promql
time() - kube_cronjob_status_last_successful_time > 26 * 3600
```

Um trabalho diário que não termina bem há 26 horas falhou, ou nem começou. Esta consulta pega os dois casos.

## Instalar

Um por cluster, com permissão de leitura. O kube-prometheus-stack já traz. No nosso cluster pequeno, ele criou mais de mil séries. Em um grande, use a opção `--resources` para listar só os objetos que interessam.

> [!nao] Esperar que ele meça consumo
>
> `kube_pod_container_resource_requests` é o que foi **pedido**, e não o usado. Comparar os dois, aliás, é o melhor jeito de achar desperdício.

> [!atencao] Rótulos dos seus objetos não vêm de graça
>
> Por padrão, `app` ou `equipe`, que você colocou no *pod*, não aparecem nas métricas. É preciso liberar um por um, com `--metric-labels-allowlist`.
