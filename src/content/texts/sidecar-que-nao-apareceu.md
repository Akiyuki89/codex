> [!definicao]
>
> O sidecar é posto por um **webhook**: na hora em que o pod é criado, o Kubernetes pergunta ao istiod se quer mudar alguma coisa. Se a pergunta não foi feita, ou a resposta foi não, o pod nasce sozinho.

> [!analogia] O brinde na saída da loja
>
> Na promoção, cada compra **a partir de hoje** leva um guarda-chuva. Quem comprou ontem não ganha voltando à loja: precisa fazer **outra compra**. E quem pediu "sem brinde, por favor" também não recebe. Nenhum dos dois casos é defeito da loja.

```animacao
brinde-na-saida-istio
```

## Quatro pods sem sidecar

A loja foi publicada **antes** da etiqueta no namespace:

```bash
kubectl get pods
kubectl label namespace default istio-injection=enabled
kubectl get pods
```

```text antes e depois da etiqueta
NAME                       READY  STATUS
frete-v1-58f9b5b999-69xmh  1/1    Running
frete-v2-6fdfc68c8f-72cxk  1/1    Running
pedidos-764566cbc-p62mj    1/1    Running
site-79977674f5-7ztlk      1/1    Running

namespace/default labeled

NAME                       READY  STATUS
frete-v1-58f9b5b999-69xmh  1/1    Running
frete-v2-6fdfc68c8f-72cxk  1/1    Running
pedidos-764566cbc-p62mj    1/1    Running
site-79977674f5-7ztlk      1/1    Running
```

`1/1` continua `1/1`. A etiqueta vale para os **próximos**. O conserto é fazer nascer de novo:

```bash
kubectl rollout restart deployment
```

```text saída
NAME                       READY  STATUS
frete-v1-77fd5cd594-qgmqn  2/2    Running
frete-v2-79d5cbb686-89kz5  2/2    Running
pedidos-6c8499c458-z7c96   2/2    Running
site-57745ff96d-nm8xs      2/2    Running
```

## Pergunte o motivo

```bash
kubectl run teimoso --image=curlimages/curl:8.16.0 --labels=sidecar.istio.io/inject=false -- sleep infinity
istioctl experimental check-inject teimoso
```

```text saída
WEBHOOK                     REVISION  INJECTED      REASON
istio-revision-tag-default  default   ✘             Pod has sidecar.istio.io/inject=false label, preventing injection
istio-sidecar-injector      default   ✘             The injection webhook is deactivated, and will never match labels.
```

A última coluna explica: há uma etiqueta no pod que diz não, e a do pod **ganha** da do namespace. Dá para perguntar também antes de criar:

```bash
istioctl experimental check-inject -n default -l app=novo
```

```text saída
WEBHOOK                     REVISION  INJECTED      REASON
istio-revision-tag-default  default   ✔             Namespace label istio-injection=enabled matches
istio-sidecar-injector      default   ✘             The injection webhook is deactivated, and will never match labels.
```

## As causas

| Causa | Como se vê | Conserto |
| --- | --- | --- |
| O pod é mais velho que a etiqueta | Funciona nos novos | `rollout restart` |
| Etiqueta no lugar errado | Está no Deployment, e não no molde do pod | Em `spec.template.metadata.labels` |
| `sidecar.istio.io/inject: "false"` no pod | O check-inject mostra | Tire a etiqueta |
| `hostNetwork: true` | O Istio pula, de propósito | Sem conserto: use outro caminho |
| `istio-injection` e `istio.io/rev` juntas | A primeira ganha | Deixe só uma |
| O istiod não responde | O pod **nem nasce** | Eventos do ReplicaSet |

O último caso é o contrário do que se espera. Se o webhook não responde, o Kubernetes **recusa** criar o pod, para não o deixar sem proteção:

```bash
kubectl scale deployment istiod -n istio-system --replicas=0
kubectl delete pod -l app=pedidos
kubectl get events --field-selector reason=FailedCreate
```

```text a mensagem do evento
Error creating: Internal error occurred: failed calling webhook "namespace.sidecar-injector.istio.io": failed 
to call webhook: Post "https://istiod.istio-system.svc:443/inject?timeout=10s": dial tcp 10.96.114.21:443: 
connect: connection refused
```

```ramos
kubectl get pods mostra o quê?
1/1 e tudo funciona -> sem sidecar: check-inject
Nenhum pod novo, só o ReplicaSet -> o istiod não respondeu: olhe os eventos
2/2 -> tem sidecar; o assunto é outro
0/1 ou 1/2 -> nasceu, e não ficou pronto
```

Desde o Kubernetes 1.33 o proxy entra na lista de *init containers*, como sidecar nativo. O `kubectl get pods` conta os dois do mesmo jeito.

> [!nao] Etiquetar o kube-system para "proteger tudo"
>
> O Istio pula esse namespace por um bom motivo: ali vivem o DNS e a rede do cluster. Se o proxy depender do DNS e o DNS depender do proxy, o cluster não levanta depois de uma queda.

> [!atencao] Só na hora de nascer
>
> `1/1` é pod sem sidecar. `check-inject` diz o porquê. Etiqueta nova pede `rollout restart`, e a etiqueta do pod ganha da do namespace.
