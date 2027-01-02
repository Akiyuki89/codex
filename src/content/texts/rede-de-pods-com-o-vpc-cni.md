> [!definicao]
>
> No Kubernetes, todo [pod](/conceitos/pods) tem um IP. Em muitos clusters, é um endereço que só existe ali dentro, traduzido na saída. No EKS, o **VPC CNI** faz diferente: o pod recebe um IP **da própria VPC**, igual ao de uma máquina. O banco, o balanceador e o firewall enxergam o pod sem tradutor.

> [!analogia] O número do apartamento
>
> Em um condomínio antigo, as cartas chegavam à portaria, e o porteiro sabia quem morava em cada porta. No novo, cada apartamento tem o **próprio número na rua**, e o carteiro vai direto. É melhor, até a rua ficar sem números. E o construtor ainda reserva dez números por prédio, "para quando vier mais gente". Três prédios quase vazios já gastaram trinta.

```animacao
numero-do-apartamento-aws
```

## Como funciona

```arvore
nó-m8g.large
├── placa-1 # 10 IPs: 1 da placa, 9 para pods
├── placa-2 # mais 9 para pods
├── placa-3 # mais 9 para pods
└── aws-node # o DaemonSet que pede placas e entrega IPs
```

Uma máquina EC2 aceita um número fixo de [placas de rede](/conceitos/interfaces-de-rede-eni-na-aws) e de IPs por placa. O programa `aws-node`, em todo nó, pede IPs à AWS e os distribui. Daí sai a conta:

```text O que cada máquina aceita: placas, IPs por placa, vCPUs
m8g.4xlarge	8	30	16
m8g.large	3	10	2
t4g.small	3	4	2
```

```py pods.py
maquinas = {"t4g.small": (3, 4, 2), "m8g.large": (3, 10, 2), "m8g.4xlarge": (8, 30, 16)}
print("              um a um   em blocos de 16")
for nome, (placas, ips, vcpus) in maquinas.items():
    teto = 110 if vcpus < 30 else 250
    um_a_um = placas * (ips - 1) + 2
    blocos = placas * (ips - 1) * 16 + 2
    print(f"{nome:<12}{min(um_a_um, teto):>9}{min(blocos, teto):>18}")
```

```text Pods por nó
              um a um   em blocos de 16
t4g.small          11               110
m8g.large          29               110
m8g.4xlarge       110               110
```

O `+ 2` são pods de sistema que usam o IP do próprio nó. Quando o limite chega, o pod novo fica `Pending` com `Too many pods`, mesmo com CPU e memória sobrando. Os tetos de 110 e 250 são os que o EKS aplica em [node groups gerenciados](/conceitos/node-groups-fargate-e-auto-mode).

## A sub-rede que acabou

```text No describe do pod
Failed to create pod sandbox: … plugin type="aws-cni" name="aws-cni" failed (add):
add cmd: failed to assign an IP address to container
```

A causa quase sempre é a **reserva**. Por padrão, cada nó mantém uma placa inteira pronta, para o próximo pod ligar rápido. Vinte nós com cinco pods cada:

```py gasto.py
import ipaddress
rede = ipaddress.ip_network("10.0.1.0/24")
livres = rede.num_addresses - 5                       # a AWS fica com cinco
nos, pods, por_placa = 20, 5, 10
com_reserva = nos * por_placa * 2                     # a placa em uso e a de reserva
minimo = nos * (1 + pods + 2)                         # WARM_IP_TARGET=2
print(f"{rede}: {livres} endereços")
print(f"padrão:             {com_reserva} gastos para {nos * pods} pods")
print(f"WARM_IP_TARGET=2:   {minimo} gastos")
```

O resultado:

```text saída
10.0.1.0/24: 251 endereços
padrão:             400 gastos para 100 pods
WARM_IP_TARGET=2:   160 gastos
```

Uma [sub-rede](/conceitos/sub-redes-publicas-e-privadas-na-aws) `/24` não aguenta vinte nós quase vazios. O balanceador, os endpoints e o plano de controle também tiram IPs dali. Veja quanto resta:

