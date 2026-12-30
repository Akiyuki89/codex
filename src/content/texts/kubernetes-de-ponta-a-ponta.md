> [!definicao]
>
> Observar um **Kubernetes** é juntar quatro visões: o que o **cliente** sente, como estão os **pods** (os programas em execução), como estão as **máquinas** e o que o **cluster** está tentando fazer. Cada uma vem de um coletor diferente.

> [!analogia] A portaria, o andar e o quarto
>
> No hotel, o hóspede reclama do banho frio. A **recepção** vê quantos reclamaram. O **andar** mostra que são só os quartos do terceiro. A **casa de máquinas** mostra a caldeira do terceiro desligada. Quem começa pela casa de máquinas perde a manhã olhando o que está bom.

```animacao
portaria-andar-quarto
```

## Quem conta o quê

| Camada | Pergunta | De onde vem |
| --- | --- | --- |
| Aplicação | os pedidos dão certo? | o `/metrics` do programa |
| Pod | quanto usa? foi morto? | cAdvisor, dentro do kubelet |
| Objetos | quantas cópias queria, quantas tem? | **kube-state-metrics** |
| Máquina | tem disco, memória, CPU? | node_exporter |
| Texto | o que aconteceu? | logs e **eventos**, pelo [Alloy](/conceitos/grafana-alloy) |

## Instalar

Em um cluster de verdade, não monte peça por peça. Há dois pacotes *Helm*:

- **kube-prometheus-stack**: Prometheus Operator, Alertmanager, Grafana, coletores, alertas e dashboards prontos.
- **k8s-monitoring**, da Grafana: Alloy já configurado para métricas, logs, eventos e traces, enviando a onde você quiser.

O `kube_deployment_…` das consultas vem do kube-state-metrics. O laboratório abaixo é um cluster pequeno com o Operator, o kube-state-metrics e um Alloy lendo os logs dos pods.

## O defeito

O Beto publicou uma versão nova da API com a porta escrita por extenso:

```yaml
env:
  - name: PORTA
    value: "oito mil"
```

## 1. O alerta

O que dispara não é “um pod reiniciou”. É a diferença entre o **pedido** e o **real**, por muito tempo:

```promql
kube_deployment_spec_replicas{deployment="api"}
kube_deployment_status_replicas_available{deployment="api"}
kube_deployment_status_replicas_updated{deployment="api"}
```

```text saída
pedidas:        4
disponíveis:    1
na versão nova: 4
```

Quatro pedidas, quatro na versão nova e só uma “disponível”. Nem essa funciona: ela **acabou de reiniciar** e conta como pronta por um segundo, antes de morrer de novo.

## 2. O cliente sente?

Sente, e muito: a API inteira saiu do ar. Este vai para o telefone.

A troca deveria ter parado na primeira cópia quebrada. Não parou porque faltava dizer ao Kubernetes **como saber** que uma cópia está pronta. No fim do artigo, o mesmo defeito com essa linha a mais.

## 3. Qual o estado dos pods?

```promql
count by (reason) (
  max_over_time(kube_pod_container_status_waiting_reason{namespace="default", container="api"}[5m])
)
```

```text saída
{reason="CrashLoopBackOff"} => 4
```

**CrashLoopBackOff**: o programa inicia, morre, e o Kubernetes espera cada vez mais antes de tentar de novo. No terminal, o estado **pisca**: ora *Error*, ora *CrashLoopBackOff*. Por isso a consulta olha cinco minutos, e não o instante:

```text saída
NAME                     READY  STATUS             RESTARTS
api-7787859865-2vr8j     0/1    CrashLoopBackOff   4
api-7787859865-hg2x2     0/1    Error              5
api-7787859865-qf6bc     0/1    Error              5
api-7787859865-tqh4g     0/1    Error              5
```

## 4. Por que morre?

Aqui entram os logs. O pod morre e renasce, e o log de dentro dele some. No Loki, está guardado:

```logql
{app="pizzaria", pod=~"api-.*"} |= "Error"
```

```text saída
ValueError: invalid literal for int() with base 10: 'oito mil'
```

Pronto. A porta deveria ser um número, e veio “oito mil”.

Há também os **eventos** do cluster, que o Kubernetes apaga depois de uma hora. Vale guardá-los no Loki:

```text saída
type=Warning
reason=BackOff
msg="Back-off restarting failed container api in pod api-7787859865-hg2x2_default(0624729e-6fde-4a09-8004-420b68f0a131)"
count=6
```

## 5. Voltar atrás

```bash
kubectl rollout undo deployment/api
```

```text saída
deployment "api" successfully rolled out
```

Do alerta à causa, poucas consultas. O que as ligou foram os **mesmos labels**, `namespace`, `app` e `pod`, em métricas e logs.

## 6. Para não repetir

O alerta foi rápido, e ainda assim a loja parou. A correção de verdade é uma **readinessProbe**, a pergunta “você está pronto?”:

```yaml
readinessProbe:
  httpGet:
    path: /saude
    port: 8000
  periodSeconds: 2
```

Com ela, publiquei **a mesma versão quebrada**:

```text saída
pedidas:        4
disponíveis:    3
na versão nova: 2
```

Agora a troca **para no meio**. Três cópias antigas seguem atendendo, e o cliente nem percebe. O mesmo alerta continua valendo, só que virou assunto para o horário comercial.

## Alertas que valem

- [ ] **Deployment** com menos cópias prontas do que o pedido, por 15 minutos
- [ ] Deployment com **zero** cópias prontas: na hora
- [ ] `CrashLoopBackOff` por 15 minutos
- [ ] Pod **Pending** por 15 minutos: falta máquina ou recurso
- [ ] Contêiner morto por **falta de memória** (*OOMKilled*)
- [ ] **Nó** que não responde
- [ ] Disco persistente acima de 85%
- [ ] E, antes de todos, os da **aplicação**: erros e demora

Não crie alerta para cada reinício isolado. Reiniciar é o jeito normal de o Kubernetes se curar.

## O custo escondido

Cada pod novo tem um nome novo, e cada nome novo cria **séries novas**. Vinte publicações por dia, com cem pods, são duas mil identidades por dia. Descarte na coleta o que ninguém usa. O artigo sobre [cardinalidade](/conceitos/nomes-e-cardinalidade) explica a conta.

> [!nao] Monitorar o cluster de dentro dele
>
> Se o cluster cair, o aviso cai junto. Tenha **algo de fora**: um alerta “homem-morto”, que avisa quando os avisos param de chegar.

> [!atencao] Um dashboard por pergunta
>
> “Este serviço está bem?” e “este cluster tem espaço?” são de pessoas diferentes. Os pacotes prontos trazem trinta. Escolha quatro.
