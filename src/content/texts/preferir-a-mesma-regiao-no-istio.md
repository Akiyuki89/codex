> [!definicao]
>
> Falar com uma cópia na **mesma zona** é mais rápido e, na nuvem, mais barato. O Istio faz isso sozinho: prefere quem está perto e só vai mais longe quando os de perto **falham**.

> [!analogia] A farmácia de sempre
>
> Você vai à da esquina. Se está fechada, à do bairro. Só se todas do bairro fecharem é que atravessa a cidade. Mas alguém precisa notar que a da esquina **fechou**: se você bate na porta trancada por dez minutos toda vez, a preferência não ajudou.

```animacao
farmacia-de-sempre-istio
```

## De onde vem o endereço

Das etiquetas das máquinas do cluster, que a nuvem já preenche: `topology.kubernetes.io/region` e `topology.kubernetes.io/zone`. Os proxies enxergam cada cópia como `região/zona`.

## Ligar

Falta dizer como perceber que alguém fechou. Sem `outlierDetection`, a troca não acontece:

```yaml frete-perto.yaml
apiVersion: networking.istio.io/v1
kind: DestinationRule
metadata: { name: frete }
spec:
  host: frete
  trafficPolicy:
    loadBalancer:
      localityLbSetting: { enabled: true }
    outlierDetection: # quem erra 3 vezes seguidas descansa 1 minuto
      consecutive5xxErrors: 3
      interval: 2s
      baseEjectionTime: 1m
      maxEjectionPercent: 100
```

No laboratório há uma máquina só. A etiqueta `topology.istio.io/locality` no pod faz de conta que ele está em outro lugar:

```bash
kubectl apply -f frete-perto.yaml
dez() { kubectl exec deploy/site -- sh -c 'for i in $(seq 10); do curl -s frete; done' | sort | uniq -c; }
dez
```

```text saída
     10 frete na zona a
```

O site está na zona `a` e só fala com a zona `a`, embora existam duas cópias saudáveis.

## A da esquina fechou

Agora a cópia da zona `a` começa a responder 503:

```bash
kubectl exec deploy/site -- sh -c '
  for i in $(seq 20); do curl -s -w " %{http_code}\n" frete; sleep 0.5; done' | uniq -c
```

```text saída
      2  200
      3 falha 503
     15  200
```

Alguns erros até o proxy notar, e daí em diante só a zona `b`. Um minuto depois, ele tenta a `a` de novo.

## Escolher a ordem

```yaml trecho
localityLbSetting:
  failover:
    - { from: saopaulo, to: virginia } # se a região inteira cair
```

Ou uma divisão fixa, com `distribute`: 80% aqui, 20% ali. Os dois não se usam juntos.

```ramos
O que eu quero?
Só ficar perto, e trocar se cair -> O padrão, com outlierDetection
Escolher para que região vai quem perdeu a sua -> failover
Manter a outra região aquecida -> distribute
```

> [!sim] E no modo ambient?
>
> O `localityLbSetting` é lido pelo waypoint. Sem ele, o próprio Service do Kubernetes tem `trafficDistribution: PreferSameZone`, que o ztunnel respeita, e que não custa nada.

> [!nao] Poucas cópias na zona de quem mais chama
>
> Todo o tráfego da zona `a` cai em **uma** cópia, enquanto as da `b` descansam. Espalhe as cópias por zona (`topologySpreadConstraints`) antes de ligar a preferência.

> [!atencao] Da esquina para a cidade
>
> O Istio já prefere quem está perto. `outlierDetection` é o que faz a troca acontecer, e as cópias precisam existir em todas as zonas.
