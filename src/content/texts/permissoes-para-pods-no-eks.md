> [!definicao]
>
> Um [pod](/conceitos/pods) que lê o S3 precisa de permissão da **AWS**. O jeito certo é ligar um **papel do IAM** à **service account**, que é a identidade do pod dentro do Kubernetes. O **EKS Pod Identity** faz essa ligação e entrega ao programa credenciais temporárias, sem chave em arquivo.

> [!analogia] O crachá por função
>
> No prédio, quem está de uniforme entra em qualquer sala, porque a porta só olha o uniforme. O entregador de água e a contadora abrem o mesmo cofre. Trocaram por **crachás individuais**: o da contadora abre o cofre, o do entregador abre a copa. Perdeu-se um crachá, perde-se **uma porta**, e não o prédio.

```animacao
cracha-por-funcao-aws
```

## O problema do uniforme

Cada nó do cluster é uma máquina com um [papel](/conceitos/papeis-para-ec2-ecs-e-lambda). Se o pod consegue perguntar ao [endereço de metadados](/conceitos/metadados-da-instancia-imdsv2-no-ec2) da máquina, recebe as credenciais **do nó**. Aí alguém dá ao papel do nó acesso ao S3 "para o relatório funcionar". Naquele momento, todos os pods de todos os times ganharam o S3.

## Pod Identity em três passos

**1. Um papel que confia no serviço de pods.** Repare no `Principal` e nas duas ações:

```json confianca.json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Principal": { "Service": "pods.eks.amazonaws.com" },
      "Action": ["sts:AssumeRole", "sts:TagSession"]
    }
  ]
}
```

```json fotos.json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": "s3:GetObject",
      "Resource": "arn:aws:s3:::quitanda-fotos/*"
    }
  ]
}
```

```bash papel.sh
aws iam create-role --role-name quitanda-catalogo \
  --assume-role-policy-document file://confianca.json --query Role.Arn --output text
aws iam put-role-policy --role-name quitanda-catalogo \
  --policy-name ler-fotos --policy-document file://fotos.json
aws iam get-role --role-name quitanda-catalogo --output text \
  --query 'Role.AssumeRolePolicyDocument.Statement[0].Action'
```

```text saída
arn:aws:iam::123456789012:role/quitanda-catalogo
sts:AssumeRole	sts:TagSession
```

Esquecer o `sts:TagSession` é o erro número um. A associação é criada sem reclamar, e o programa recebe `AccessDenied` ao tentar usar. As saídas desta página vêm do [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack).

**2. A associação**, feita na API do EKS e não no Kubernetes:

```bash
aws eks create-pod-identity-association --cluster-name quitanda \
  --namespace loja --service-account catalogo \
  --role-arn arn:aws:iam::123456789012:role/quitanda-catalogo
```

**3. O pod usando a service account.** Nada de AWS aparece aqui:

```yaml catalogo.yaml
apiVersion: v1
kind: ServiceAccount
metadata:
  name: catalogo
  namespace: loja
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: catalogo
  namespace: loja
spec:
  replicas: 2
  selector:
    matchLabels: { app: catalogo }
  template:
    metadata:
      labels: { app: catalogo }
    spec:
      serviceAccountName: catalogo
      containers:
        - name: api
          image: 123456789012.dkr.ecr.sa-east-1.amazonaws.com/quitanda/catalogo:2.3.0
```

O seu código também não muda. O SDK [procura credenciais](/conceitos/credenciais-a-ordem-de-busca-na-aws) em uma lista de lugares, e este é um deles. Precisa ser um SDK razoavelmente novo.

## Por dentro

**De onde vem a credencial**

```fluxo
Pod nasce | o EKS acrescenta duas variáveis de ambiente e um token
SDK | lê as variáveis e pergunta a um endereço local do nó
Agente | um programa em cada nó confere de qual pod veio
EKS | troca o token por credenciais do papel associado
Programa | usa por algumas horas, e o SDK renova
```

O agente vem pronto no [Auto Mode](/conceitos/node-groups-fargate-e-auto-mode). Nos node groups, é um add-on:

```bash
aws eks create-addon --cluster-name quitanda --addon-name eks-pod-identity-agent
```

Como as variáveis entram **no nascimento** do pod, uma associação criada depois não alcança os que já estão de pé. Rode `kubectl rollout restart deployment/catalogo -n loja`.

## Conferir de dentro

```bash
kubectl exec -n loja deploy/catalogo -- env | grep AWS_CONTAINER
kubectl run quem-sou --rm -it -n loja --image=public.ecr.aws/aws-cli/aws-cli \
  --overrides='{"spec":{"serviceAccountName":"catalogo"}}' -- sts get-caller-identity
```

O segundo comando responde a pergunta que importa: **quem a AWS acha que eu sou?** Se aparece o papel do nó, a associação não pegou.

| O que aparece | Causa |
| --- | --- |
| O papel do nó | Service account errada, pod antigo ou agente ausente |
| `AccessDenied` em `sts:TagSession` | Falta a ação na confiança do papel |
| O papel certo, e `AccessDenied` no S3 | A política do papel, ou a do bucket |
| `Unable to locate credentials` | SDK antigo, ou Fargate |

## Pod Identity ou IRSA

O **IRSA** é o método anterior, e continua funcionando. Você vai encontrá-lo em muitos clusters, com uma anotação `eks.amazonaws.com/role-arn` na service account.

| | Pod Identity | IRSA |
| --- | --- | --- |
| Confiança do papel | A mesma para qualquer cluster | Cita o endereço de **cada** cluster |
| Onde se liga | API do EKS | Anotação no Kubernetes |
| Funciona no Fargate | Não | Sim |
| Funciona fora do EKS | Não | Sim |
| Regra por etiqueta | Vem pronta: cluster, namespace, conta | Não |
| Teto | 5.000 associações por cluster | Tamanho da política de confiança |

A penúltima linha permite uma economia: um papel só, com uma política que usa o namespace na regra. Cada loja lê a pasta com o próprio nome:

```json so-a-minha-pasta.json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": "s3:GetObject",
      "Resource": "arn:aws:s3:::quitanda-fotos/${aws:PrincipalTag/kubernetes-namespace}/*"
    }
  ]
}
```

## Fechar a porta antiga

Criada a associação, tire do papel do nó o que não é do nó, e impeça o pod de chegar aos metadados da máquina: limite de saltos em **1**. O Auto Mode já vem assim.

```ramos
Que permissão eu preciso mexer?
O pod não lê o S3 -> IAM, pelo papel associado
O pod não lista outros pods -> RBAC, no Kubernetes
Uma pessoa não entra com kubectl -> Access entry
O nó não entra no cluster -> O papel do nó
```

> [!nao] Segredos seguem a mesma trilha
>
> Com o papel certo, o pod busca a senha no [Secrets Manager](/conceitos/aws-secrets-manager) na hora de usar. O `Secret` do Kubernetes sozinho guarda o valor apenas codificado, e quem lê o namespace lê a senha.

> [!atencao] Uma service account por programa
>
> A conta `default` existe em todo namespace, e todo pod sem escolha a usa. Associar um papel a ela é devolver o uniforme a todo mundo.
