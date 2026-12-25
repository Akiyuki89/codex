> [!analogia] A mão dupla
>
> São duas portas diferentes. **Access entry:** o crachá da AWS que abre o Kubernetes. **Pod Identity:** o crachá do pod que abre a AWS.

```animacao
crachas-do-eks
```

## Pessoas no cluster

```bash
aws eks create-access-entry --cluster-name loja \
  --principal-arn arn:aws:iam::123456789012:role/devs
aws eks associate-access-policy --cluster-name loja \
  --principal-arn arn:aws:iam::123456789012:role/devs \
  --policy-arn arn:aws:eks::aws:cluster-access-policy/AmazonEKSViewPolicy \
  --access-scope type=namespace,namespaces=loja
```

> [!nao] O ConfigMap `aws-auth`
>
> Está em desuso. Um erro de espaço nele tirava o acesso de **todo mundo**. As access entries são gerenciadas pela API da AWS, e sobrevivem a isso.

## Pods na AWS

```bash
aws eks create-addon --cluster-name loja --addon-name eks-pod-identity-agent
aws eks create-pod-identity-association --cluster-name loja \
  --namespace loja --service-account api \
  --role-arn arn:aws:iam::123456789012:role/loja-api
```

No Auto Mode, o agente já vem. A role precisa confiar em `pods.eks.amazonaws.com`:

```json
{
  "Version": "2012-10-17",
  "Statement": [{
    "Effect": "Allow",
    "Principal": { "Service": "pods.eks.amazonaws.com" },
    "Action": ["sts:AssumeRole", "sts:TagSession"]
  }]
}
```

O SDK da AWS encontra a credencial sozinho. O código não muda.

| | Pod Identity | IRSA |
| --- | --- | --- |
| **Configurar** | Um comando | Provedor OIDC por cluster |
| **Mesma role em vários clusters** | Fácil | Muda a confiança a cada um |
| **Fargate** | Não | Sim |

## Conferir

```bash
kubectl exec deploy/api -- env | grep AWS_CONTAINER
```

> [!atencao] Criou a associação e não mudou nada?
>
> Ela só vale para pods **novos**. Faça um `rollout restart`.
