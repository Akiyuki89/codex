> [!definicao]
>
> **Outlier detection** é a retirada automática de cópias que se comportam diferente das outras. Falhou várias vezes seguidas, sai da lista por um tempo. O Kubernetes não precisa saber de nada.

> [!analogia] O jogador machucado
>
> O time joga com cinco. Um deles torce o pé e erra **três passes seguidos**. O técnico o chama para o **banco**, por cinco minutos. Os outros quatro seguram o jogo. Depois ele volta e tenta. Errou de novo? Banco, e agora por mais tempo.

```animacao
jogador-machucado-istio
```

## Uma cópia estragada

O `frete` tem duas cópias. Estraguei a v2 de propósito: ela responde **500** a tudo.

```bash
kubectl exec deploy/site -- sh -c \
  'for i in $(seq 40); do curl -s -w " %{http_code}\n" frete; done | grep . | sort | uniq -c'
```

```text saída
     16 frete v1 200 
     24 frete v2 quebrado 500 
```

Metade das pessoas vê erro. E o Kubernetes acha que está tudo bem:

```bash
kubectl get pods -l app=frete
```

```text saída
NAME                        READY   STATUS    RESTARTS   AGE
frete-v1-58f9b5b999-hvjf6   2/2     Running   0          38s
frete-v2-67f65789c-6lk2k    2/2     Running   0          8s
```

`Running` e pronto. O pod está vivo; ele só não presta.

## A regra

```yaml banco.yaml
apiVersion: networking.istio.io/v1
kind: DestinationRule
metadata:
  name: frete
spec:
  host: frete
  trafficPolicy:
    outlierDetection:
      consecutive5xxErrors: 3     # três erros seguidos
      interval: 5s                # de quanto em quanto tempo olha
      baseEjectionTime: 30s       # tempo no banco, na primeira vez
      maxEjectionPercent: 50      # nunca tirar mais da metade
```

```bash
kubectl apply -f banco.yaml
```

As mesmas 40 chamadas:

```text saída
     37 frete v1 200 
      3 frete v2 quebrado 500 
```

Três pessoas ainda viram o erro. Depois disso, só a v1 atende.

## Quem está no banco?

```bash
istioctl proxy-config endpoints deploy/site \
  --cluster "outbound|80||frete.default.svc.cluster.local"
```

```text saída
ENDPOINT           STATUS   OUTLIER-CHECK
10.244.0.172:5678  HEALTHY  OK
10.244.0.175:5678  HEALTHY  FAILED
```

Na coluna **OUTLIER CHECK**, `FAILED` é quem está fora. O **STATUS** continua `HEALTHY`, porque para o Kubernetes ele está.

## Quanto tempo no banco

O castigo é o `baseEjectionTime` vezes o número de saídas seguidas:

| Saída | Tempo fora, com base de 30 s |
| --- | --- |
| Primeira | 30 segundos |
| Segunda | 60 segundos |
| Terceira | 90 segundos |

Se a cópia volta e se comporta, a conta diminui.

## As proteções

```ramos
E se todas falharem?
maxEjectionPercent -> limita quantas saem; o padrão é 10%
Só uma cópia no serviço -> ela não resolve; repetir e prazo ajudam mais
minHealthPercent -> com poucas saudáveis, a retirada para, e todas voltam a receber
```

O padrão de **10%** surpreende. Com duas cópias, 10% é menos de uma. O Envoy, mesmo assim, deixa sair **uma**. Escreva o número que você quer.

## O que conta como erro

| Campo | Conta |
| --- | --- |
| `consecutive5xxErrors` | Qualquer 5xx e falha de conexão. Padrão: 5 |
| `consecutiveGatewayErrors` | Só 502, 503 e 504 |
| `consecutiveLocalOriginFailures` | Só falhas de rede, com a separação ligada |

Um 404 não conta: a cópia está ótima, o pedido é que veio errado.

> [!nao] Trocar a sonda do Kubernetes por isto
>
> A [sonda de prontidão](/conceitos/probes) é o exame marcado; a outlier detection é o técnico olhando o jogo. A sonda tira a cópia para **todo mundo**. Aqui, cada proxy aprende sozinho, com os próprios erros. Use as duas.

> [!atencao] Banco, e não demissão
>
> A cópia sai do rodízio, e não é apagada. O pod continua lá, doente, até alguém olhar o log dele. Crie um [alerta](/conceitos/alertas-para-o-istio) para saber quando isso acontece.
