> [!definicao]
>
> O [Ingress](/conceitos/ingress-no-kubernetes) e a [Gateway API](/conceitos/gateway-api) são jeitos do Kubernetes dizer "quem pedir este endereço vai para aquele serviço". São só **pedidos escritos**. No EKS, quem os lê e cria um [balanceador](/conceitos/application-load-balancer-alb) de verdade é o **AWS Load Balancer Controller**.

> [!analogia] As placas do shopping
>
> O lojista entrega um papel à administração: "quero uma placa na entrada, apontando para a loja 12". Ele não sobe na escada. Um **funcionário** lê o papel, pendura a placa e, se a loja muda de corredor, vira a seta. Sem esse funcionário, os papéis se empilham e nenhuma placa aparece. E, se cada loja exigir uma **entrada própria**, o shopping paga vinte portas.

```animacao
placas-do-shopping-aws
```

## O que vira o quê

| No Kubernetes | Na AWS | Para |
| --- | --- | --- |
| `Ingress` | ALB | Sites e APIs, o jeito mais comum |
| `Gateway` com `HTTPRoute` ou `GRPCRoute` | ALB | O mesmo, com o padrão mais novo |
| `Service` do tipo `LoadBalancer` | [NLB](/conceitos/network-load-balancer-nlb) | TCP e UDP |
| `Gateway` com `TCPRoute`, `UDPRoute` ou `TLSRoute` | NLB | O mesmo |

No [Auto Mode](/conceitos/node-groups-fargate-e-auto-mode) o controlador já vem pronto. Nos outros, ele é instalado com Helm e precisa de uma [permissão para pods](/conceitos/permissoes-para-pods-no-eks).

## Com Ingress

```yaml ingress.yaml
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: loja
  namespace: loja
  annotations:
    alb.ingress.kubernetes.io/scheme: internet-facing
    alb.ingress.kubernetes.io/target-type: ip
    alb.ingress.kubernetes.io/group.name: quitanda
    alb.ingress.kubernetes.io/listen-ports: '[{"HTTP":80},{"HTTPS":443}]'
    alb.ingress.kubernetes.io/ssl-redirect: "443"
    alb.ingress.kubernetes.io/healthcheck-path: /saude
spec:
  ingressClassName: alb
  rules:
    - host: loja.quitanda.example
      http:
        paths:
          - path: /api
            pathType: Prefix
            backend:
              service:
                name: api
                port:
                  number: 80
```

Três anotações merecem atenção:

- **`target-type: ip`** manda o pedido direto ao pod, graças ao [VPC CNI](/conceitos/rede-de-pods-com-o-vpc-cni). O padrão, `instance`, passa por uma porta do nó e dá um salto a mais.
- **`group.name`** junta vários Ingress, de vários namespaces, em **um** ALB.
- O **certificado** não foi citado. O controlador procura no [ACM](/conceitos/aws-certificate-manager) um que combine com o `host`.

Os nomes de anotação acima são do controlador instalado por você. No Auto Mode, o esquema e o certificado vão em um objeto `IngressClassParams`.

## Com Gateway API

A Gateway API separa os papéis: quem cuida da plataforma escreve a **entrada**, e cada time escreve as **rotas**.

```yaml entrada.yaml
apiVersion: gateway.networking.k8s.io/v1
kind: GatewayClass
metadata:
  name: alb
spec:
  controllerName: gateway.k8s.aws/alb
---
apiVersion: gateway.k8s.aws/v1
kind: LoadBalancerConfiguration
metadata:
  name: publico
  namespace: plataforma
spec:
  scheme: internet-facing
---
apiVersion: gateway.networking.k8s.io/v1
kind: Gateway
metadata:
  name: quitanda
  namespace: plataforma
spec:
  gatewayClassName: alb
  infrastructure:
    parametersRef:
      group: gateway.k8s.aws
      kind: LoadBalancerConfiguration
      name: publico
  listeners:
    - name: https
      protocol: HTTPS
      port: 443
      hostname: loja.quitanda.example
      allowedRoutes:
        namespaces:
          from: All
```

```yaml rota.yaml
apiVersion: gateway.networking.k8s.io/v1
kind: HTTPRoute
metadata:
  name: api
  namespace: loja
spec:
  parentRefs:
    - name: quitanda
      namespace: plataforma
  hostnames: ["loja.quitanda.example"]
  rules:
    - matches:
        - path: { type: PathPrefix, value: /api }
      backendRefs:
        - { name: api, port: 80, weight: 90 }
        - { name: api-nova, port: 80, weight: 10 }
```

