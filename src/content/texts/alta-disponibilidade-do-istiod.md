> [!definicao]
>
> O istiod **não fica no caminho** dos pedidos: ele prepara, e os proxies executam. Por isso, uma queda curta não derruba o site. Mas ela congela o mesh: nenhuma regra muda, nenhum pod novo entra. **Alta disponibilidade** é ter mais de uma cópia, para ninguém notar quando uma some.

> [!analogia] O maestro que foi ao banheiro
>
> A orquestra **continua tocando** a música que já começou: cada músico tem a partitura na frente. O que não dá é **mudar de música**, nem receber um músico novo. Por isso, turnês sérias levam um segundo maestro.

```animacao
segundo-maestro-istio
```

## Desligar o istiod de propósito

```bash
kubectl scale deployment istiod -n istio-system --replicas=0
```

O tráfego que já existia:

```bash
for i in $(seq 200); do
  kubectl exec deploy/site -- curl -s -o /dev/null -w '%{http_code}\n' frete
done | sort | uniq -c
```

```text 200 chamadas sem istiod
    200 200
```

Nem uma falha. Agora, uma regra nova:

```yaml regra.yaml
apiVersion: networking.istio.io/v1
kind: DestinationRule
metadata: { name: frete }
spec:
  host: frete
  trafficPolicy: { connectionPool: { tcp: { maxConnections: 100 } } }
```

```bash
kubectl apply -f regra.yaml
```

```text recusada
Error from server (InternalError): error when creating "regra.yaml": Internal error occurred: failed calling webhook "validation.istio.io": failed to call webhook: Post "https://istiod.istio-system.svc:443/validate?timeout=10s": dial tcp 10.96.232.73:443: connect: connection refused
```

E um pod novo:

```bash
kubectl run novato --image=curlimages/curl:8.16.0 -- sleep infinity
```

```text também recusado
Error from server (InternalError): Internal error occurred: failed calling webhook 
"namespace.sidecar-injector.istio.io": failed to call webhook: Post 
"https://istiod.istio-system.svc:443/inject?timeout=10s": dial tcp 10.96.232.73:443: connect: connection 
refused
```

As duas recusas vêm do **Kubernetes**, que pergunta ao istiod antes de aceitar. Repare no perigo da segunda: se uma **máquina** cair agora, os pods dela não conseguem renascer em outra.

```ramos
O que para sem istiod?
Pedidos entre serviços que já estão no ar -> continuam
Regra nova, ou mudança de regra -> recusada
Pod novo num namespace do mesh -> não nasce
Pod trocado de endereço -> os proxies não ficam sabendo
Certificados -> duram até 24 horas, e são renovados perto da metade
```

## Duas cópias

O instalador já cria um ajuste automático de cópias (HPA), com **mínimo de uma**. Suba o mínimo:

```bash
istioctl install --set profile=ambient --set values.pilot.autoscaleMin=2 -y
kubectl get hpa,pdb,pods -n istio-system
```

```text o que ficou
NAME                                         REFERENCE           TARGETS              MINPODS   MAXPODS   REPLICAS   AGE
horizontalpodautoscaler.autoscaling/istiod   Deployment/istiod   cpu: <unknown>/80%   2         5         2          7h14m

NAME                                MIN AVAILABLE   MAX UNAVAILABLE   ALLOWED DISRUPTIONS   AGE
poddisruptionbudget.policy/istiod   1               N/A               1                     7s

NAME                     READY   STATUS    RESTARTS   AGE
istiod-8bfdb8bb5-f86nx   1/1     Running   0          13s
istiod-8bfdb8bb5-ptwnj   1/1     Running   0          7s
```

O PodDisruptionBudget (`pdb`) veio junto. Ele diz ao Kubernetes: "em manutenção, deixe sempre **uma** de pé". Com o mínimo em uma cópia, o instalador nem cria o `pdb`.

## Derrubar uma

```bash
kubectl delete pod -n istio-system $(kubectl get pod -n istio-system -l app=istiod -o name | head -1 | cut -d/ -f2) --now
kubectl apply -f regra.yaml
```

```text agora a regra entra
pod "istiod-8bfdb8bb5-f86nx" deleted from istio-system namespace
destinationrule.networking.istio.io/frete created
```

Os proxies ligados à cópia que caiu se ligam sozinhos à outra.

## Em máquinas diferentes

Duas cópias na **mesma** máquina caem juntas. Peça para espalhar:

```yaml trecho
spec:
  values:
    pilot:
      autoscaleMin: 2
      topologySpreadConstraints:
        - maxSkew: 1
          topologyKey: kubernetes.io/hostname
          whenUnsatisfiable: ScheduleAnyway
          labelSelector: { matchLabels: { app: istiod } }
```

O laboratório tem uma máquina só, então esse trecho ficou por conta da documentação.

**Para dormir tranquilo**

```fluxo
Duas cópias, em máquinas diferentes
pdb com mínimo de uma
Memória com folga: veja o uso no pico
Alerta quando houver menos de duas prontas
E o ensaio: desligue uma por mês, de propósito
```

> [!nao] Pôr dez cópias por garantia
>
> Cada cópia guarda o cluster **inteiro** na memória e conversa com o Kubernetes por conta própria. Duas ou três atendem a maioria; acima disso, meça antes.

> [!atencao] O tráfego segue, o novo para
>
> Sem istiod, os pedidos continuam por horas. Regras e pods novos são recusados. Duas cópias e um pdb transformam a queda em nada.
