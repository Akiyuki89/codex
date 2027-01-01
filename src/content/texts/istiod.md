> [!definicao]
>
> O **istiod** é o programa central do Istio (o "d" vem de *daemon*, programa que roda em segundo plano). Ele junta quatro trabalhos que, até 2020, eram programas separados.

> [!analogia] A secretaria da escola
>
> A mesma secretaria mantém a **lista de alunos** em dia, traduz as decisões da direção em **bilhetes** para cada sala, emite as **carteirinhas** e recebe os **alunos novos**. Ela não dá aula nenhuma, e a escola não funciona sem ela por muito tempo.

```animacao
secretaria-da-escola-istio
```

## Os quatro trabalhos

| Trabalho | Nome antigo | O que faz |
| --- | --- | --- |
| Descoberta e tradução | Pilot | Lê serviços e regras e monta a configuração de cada proxy |
| Cartório | Citadel | Assina o documento de cada pod |
| Conferência | Galley | Recusa uma regra malformada antes de ela ser gravada |
| Injeção | sidecar injector | Acrescenta o proxy ao pod que nasce |

Se um texto antigo cita Pilot, Citadel ou **Mixer**, ele fala de antes da versão 1.5. O Mixer não existe mais.

## Onde ele está

```bash
kubectl get deployment,service -n istio-system -l app=istiod
```

```text saída
NAME                     READY   UP-TO-DATE   AVAILABLE   AGE
deployment.apps/istiod   1/1     1            1           114m

NAME                                  TYPE        CLUSTER-IP      EXTERNAL-IP   PORT(S)                                 AGE
service/istiod                        ClusterIP   10.96.232.73    <none>        15010/TCP,15012/TCP,443/TCP,15014/TCP   114m
service/istiod-revision-tag-default   ClusterIP   10.96.172.231   <none>        15010/TCP,15012/TCP,443/TCP,15014/TCP   113m
```

As portas contam a história:

| Porta | Quem bate |
| --- | --- |
| 15010 | Proxies, sem cifra (só para testes) |
| **15012** | Proxies, para receber regras e documentos, com cifra |
| **443** (15017) | O Kubernetes, para injetar o proxy e conferir regras |
| 15014 | O Prometheus, para ler as medidas |

## Ele confere antes de aceitar

Uma regra com pesos que não somam o que deveriam, ou com um campo trocado, volta na hora:

```yaml errada.yaml
apiVersion: networking.istio.io/v1
kind: VirtualService
metadata: { name: frete }
spec:
  hosts: [frete]
  http:
    - timeout: 2 segundos
      route: [{ destination: { host: frete } }]
```

```bash
kubectl apply -f errada.yaml
```

```text saída
The VirtualService "frete" is invalid: spec.http[0].timeout: Invalid value: "string": type conversion error from 'string' to 
'google.protobuf.Duration' evaluating rule: must be a valid duration greater than 1ms
```

## Ele reage em instantes

Quando você muda algo, ele recalcula e envia **só aos proxies que precisam**. Ele mesmo conta quantas vezes fez isso:

```bash
kubectl port-forward -n istio-system deployment/istiod 15014 &
curl -s localhost:15014/metrics | grep -E '^pilot_(xds|services|k8s_cfg_events)' | head
```

```text saída
pilot_services 6
pilot_xds{version="1.32.2"} 6
pilot_xds_pushes{type="cds"} 5
pilot_xds_pushes{type="eds"} 15
pilot_xds_pushes{type="lds"} 5
pilot_xds_pushes{type="rds"} 5
pilot_xds_pushes{type="wads"} 1
pilot_xds_pushes{type="wds"} 21
```

`pilot_xds` é o número de proxies ligados agora. `pilot_services`, o de serviços que ele conhece.

**Do arquivo ao proxy**

```fluxo
Você aplica uma regra
O istiod confere e o Kubernetes grava
O istiod percebe a mudança e espera um décimo de segundo, para juntar outras
Calcula o que muda em cada proxy
Envia, e o proxy passa a usar sem reiniciar
```

> [!nao] Dar pouca memória ao istiod
>
> Ele guarda o mapa do cluster inteiro na memória. Se for morto por falta dela, volta, relê tudo e cai de novo. O artigo de [recursos do istiod](/conceitos/recursos-e-replicas-do-istiod) mostra como dimensionar.

> [!atencao] Quatro trabalhos, um programa
>
> Observa e traduz, assina, confere e injeta. O istiod nunca está no caminho das mensagens, e quase tudo que é "o Istio decidiu" foi ele.
