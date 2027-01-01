> [!definicao]
>
> Desinstalar é o contrário de instalar, **na ordem inversa**: programas primeiro, Istio depois. Quem inverte deixa proxies sem comando e pods que não nascem.

> [!analogia] Desmontar o andaime
>
> Quem está em cima **desce antes**. Só então as tábuas saem, e por último os pés. Tirar os pés primeiro também desmonta o andaime, com gente em cima.

```animacao
descer-do-andaime-istio
```

## A ordem

**De cima para baixo**

```fluxo
Tirar a etiqueta do namespace
Recriar os pods, que nascem sem proxy
Apagar regras e portarias
Desinstalar o Istio
Apagar o namespace que sobrou
```

## 1. Tire os proxies

```bash
kubectl label namespace default istio-injection-
kubectl rollout restart deployment
```

O sinal de menos no fim da etiqueta quer dizer "retire".

```bash
kubectl get pods
```

```text saída
NAME                              READY   STATUS    RESTARTS   AGE
details-v1-547fd7797c-t8kn9       1/1     Running   0          7s
livraria-istio-666c8d79cb-zsppk   1/1     Running   0          2m6s
productpage-v1-7656fdb557-hhpv6   1/1     Running   0          7s
ratings-v1-68bd5d7ccc-8bd65       1/1     Running   0          7s
reviews-v1-86c57cf659-628sj       1/1     Running   0          7s
reviews-v2-7586c54977-hnt6k       1/1     Running   0          7s
reviews-v3-75fbc97995-qt85x       1/1     Running   0          6s
```

De **2/2** para **1/1**: os programas seguem no ar, sem proxy. A exceção é a portaria, que é um proxy e mais nada.

## 2. Apague o que era do mesh

```bash
kubectl delete gateway,httproute --all
kubectl delete -f samples/addons/kiali.yaml -f samples/addons/prometheus.yaml
```

```text saída
gateway.gateway.networking.k8s.io "livraria" deleted from default namespace
httproute.gateway.networking.k8s.io "livraria" deleted from default namespace
clusterrolebinding.rbac.authorization.k8s.io "prometheus" deleted
service "prometheus" deleted from istio-system namespace
deployment.apps "prometheus" deleted from istio-system namespace
```

## 3. Guarde as regras e desinstale

O comando com `--purge` remove tudo, inclusive os **tipos** (CRDs) que o Istio ensinou ao cluster. Apagar um tipo apaga junto **todas as regras** escritas com ele. Se quiser guardá-las:

```bash
kubectl get virtualservices,destinationrules,authorizationpolicies,peerauthentications -A -o yaml > regras.yaml
```

E então:

```bash
istioctl uninstall --purge -y
```

```text saída
  Removed apiextensions.k8s.io/v1, Kind=CustomResourceDefinition/virtualservices.networking.istio.io..
  Removed apiextensions.k8s.io/v1, Kind=CustomResourceDefinition/wasmplugins.extensions.istio.io..
  Removed apiextensions.k8s.io/v1, Kind=CustomResourceDefinition/workloadentries.networking.istio.io..
  Removed apiextensions.k8s.io/v1, Kind=CustomResourceDefinition/workloadgroups.networking.istio.io..

✔ Uninstall complete
```

O `--purge` leva **todas** as instalações do cluster, inclusive de outras equipes. Em cluster dividido, use `istioctl uninstall --revision NOME`: ele tira só aquela instalação e **mantém** os tipos e as regras.

| Comando | istiod | Tipos e regras |
| --- | --- | --- |
| `uninstall --revision NOME` | Só o da revisão | Ficam |
| `uninstall --purge` | Todos | Vão embora |

## 4. A sobra

O namespace fica, de propósito, porque pode haver algo seu nele:

```bash
kubectl get namespace istio-system
kubectl get crd | grep istio.io | wc -l
kubectl delete namespace istio-system
```

```text saída
NAME           STATUS   AGE
istio-system   Active   2m33s
0
namespace "istio-system" deleted
```

O zero confirma que não restou nenhum tipo do Istio. Os da Gateway API continuam, porque não são dele.

## Ficou limpo?

```bash
kubectl get validatingwebhookconfiguration,mutatingwebhookconfiguration
kubectl exec deploy/ratings-v1 -- curl -s productpage:9080/productpage | grep -o "<title>.*</title>"
```

```text saída
No resources found
<title>Simple Bookstore App</title>
```

O app continua respondendo, agora sem mesh.

> [!sim] Um webhook esquecido trava o cluster
>
> O Istio pede ao Kubernetes para ser consultado a cada pod novo. Se o istiod some e esse pedido fica, os pods de namespaces marcados param de nascer, com erro de "failed calling webhook". O `uninstall` remove os dois; quem apaga o namespace na mão, não.

> [!nao] Apagar o namespace istio-system e pronto
>
> Some o istiod, e os proxies continuam nos pods com a última ordem que receberam. Os documentos deles vencem em até 24 horas, e aí as conversas começam a falhar, longe da hora do erro.

> [!atencao] Desça antes de desmontar
>
> Etiqueta, pods novos, regras, uninstall e namespace, nessa ordem. No cluster de estudo, `kind delete cluster` faz tudo de uma vez.
