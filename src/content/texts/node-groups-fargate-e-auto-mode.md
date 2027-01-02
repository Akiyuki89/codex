> [!definicao]
>
> O [cluster do EKS](/conceitos/criar-um-cluster-no-eks) precisa de **nós**, as máquinas onde os [pods](/conceitos/pods) rodam. Há três formas de consegui-los: **Auto Mode**, em que a AWS cuida deles; **node group gerenciado**, em que você define o grupo e ela ajuda; e **Fargate**, em que cada pod ganha a própria máquina.

> [!analogia] Táxi, aluguel e motorista
>
> Para rodar pela cidade há três contratos. **Carro alugado**: você escolhe o modelo, dirige e abastece. **Carro com motorista**: diz aonde vai, e ele escolhe o carro, abastece e troca o pneu. **Táxi**: uma corrida, uma cobrança, e não dá para deixar a mala no porta-malas até amanhã.

```animacao
taxi-aluguel-e-motorista-aws
```

## Lado a lado

| | Auto Mode | Node group gerenciado | Fargate |
| --- | --- | --- | --- |
| Quem escolhe a máquina | A AWS, dentro das suas regras | Você | Não há o que escolher |
| Quem aplica correções | A AWS, com nó de no máximo 21 dias | Você pede, ela troca | A AWS |
| Entrar na máquina | Não | Sim | Não |
| DaemonSet | Sim | Sim | **Não** |
| ARM | Sim | Sim | **Não** |
| Disco EBS | Sim, incluído | Sim, com add-on | **Não** |
| Placa de vídeo | Sim | Sim | Não |
| Spot | Sim | Sim | Não |
| O que se paga | Máquina mais taxa | Máquina | Por pod |

**DaemonSet** é um programa que precisa rodar em todos os nós, como um coletor de registros. No Fargate, ele vira um contêiner extra em cada pod.

## Auto Mode

Você escreve o que **aceita**, e ele compra o que precisa. Este NodePool aceita máquinas ARM das famílias M e C, tanto normais quanto Spot:

```yaml nodepool.yaml
apiVersion: karpenter.sh/v1
kind: NodePool
metadata:
  name: loja
spec:
  template:
    spec:
      nodeClassRef:
        group: eks.amazonaws.com
        kind: NodeClass
        name: default
      requirements:
        - key: kubernetes.io/arch
          operator: In
          values: ["arm64"]
        - key: eks.amazonaws.com/instance-category
          operator: In
          values: ["m", "c"]
        - key: karpenter.sh/capacity-type
          operator: In
          values: ["spot", "on-demand"]
  limits:
    cpu: "40"
  disruption:
    consolidationPolicy: WhenEmptyOrUnderutilized
    consolidateAfter: 1m
```

O `limits` é o freio da fatura: passou de 40 vCPUs, ele para de criar. Sem isso, um erro de configuração pede cem máquinas, e recebe.

**Do pod ao nó**

```fluxo
Pod sem lugar | fica Pending, com o que precisa escrito nele
Escolha | o Auto Mode acha a máquina mais barata que serve
Nó | liga em torno de um minuto
Consolidação | sobrou espaço, ele junta os pods e apaga nós
Renovação | em até 21 dias, todo nó é trocado por um corrigido
```

Por baixo está o [Karpenter](/conceitos/karpenter), rodando do lado da AWS. Vêm prontos também a rede dos pods, o DNS, o disco EBS, o balanceador e as [permissões para pods](/conceitos/permissoes-para-pods-no-eks). Nos outros modos, cada um desses é uma peça que você instala e atualiza.

## Node group gerenciado

```bash grupo.sh
REDES=$(aws ec2 describe-subnets --query 'Subnets[].SubnetId' --output text)
aws eks create-nodegroup --cluster-name quitanda --nodegroup-name loja \
  --node-role arn:aws:iam::123456789012:role/quitanda-nos \
  --subnets $REDES \
  --instance-types m8g.large --ami-type AL2023_ARM_64_STANDARD \
  --scaling-config minSize=3,maxSize=9,desiredSize=3 \
  --update-config maxUnavailable=1 \
  --query 'nodegroup.[nodegroupName,instanceTypes[0],scalingConfig.maxSize]' --output text
```

```text saída
loja	m8g.large	9
```

O `maxSize` **não** faz o grupo crescer sozinho. Ele é só o teto. Quem aumenta a quantidade é outro programa, o [Cluster Autoscaler ou o Karpenter](/conceitos/autoescala-de-pods-e-de-nos-no-eks). A saída vem do [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack), que guarda o cadastro.

## A taxa do Auto Mode

Ele cobra a máquina normalmente e soma uma taxa por hora, por tipo. Na lista oficial de São Paulo, em 1º de janeiro de 2027:

| Tipo | Máquina por hora | Taxa por hora | Proporção |
| --- | --- | --- | --- |
| `c8g.large` | US$ 0,12218 | US$ 0,01466 | 12% |
| `m8g.large` | US$ 0,14306 | US$ 0,01717 | 12% |
| `m9g.large` | US$ 0,15594 | US$ 0,01871 | 12% |

Três `m8g.large` no mês: cerca de US$ 313 de máquina e US$ 38 de taxa. Duas coisas pesam a favor dele. A consolidação costuma apagar um nó ocioso que o grupo fixo manteria ligado. E o tempo de quem atualiza nós e add-ons tem preço.

A taxa **não** entra no desconto de Savings Plans nem de Spot: ela é calculada sobre o preço cheio.

## Fargate no EKS

```yaml perfil.yaml
apiVersion: eksctl.io/v1alpha5
kind: ClusterConfig
metadata:
  name: quitanda
  region: sa-east-1
fargateProfiles:
  - name: relatorios
    selectors:
      - namespace: relatorios
```

Pods do namespace `relatorios` vão para o Fargate. É útil para trabalhos isolados e raros. Para o resto, as limitações da tabela cansam depressa.

## Quando o pod fica Pending

```bash
kubectl describe pod NOME | tail -5
```

| No fim da descrição | O que falta |
| --- | --- |
| `0/3 nodes are available: 3 Insufficient cpu` | Espaço. Mais nós, ou pedidos menores |
| `didn't match Pod's node affinity/selector` | Nenhum nó tem a característica pedida |
| `untolerated taint` | O nó está reservado para outro uso |
| Nada sobre nós, e um pod do Fargate parado | O namespace não bate com nenhum perfil |

O [artigo sobre pods pendentes](/conceitos/pod-pending) segue daí.

```ramos
Por onde começar?
Cluster novo, time pequeno -> Auto Mode
Preciso de imagem própria ou de acesso à máquina -> Node group gerenciado
Regra que exige uma máquina por pod -> Fargate
Centenas de nós, e um time de plataforma -> Karpenter próprio, para não pagar a taxa
```

> [!nao] Dá para misturar
>
> O mesmo cluster aceita Auto Mode e um node group ao lado. É também o caminho de migração: crie o NodePool, esvazie o grupo antigo aos poucos e apague.

> [!atencao] Nó de 21 dias é uma promessa
>
> O Auto Mode troca o nó no prazo, com ou sem a sua opinião. Programa que não aceita ser reiniciado vai sofrer. Tenha duas cópias e um [PodDisruptionBudget](/conceitos/poddisruptionbudget).
