> [!definicao]
>
> O **plano de controle** é a parte que decide (o istiod). O **plano de dados** é a parte por onde as mensagens passam (os proxies). A ordem vai de um para o outro; as mensagens, nunca.

> [!analogia] O maestro e a orquestra
>
> O maestro não toca nenhum instrumento. Se ele sai da sala no meio da música, os músicos **continuam** a partitura que já têm. O que não dá é começar uma música nova, nem receber um violinista que acabou de chegar.

```animacao
maestro-sai-da-sala-istio
```

## Quem faz o quê

| | Plano de controle | Plano de dados |
| --- | --- | --- |
| Peças | istiod | Sidecars, ztunnel, waypoints, gateways |
| Quantos | Um ou alguns | Dezenas a milhares |
| Vê as mensagens? | Não | Todas |
| Se parar | Nada muda por enquanto | O tráfego daquele ponto para |
| Cresce com | Número de serviços e de mudanças | Número de chamadas |

## Prove: desligue o maestro

O aplicativo deste módulo é uma lojinha com três serviços: `site`, `frete` (em duas versões) e `pedidos`. Este é o `frete`:

```yaml frete.yaml
apiVersion: v1
kind: Service
metadata: { name: frete }
spec:
  selector: { app: frete }
  ports: [{ name: http, port: 80, targetPort: 5678 }]
---
apiVersion: apps/v1
kind: Deployment
metadata: { name: frete-v1 }
spec:
  selector: { matchLabels: { app: frete, version: v1 } }
  template:
    metadata: { labels: { app: frete, version: v1 } }
    spec:
      containers:
        - name: frete
          image: hashicorp/http-echo:1.0
          args: ["-text=frete v1"]
```

O `frete-v2` é igual, com outro texto. O `site` é um pod com `curl`, de onde faremos as chamadas.

Com tudo no ar, tire o istiod:

```bash
kubectl scale deployment istiod -n istio-system --replicas=0
```

O site ainda consegue falar com o frete?

```bash
kubectl get pods -n istio-system -l app=istiod
for i in 1 2 3 4; do kubectl exec deploy/site -- curl -s frete; done
```

```text saída
No resources found in istio-system namespace.
frete v1
frete v1
frete v1
frete v2
```

Sim, e a conversa continua cifrada. Os proxies têm guardadas as rotas e os documentos.

## O que para de funcionar

Peça uma cópia nova:

```bash
kubectl scale deployment frete-v1 --replicas=2
```

```bash
kubectl get deployment frete-v1
kubectl get events --field-selector reason=FailedCreate -o custom-columns=ERRO:.message | tail -1
```

```text saída
NAME       READY   UP-TO-DATE   AVAILABLE   AGE
frete-v1   1/2     1            1           21s
Error creating: Internal error occurred: failed calling webhook "namespace.sidecar-injector.istio.io": failed 
to call webhook: Post "https://istiod.istio-system.svc:443/inject?timeout=10s": ... connection refused
```

O Kubernetes pergunta ao istiod se deve acrescentar o proxy, ninguém atende, e o pod **não nasce**. É de propósito: melhor não nascer do que nascer sem proteção.

Traga-o de volta, e tudo segue sozinho:

```bash
kubectl scale deployment istiod -n istio-system --replicas=1
```

## Quanto tempo dá para ficar sem ele?

```ramos
O istiod está fora do ar. O que acontece?
Chamadas entre pods que já existem -> Seguem normais
Um pod novo ou reiniciado -> Não sobe
Uma regra alterada -> Não chega aos proxies
Passaram 24 horas -> Os documentos vencem e o mTLS começa a falhar
```

Por isso, em produção, ele roda com [duas ou mais cópias](/conceitos/alta-disponibilidade-do-istiod).

> [!nao] Culpar o istiod por lentidão nas chamadas
>
> Ele não está no caminho. Chamada lenta se investiga no proxy, na rede ou no programa. O istiod sobrecarregado aparece de outro jeito: regras que **demoram a valer**.

> [!atencao] O maestro não toca
>
> O istiod decide, os proxies carregam. Com ele fora, o que já existe continua, e o que é novo espera. Você acabou de ver as duas coisas.
