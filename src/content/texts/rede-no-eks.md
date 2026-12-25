> [!analogia] Endereço na rua
>
> Em outras redes, o pod mora em um condomínio, com numeração interna. No EKS, cada pod ganha um **número na rua**. Todos o acham direto. E a rua tem um número **limitado** de casas.

## A conta dos IPs

Uma sub-rede `/24` tem 251 endereços úteis. Três máquinas com 60 pods já usam mais de 180, sem contar os que ficam reservados. No rolling update, some mais alguns.

```text
Failed to create pod sandbox: ... failed to assign an IP address to container
```

| Saída | O que muda |
| --- | --- |
| **Sub-redes grandes** | Use `/19` ou `/20` desde o começo |
| **Prefix delegation** | A máquina recebe blocos de 16. Mais pods por máquina, e exige espaço contínuo |
| **Rede secundária** | Pods em uma faixa separada, como `100.64.0.0/16` |
| **IPv6** | Acaba com o problema. Decide-se na criação do cluster |

## Entrada

```yaml
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: loja
  namespace: loja
  annotations:
    alb.ingress.kubernetes.io/scheme: internet-facing
    alb.ingress.kubernetes.io/target-type: ip        # direto no pod
    alb.ingress.kubernetes.io/group.name: publico    # um ALB para vários
spec:
  ingressClassName: alb
  rules:
    - host: loja.exemplo.com
      http:
        paths:
          - { path: /, pathType: Prefix, backend: { service: { name: site, port: { number: 80 } } } }
```

> [!atencao] O balanceador não aparece?
>
> Sem etiqueta, o controller não sabe em quais sub-redes criar: `kubernetes.io/role/elb` nas públicas e `kubernetes.io/role/internal-elb` nas privadas, com valor `1`.

## Economia e proteção

- **Endpoints da VPC** para S3, ECR e STS: o tráfego não passa, nem paga, pelo NAT Gateway.
- **NetworkPolicy** funciona no próprio VPC CNI, se você ligar.
- **Endpoint privado** da API do cluster, com o público fechado ou restrito a alguns IPs.