A divisão 90/10 é parte do padrão, sem anotação. Um objeto `TargetGroupConfiguration`, por serviço, define `targetType: ip` e o teste de saúde.

| | Ingress | Gateway API |
| --- | --- | --- |
| Opções da AWS | Em anotações, texto livre | Em objetos com campos conferidos |
| Dividir tráfego por peso | Anotação comprida | No padrão |
| Times separados | Todos mexem no mesmo tipo de objeto | Entrada de um, rotas de outros |
| Instalação | Nada a mais | Os tipos da Gateway API e os da AWS |
| Certificado no `certificateRefs` | Não se aplica | **Não aceito**. Use o ACM |

Para projeto novo, a Gateway API é a aposta segura. Ingress em uso não tem pressa. Quem ainda roda o antigo `ingress-nginx`, aposentado em 2026, tem um guia em [migrar do ingress-nginx](/conceitos/migrar-do-ingress-nginx).

## O ADDRESS vazio

Dez minutos depois, o `kubectl get ingress -n loja` ainda mostra a coluna `ADDRESS` em branco. O motivo está nos eventos: `kubectl describe ingress loja -n loja`.

| Evento | O que falta |
| --- | --- |
| Nenhum evento | O controlador não está instalado, ou a `ingressClassName` é outra |
| `couldn't auto-discover subnets` | As etiquetas nas sub-redes |
| Acesso negado em uma ação de `elasticloadbalancing` | A permissão do controlador |
| `no certificate found for host` | Certificado no ACM, na **mesma região** |

As etiquetas dizem ao controlador onde pôr cada balanceador. As públicas levam uma, e as privadas, outra:

```bash etiquetas.sh
set -- $(aws ec2 describe-subnets --query 'sort_by(Subnets,&CidrBlock)[].SubnetId' --output text)
aws ec2 create-tags --resources $1 $2 --tags Key=kubernetes.io/role/elb,Value=1
aws ec2 create-tags --resources $3 --tags Key=kubernetes.io/role/internal-elb,Value=1

aws ec2 describe-subnets --filters Name=tag-key,Values=kubernetes.io/role/elb \
  --query 'Subnets[].AvailabilityZone' --output text
```

```text As zonas que o controlador vai encontrar
sa-east-1a	sa-east-1b
```

O ALB exige sub-redes em pelo menos **duas** zonas.

## Erros 502 na publicação

O pod velho morre antes de o ALB saber. Por alguns segundos, clientes recebem 502. São duas correções juntas:

```bash
kubectl label namespace loja elbv2.k8s.aws/pod-readiness-gate-inject=enabled
```

```yaml esperar.yaml
lifecycle:
  preStop:
    sleep:
      seconds: 20
```

A primeira faz a publicação esperar o ALB **aprovar** o pod novo antes de tirar o velho. A segunda segura o velho enquanto o ALB o retira da lista. O `terminationGracePeriodSeconds` precisa ser maior que essa espera. Veja [encerramento do pod](/conceitos/encerramento-do-pod).

## Quanto custa não agrupar

```text Vinte aplicações, vinte balanceadores
Application Load Balancer, ligado  14.600 horas  US$    496,40
Endereço IPv4 público              43.800 horas  US$    219,00
--------------------------------------------------------------
Total do mês                                     US$    715,40
```

```text As mesmas vinte, em um grupo
Application Load Balancer, ligado    730 horas  US$     24,82
Endereço IPv4 público              2.190 horas  US$     10,95
-------------------------------------------------------------
Total do mês                                    US$     35,77
```

Preços de São Paulo em 1º de janeiro de 2027, sem o uso. O grupo tem um porém: um Ingress mal escrito afeta o balanceador de **todos**. Separe produção de teste, e o público do interno.

> [!nao] Não edite no console
>
> O controlador compara o balanceador com o YAML o tempo todo. Uma regra criada à mão some na próxima passada.

> [!atencao] Apague o Ingress antes do cluster
>
> Quem apaga o balanceador é o controlador. Apagando primeiro o cluster, o ALB fica órfão, cobrando, e ainda impede que a VPC seja removida.
