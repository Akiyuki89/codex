> [!definicao]
>
> Os **recursos do proxy** são o que o sidecar pede e o máximo que pode usar. O *request* (pedido) separa espaço na máquina. O *limit* (limite) é o teto.

> [!analogia] A mesa reservada
>
> O restaurante guarda mesa para seis, e vocês aparecem em **dois**. Quatro cadeiras vazias, e gente esperando na porta. Isso é pedido alto demais. Já o limite é o garçom dizer "cada um pode comer três garfadas por minuto": a comida está ali, e o jantar **não anda**.

```animacao
mesa-reservada-istio
```

## Meça antes

Olhe uma semana, com o Prometheus: o uso típico, o pico e o maior de todos. Sem isso, qualquer número é chute.

```promql
quantile_over_time(0.95, container_memory_working_set_bytes{container="istio-proxy"}[7d])
```

## No mesh inteiro

```yaml trecho
apiVersion: install.istio.io/v1alpha1
kind: IstioOperator
spec:
  values:
    global:
      proxy:
        resources:
          requests: { cpu: 20m, memory: 64Mi }
          limits: { memory: 256Mi }
```

Vale para pods criados **depois**. Os antigos mudam quando forem recriados.

## Em um pod só

Os serviços movimentados pedem mais. Escreva no próprio Deployment:

```yaml ajuste.yaml
spec:
  template:
    metadata:
      annotations:
        sidecar.istio.io/proxyCPU: 200m
        # sem proxyCPULimit: fica sem teto de CPU
        sidecar.istio.io/proxyMemory: 96Mi
        sidecar.istio.io/proxyMemoryLimit: 256Mi
```

```bash
kubectl patch deployment pedidos --patch-file ajuste.yaml
for app in frete pedidos; do
  kubectl get pod -l app=$app -o json | jq -c --arg a $app \
    '.items[0].spec.initContainers[] | select(.name == "istio-proxy") | [$a, .resources]'
done
```

```text saída
["frete",{"limits":{"cpu":"2","memory":"1Gi"},"requests":{"cpu":"100m","memory":"128Mi"}}]
["pedidos",{"limits":{"memory":"256Mi"},"requests":{"cpu":"200m","memory":"96Mi"}}]
```

O `frete` ficou com o padrão. O `pedidos` mudou, e **sem** limite de CPU: quando há qualquer anotação de recurso no pod, o Istio usa só o que está nas anotações. O que você não escreveu não é completado com o padrão.

> [!sim] Não escreva limite zero
>
> `proxyCPULimit: "0"` parece dizer "sem teto". O Kubernetes lê um teto de zero, menor que o pedido, e recusa o pod. Para ficar sem limite, **não escreva** a linha.

## Quantas mãos ele usa

O Envoy trabalha com um número de **linhas de trabalho** (*threads*). O Istio calcula esse número pelo **limite** de CPU do proxy. Sem limite, ele conta todos os processadores da máquina:

```bash
for app in frete pedidos; do
  kubectl exec deploy/$( [ $app = frete ] && echo frete-v1 || echo $app ) -c istio-proxy -- pilot-agent request GET server_info 2>/dev/null |
    jq -r --arg a $app '"\($a): \(.command_line_options.concurrency) linha(s)"'
done
```

```text saída
frete: 2 linha(s)
pedidos: 16 linha(s)
```

O `frete` tem limite de 2 processadores, e ganhou duas linhas. O `pedidos` ficou sem limite, e ganhou **16**: uma para cada processador que a máquina oferece. Cada linha guarda as próprias conexões e um pouco de memória, e um serviço comum não precisa de tantas. Ao tirar o teto de CPU, escolha o número em `concurrency`, com o [ProxyConfig](/conceitos/proxyconfig): duas costumam bastar.

## Limite de CPU: o estrago silencioso

**O que acontece com o teto baixo**

```fluxo
O proxy usa a cota dele nos primeiros milésimos do período
O sistema o congela até o próximo período
Os pedidos esperam dentro dele
O seu serviço fica com p99 alto e a CPU do app folgada
```

A medida é `container_cpu_cfs_throttled_periods_total`, do contêiner `istio-proxy`. Se ela cresce, suba ou tire o limite.

## Por onde começar

| Tipo de serviço | CPU pedida | Memória pedida | Limite |
| --- | --- | --- | --- |
| Quase parado | 10m | 48 a 64 MB | Só de memória |
| Comum | 50m | 64 a 96 MB | Só de memória |
| Movimentado, mil pedidos por segundo | 200m ou mais | 128 MB | Só de memória |

São pontos de partida, e não regra. Meça os seus.

```ramos
Mudei e não aconteceu nada
O pod é antigo -> Recrie: kubectl rollout restart
A anotação está no Deployment, fora do template -> Ela precisa estar no pod
É o ambient -> Não há sidecar: ajuste o ztunnel e o waypoint
```

No waypoint, use `spec.infrastructure` no Gateway. No ztunnel, os valores ficam no arquivo de instalação.

> [!nao] Memória abaixo do mapa
>
> O proxy precisa caber com a **configuração** carregada. Se o mapa ocupa 90 MB e o limite é 64, ele morre ao nascer, e o pod não sobe. Primeiro [diminua o mapa](/conceitos/diminuir-a-configuracao-enviada), depois a memória.

> [!atencao] Reserve para quem vem
>
> Pedido perto do uso real, limite só de memória, exceção nos serviços movimentados. É a economia que não muda uma linha do seu programa.
