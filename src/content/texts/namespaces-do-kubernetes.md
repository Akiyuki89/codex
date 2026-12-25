> [!analogia] As salas do escritório
>
> Cada time tem a sua sala, com a sua plaquinha e o seu orçamento. Mas as portas ficam **abertas**: quem quiser passar de uma para outra, passa. Trancar é outro serviço.

```bash
kubectl create namespace loja
kubectl get pods -n loja
kubectl get pods -A                                  # todos
kubectl config set-context --current --namespace=loja
```

## O que ele separa

| Separa | Não separa |
| --- | --- |
| Nomes: `api` pode existir em dois | A rede: todos se alcançam |
| Permissões, com RBAC | As máquinas, que são as mesmas |
| Cotas de CPU e memória | O kernel dos nodes |

Para fechar a rede, use [NetworkPolicy](/conceitos/networkpolicy).

## Os que já vêm

- **default:** onde cai o que você esqueceu de classificar. Evite usar.
- **kube-system:** as peças do próprio cluster. Não mexa.
- **kube-public** e **kube-node-lease:** uso interno.

## Dentro ou fora?

```bash
kubectl api-resources --namespaced=false
```

Node, PersistentVolume, StorageClass e o próprio Namespace são do **cluster inteiro**.

## Como dividir

- **Um por aplicação ou time.** É o mais comum.
- **Um por ambiente** (`staging`, `producao`) funciona para começar. Para produção de verdade, prefira um cluster separado.

> [!nao] `kubectl delete namespace`
>
> Leva deployments, secrets e **volumes**. Não pede confirmação e não tem volta.
