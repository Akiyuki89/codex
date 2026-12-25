> [!analogia] O restaurante
>
> O **API server** é o balcão: todo pedido passa por ali. O **etcd** é o caderno de comandas. O **scheduler** escolhe a mesa. O **controller manager** é o gerente, que confere se cada mesa tem o que pediu.

```ramos
kube-apiserver: a única porta
etcd: o caderno, com o estado de tudo
kube-scheduler: escolhe o node de cada pod
kube-controller-manager: compara e corrige
cloud-controller-manager: fala com a nuvem
```

## O que acontece se cada um parar

| Parou | O que você percebe |
| --- | --- |
| **API server** | O `kubectl` não responde. As aplicações seguem no ar |
| **etcd** | A API para de funcionar |
| **Scheduler** | Pods novos ficam em `Pending` |
| **Controller manager** | O que cai não é reposto |

> [!dominio]
>
> Ninguém conversa com ninguém. Cada peça **observa a API** e faz a sua parte. Por isso o sistema aguenta tanta falha.

## Alta disponibilidade

Em produção, são três cópias, em zonas diferentes. Os API servers atendem **todos juntos**. Do scheduler e do controller manager, só **um trabalha** por vez: os outros esperam a vez, em uma eleição de líder.

> [!sim] Na nuvem, isso não é problema seu
>
> EKS, GKE e AKS cuidam do control plane. Os nodes e as aplicações continuam com você.

Em um cluster feito com `kubeadm` ou `kind`, essas peças também são pods. São **static pods**: o kubelet os sobe a partir de arquivos no disco, sem depender da API. É assim que a própria API nasce.