```bash
aws ec2 describe-subnets --query 'Subnets[].[SubnetId,CidrBlock,AvailableIpAddressCount]' --output table
```

## As saídas

```ramos
Os IPs estão acabando
Cluster ainda não existe -> Sub-redes /19 ou /20 para os pods. É de graça
Nós quase vazios -> WARM_IP_TARGET e MINIMUM_IP_TARGET
Poucos pods por máquina -> Blocos de 16 endereços, a prefix delegation
A VPC inteira está pequena -> Uma segunda faixa, 100.64.0.0/10, só para pods
Cluster novo, e tudo fala IPv6 -> Cluster em IPv6
```

Os ajustes são variáveis do `aws-node`:

```json vpc-cni.json
{
  "env": {
    "ENABLE_PREFIX_DELEGATION": "true",
    "WARM_PREFIX_TARGET": "1"
  },
  "enableNetworkPolicy": "true"
}
```

```bash
aws eks update-addon --cluster-name quitanda --addon-name vpc-cni \
  --configuration-values file://vpc-cni.json --resolve-conflicts PRESERVE
```

Com **prefix delegation**, cada vaga da placa recebe um bloco `/28`, de 16 IPs, em vez de um. Duas advertências. O bloco precisa estar **inteiro** livre, e em sub-rede muito usada surge `InsufficientCidrBlocks`, mesmo com IPs soltos. E o número máximo de pods é lido quando o nó nasce: troque os nós depois da mudança.

`WARM_IP_TARGET` muito baixo tem outro preço: a cada pod, uma chamada à API do EC2. Em cluster agitado, a AWS passa a recusar chamadas, e os pods demoram a ligar.

## No Auto Mode

O [Auto Mode](/conceitos/node-groups-fargate-e-auto-mode) cuida disso sozinho. Já usa blocos de 16, e **não deixa** ajustar as reservas. O que continua sendo seu é o tamanho das sub-redes.

## Quem fala com quem

O IP próprio permite duas barreiras diferentes:

| | Network Policy | Security group por pod |
| --- | --- | --- |
| Fala a língua de | Kubernetes: rótulos e namespaces | AWS |
| Protege | Pod de pod | Pod de banco, cache, outra conta |
| Onde se liga | `enableNetworkPolicy` no add-on | `SecurityGroupPolicy`, em máquinas que aceitam |

Sem nenhuma, qualquer pod fala com qualquer pod. Esta regra fecha um namespace, e só deixa entrar quem vem da API:

```yaml so-a-api.yaml
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: so-a-api
  namespace: estoque
spec:
  podSelector: {}
  policyTypes: [Ingress]
  ingress:
    - from:
        - namespaceSelector:
            matchLabels:
              kubernetes.io/metadata.name: api
      ports:
        - protocol: TCP
          port: 8080
```

Sem o agente ligado no add-on, o Kubernetes **aceita** a regra e não aplica nada. Teste com um pod que deveria ser barrado. As bases estão em [rede do Kubernetes](/conceitos/rede-do-kubernetes).

## O custo escondido

O VPC CNI não tem preço. O tráfego tem. Dois pods em zonas diferentes pagam nos dois sentidos:

```text 2 TB por mês entre zonas
Tráfego entre AZs (cada sentido)  4.000 GB  US$     40,00
---------------------------------------------------------
Total do mês                                US$     40,00
```

Com `trafficDistribution: PreferClose` no Service, o Kubernetes prefere a cópia da mesma zona. Preços de 1º de janeiro de 2027.

> [!nao] Atualize o add-on
>
> O VPC CNI tem versão própria e não sobe com o cluster. Uma versão muito antiga é causa comum de pods sem rede depois de uma [atualização](/conceitos/atualizar-o-cluster-sem-parar-no-eks).

> [!atencao] A sub-rede não cresce
>
> Não é possível aumentar uma sub-rede que já existe. Errar para mais não custa nada, e errar para menos custa criar outras e mudar os nós. Planeje para o número de pods do dia de maior movimento, com folga para a troca de versão.
