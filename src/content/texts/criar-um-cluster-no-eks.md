> [!definicao]
>
> O **EKS** é o **Kubernetes** com a parte mais delicada cuidada pela AWS. O [Kubernetes](/conceitos/o-que-e-kubernetes) organiza contêineres em muitas máquinas, e tem um cérebro, o **plano de controle**. No EKS, esse cérebro é da AWS: ela o mantém de pé em três zonas, guarda cópias e aplica correções.

> [!analogia] A torre de controle
>
> Um aeroporto pequeno quer operar voos. Montar a própria **torre** exige radar, turnos de 24 horas e sala reserva. Ele contrata a torre pronta. Os **aviões**, as cargas e os passageiros continuam por conta dele. E o aluguel da torre é o mesmo com um voo por dia ou com cem.

```animacao
torre-de-controle-aws
```

Esta trilha mostra a parte **AWS** do assunto. Pods, deployments e serviços estão na [trilha de Kubernetes](/conceitos/pods-e-deployments).

## Quem cuida do quê

| Parte | AWS | Você |
| --- | --- | --- |
| API do Kubernetes e o banco dela (etcd) | Sim | |
| Correções do plano de controle | Sim | |
| **Quando** mudar de versão | | Sim, com prazo |
| Nós, que são as máquinas | No [Auto Mode](/conceitos/node-groups-fargate-e-auto-mode) | Nos outros modos |
| Rede, sub-redes e quantidade de IPs | | Sim |
| Os seus programas e as permissões deles | | Sim |

## Criar

O jeito declarado, com a ferramenta `eksctl`. Este arquivo pede um cluster com **Auto Mode**, em que a AWS também cuida dos nós:

```yaml cluster.yaml
apiVersion: eksctl.io/v1alpha5
kind: ClusterConfig

metadata:
  name: quitanda
  region: sa-east-1
  version: "1.37"

autoModeConfig:
  enabled: true

accessConfig:
  authenticationMode: API

cloudWatch:
  clusterLogging:
    enableTypes: ["audit", "authenticator"]
```

```bash
eksctl create cluster -f cluster.yaml
aws eks update-kubeconfig --name quitanda --region sa-east-1
kubectl get nodes
```

A criação leva uns dez minutos, porque inclui VPC, papéis e o plano de controle em três zonas. O segundo comando ensina o `kubectl` a falar com ele. O terceiro responde `No resources found`, e está certo: no Auto Mode, o nó nasce quando surge o primeiro pod.

Por API, a criação é esta. O emulador responde com o cadastro, na hora:

```bash criar.sh
REDES=$(aws ec2 describe-subnets --query 'Subnets[].SubnetId' --output text | tr '\t' ',')
aws eks create-cluster --name quitanda --kubernetes-version 1.37 \
  --role-arn arn:aws:iam::123456789012:role/quitanda-eks \
  --resources-vpc-config subnetIds=$REDES >/dev/null
aws eks describe-cluster --name quitanda \
  --query 'cluster.[name,version,status]' --output text
```

```text saída
quitanda	1.37	ACTIVE
```

Na AWS, o estado fica em `CREATING` por minutos. Não há Kubernetes rodando no [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack): para aprender os comandos do `kubectl` sem gastar, use um [cluster local](/conceitos/laboratorios-de-kubernetes).

## Quanto custa vazio

Só o plano de controle, e o mesmo em uma versão antiga:

```text Versão em suporte padrão
EKS, cluster  730 horas  US$     73,00
--------------------------------------
Total do mês             US$     73,00
```

```text Versão em suporte estendido
EKS, cluster                         730 horas  US$     73,00
EKS, adicional do suporte estendido  730 horas  US$    365,00
-------------------------------------------------------------
Total do mês                                    US$    438,00
```

Um cluster para o time de testes, outro para homologação e outro para produção já são três vezes isso, antes de qualquer máquina. Preços de 1º de janeiro de 2027.

## O relógio das versões

Cada versão do Kubernetes tem **14 meses** de suporte padrão no EKS, e mais 12 de estendido.

| Versão | Fim do suporte padrão | Fim do estendido |
| --- | --- | --- |
| 1.37 | 1º/12/2027 | 1º/12/2028 |
| 1.36 | 2/8/2027 | 2/8/2028 |
| 1.35 | 27/3/2027 | 27/3/2028 |
| 1.34 | 2/12/2026, já passou | 2/12/2027 |

Passou do fim do estendido, a AWS **atualiza sozinha**, no dia dela. Quem não quer pagar o estendido por distração cria o cluster com a política de suporte `STANDARD`: aí a atualização automática vem no fim do suporte padrão. O procedimento tranquilo está em [atualizar sem parar](/conceitos/atualizar-o-cluster-sem-parar-no-eks).

## Quem entra

```text O erro de quase todo segundo usuário
error: You must be logged in to the server (the server has asked for the client to provide credentials)
```

A sua permissão na AWS é uma coisa, e a permissão dentro do Kubernetes é outra. Quem criou o cluster entra como administrador. Os outros precisam de uma **access entry**:

```bash acesso.sh
aws eks create-access-entry --cluster-name quitanda \
  --principal-arn arn:aws:iam::123456789012:role/time-da-loja

aws eks associate-access-policy --cluster-name quitanda \
  --principal-arn arn:aws:iam::123456789012:role/time-da-loja \
  --policy-arn arn:aws:eks::aws:cluster-access-policy/AmazonEKSEditPolicy \
  --access-scope type=namespace,namespaces=loja
```

O time da loja edita o que está no [namespace](/conceitos/namespaces-do-kubernetes) `loja`, e mais nada. Textos antigos mandam editar o `aws-auth`, um arquivo dentro do cluster. Um espaço errado nele trancava todo mundo do lado de fora. Use as access entries.

## Três decisões difíceis de mudar

```ramos
Antes de apertar o botão
Quantos IPs as sub-redes têm? -> Cada pod gasta um. Use redes grandes, de pelo menos /20
A API do cluster fica pública? -> Privada, ou pública só para os seus endereços
Um cluster ou vários? -> Um por ambiente. Times se separam por namespace
```

## Precisa mesmo?

O EKS entrega o Kubernetes inteiro, com o que ele tem de bom e de trabalhoso. Uma API e um site, mantidos por três pessoas, vivem melhor no [ECS](/conceitos/cluster-task-definition-e-service-no-ecs). Os motivos que justificam: o time já sabe Kubernetes, há ferramentas que só existem nele, ou o mesmo sistema precisa rodar fora da AWS. A comparação está em [qual usar](/conceitos/ecs-eks-lambda-ou-ec2-qual-usar).

> [!nao] Apague na ordem certa
>
> Antes de destruir o cluster, apague os serviços do tipo `LoadBalancer` e os ingressos. Os balanceadores foram criados pelo Kubernetes, e sobram cobrando se ele sumir primeiro.

> [!atencao] Cluster de estudo custa US$ 73 por mês
>
> Mesmo sem nenhum pod. Crie, estude e apague no mesmo dia, com um [alerta de custo](/conceitos/alertas-de-custo-com-aws-budgets) ligado.
