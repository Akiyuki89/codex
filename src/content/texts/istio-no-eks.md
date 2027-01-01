> [!definicao]
>
> No **EKS**, a AWS cuida do Kubernetes, e o Istio é por sua conta. A instalação é a de sempre; o que muda é a conversa com o **balanceador**, o **firewall** e a **rede** da AWS.

> [!analogia] Alugar uma loja no shopping
>
> O shopping cuida do prédio, da luz e da segurança. A **vitrine** é sua, e há regras dele: onde fica a porta, que cabo passa por qual parede. Quem lê o manual do lojista antes abre no dia marcado.

```animacao
loja-no-shopping-aws-istio
```

## Instalar

```bash trecho
istioctl install --set profile=ambient --set values.global.platform=eks
```

Para produção, a mesma coisa com [Helm](/conceitos/istioctl-helm-ou-sail-operator). O CNI da AWS (`aws-node`) continua cuidando dos endereços; o do Istio entra depois dele.

E o **App Mesh**, o mesh da própria AWS? Foi encerrado em setembro de 2026. Quem ainda procura tutoriais dele encontra um produto que não existe mais.

## O balanceador

Cada Gateway cria um Service do tipo LoadBalancer. Com o **AWS Load Balancer Controller** instalado, as anotações dizem que balanceador você quer:

```yaml entrada.yaml
apiVersion: gateway.networking.k8s.io/v1
kind: Gateway
metadata: { name: loja }
spec:
  gatewayClassName: istio
  infrastructure:
    annotations:
      service.beta.kubernetes.io/aws-load-balancer-type: external
      service.beta.kubernetes.io/aws-load-balancer-scheme: internet-facing
      service.beta.kubernetes.io/aws-load-balancer-nlb-target-type: ip
  listeners:
    - { name: http, port: 80, protocol: HTTP }
```

- **external**: use o controlador novo, que cria um **NLB** (camada 4).
- **internet-facing**: com endereço público. Sem isso, nasce interno.
- **ip**: entregue direto ao pod, sem passar pela máquina.

O Istio copia essas anotações para o Service. Confira, mesmo fora da AWS:

```bash
kubectl get service loja-istio -o json | jq '.metadata.annotations | with_entries(select(.key | contains("aws")))'
```

```text saída
{
  "service.beta.kubernetes.io/aws-load-balancer-nlb-target-type": "ip",
  "service.beta.kubernetes.io/aws-load-balancer-scheme": "internet-facing",
  "service.beta.kubernetes.io/aws-load-balancer-type": "external"
}
```

## NLB ou ALB na frente?

```ramos
Onde o HTTPS termina?
No gateway do Istio -> NLB, só passando adiante: é o caminho comum
No balanceador, com certificado da AWS (ACM) -> NLB com TLS, ou um ALB na frente
Preciso do firewall de aplicação da AWS (WAF) -> ALB na frente do gateway
```

## O firewall

Clusters criados com Terraform costumam nascer com regras apertadas entre o cérebro do EKS e as máquinas. O Istio precisa destas:

| Porta | De → para | Se faltar |
| --- | --- | --- |
| **15017** | Cérebro do EKS → máquinas | O pod não nasce: "failed calling webhook ... timeout" |
| **15012** | Máquina → máquina | O proxy não recebe regras |
| **15008** | Máquina → máquina | O túnel do ambient não fecha |

## Pods com grupo de segurança próprio

Se você usa `SecurityGroupPolicy` (grupos de segurança por pod) junto com o ambient, a documentação do Istio pede o modo **standard**:

```bash trecho
kubectl set env daemonset aws-node -n kube-system POD_SECURITY_GROUP_ENFORCING_MODE=standard
```

Sem isso, as sondas de saúde dos pods falham, e eles reiniciam sem parar.

## Permissões da AWS

O mTLS do Istio identifica serviços **entre si**. Para um pod ler o S3, quem vale é a identidade da AWS (Pod Identity ou IRSA). As duas convivem e não se substituem.

> [!nao] Regra de firewall esquecida que parece defeito do Istio
>
> "failed calling webhook ... context deadline exceeded" ao criar qualquer pod, no EKS, é quase sempre a 15017 fechada.

> [!atencao] Vitrine sua, regras do shopping
>
> NLB por anotação, portas 15017, 15012 e 15008 abertas e um ajuste para grupos de segurança por pod. O curso conferiu só as anotações no cluster local; o restante vem das documentações do Istio e da AWS.
