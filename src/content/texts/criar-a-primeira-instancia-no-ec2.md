> [!definicao]
>
> O **EC2** (*Elastic Compute Cloud*) aluga **instâncias**, que são computadores virtuais. Em segundos você tem um Linux ou Windows funcionando, paga enquanto ele fica ligado e devolve quando quiser. Muitos outros serviços da AWS rodam em cima dele.

> [!analogia] O contrato do galpão
>
> Para alugar um galpão, você responde a um formulário: que tamanho, em que rua, quem passa pela portaria, quem tem a chave, quanto de prateleira. Cada resposta muda o preço ou a segurança. Assinar sem ler dá um galpão com o portão aberto.

```animacao
contrato-do-galpao-aws
```

O [primeiro servidor](/conceitos/o-primeiro-servidor-no-ar-na-aws) desta trilha foi criado pelo console. Aqui fazemos pela linha de comando, para enxergar cada peça.

## As seis decisões

| Peça | Pergunta | Nossa resposta |
| --- | --- | --- |
| [AMI](/conceitos/amis-da-aws) | O que já vem instalado? | Amazon Linux 2023, versão ARM |
| [Tipo](/conceitos/familias-e-tamanhos-do-ec2) | Quanto de processador e memória? | `t4g.small`: 2 vCPUs e 2 GB |
| [Sub-rede](/conceitos/sub-redes-publicas-e-privadas-na-aws) | Em que prédio e em que rede? | A sub-rede padrão da zona A |
| [Security group](/conceitos/security-groups-e-network-acls-na-aws) | Quem pode falar com ela? | Todos, na porta 443, e mais nada |
| [Papel](/conceitos/papeis-para-ec2-ecs-e-lambda) | O que ela pode fazer na AWS? | Ser administrada pelo Systems Manager |
| Disco | Quanto guardar? | 20 GB, cifrado |

## Antes: firewall e papel

O *security group* é um firewall que nasce fechado para quem chega. Abrimos uma porta:

```bash
SG=$(aws ec2 create-security-group --group-name quitanda-web \
  --description "Site da quitanda" --query GroupId --output text)

aws ec2 authorize-security-group-ingress --group-id $SG \
  --protocol tcp --port 443 --cidr 0.0.0.0/0 \
  --query 'SecurityGroupRules[0].[IpProtocol,FromPort,CidrIpv4]' --output text
```

```text saída
tcp	443	0.0.0.0/0
```

O papel é criado no IAM e entregue à máquina dentro de um **instance profile**, que é o envelope do papel:

```bash papel.sh
aws iam create-role --role-name quitanda-web --query Role.Arn --output text \
  --assume-role-policy-document '{"Version":"2012-10-17","Statement":[{"Effect":"Allow",
    "Principal":{"Service":"ec2.amazonaws.com"},"Action":"sts:AssumeRole"}]}'
aws iam attach-role-policy --role-name quitanda-web \
  --policy-arn arn:aws:iam::aws:policy/AmazonSSMManagedInstanceCore
aws iam create-instance-profile --instance-profile-name quitanda-web >/dev/null
aws iam add-role-to-instance-profile --instance-profile-name quitanda-web --role-name quitanda-web
```

```text saída
arn:aws:iam::123456789012:role/quitanda-web
```

## Ligar

```bash criar.sh
AMI=$(aws ssm get-parameter --query Parameter.Value --output text --name \
  /aws/service/ami-amazon-linux-latest/al2023-ami-kernel-default-arm64)

aws ec2 run-instances \
  --image-id $AMI \
  --instance-type t4g.small \
  --security-groups quitanda-web \
  --iam-instance-profile Name=quitanda-web \
  --metadata-options HttpTokens=required \
  --block-device-mappings '[{"DeviceName":"/dev/xvda",
      "Ebs":{"VolumeSize":20,"VolumeType":"gp3","Encrypted":true}}]' \
  --tag-specifications 'ResourceType=instance,Tags=[{Key=Name,Value=quitanda-web}]' \
  --query 'Instances[0].[InstanceId,InstanceType,State.Name]' --output text

aws ec2 wait instance-running --filters Name=tag:Name,Values=quitanda-web
aws ec2 describe-instances --filters Name=tag:Name,Values=quitanda-web --output table \
  --query 'Reservations[].Instances[].{estado:State.Name,zona:Placement.AvailabilityZone,tipo:InstanceType}'
```

```text saída
i-44aac8c1db0743f5b	t4g.small	pending
----------------------------------------
|           DescribeInstances          |
+---------+-------------+--------------+
| estado  |    tipo     |    zona      |
+---------+-------------+--------------+
|  running|  t4g.small  |  sa-east-1a  |
+---------+-------------+--------------+
```

As saídas vêm de um [emulador local](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack): ele guarda o cadastro, e nenhum computador ligou. Na AWS, os códigos mudam e a passagem de `pending` a `running` leva alguns segundos.

Duas linhas merecem atenção. O número da AMI veio de um **parâmetro público** da AWS, que sempre aponta para a versão mais nova. E `HttpTokens=required` fecha uma porta explicada em [IMDSv2](/conceitos/metadados-da-instancia-imdsv2-no-ec2).

## O que acontece por dentro

**Do comando ao Linux ligado**

```fluxo
Conferir | permissão, cota de vCPUs e combinação de AMI com tipo
Escolher o lugar | um servidor físico com espaço, na zona pedida
Preparar o disco | um volume novo nasce do instantâneo da AMI
Ligar a rede | uma placa virtual recebe IP privado e firewall
Dar partida | o Linux sobe e roda o user data uma vez
Checar | duas verificações de saúde, cerca de um a dois minutos
```

Estar `running` quer dizer que a energia ligou. O seu programa pode levar mais tempo. Use `aws ec2 wait instance-status-ok` quando precisar das verificações.

## Quanto custa

```text Conta do mês
EC2 t4g.small          730 horas  US$     19,56
Disco EBS gp3              20 GB  US$      3,04
Endereço IPv4 público  730 horas  US$      3,65
-----------------------------------------------
Total do mês                      US$     26,25
```

São preços de São Paulo em 1º de janeiro de 2027. A cobrança é por segundo, com mínimo de um minuto a cada partida.

## Erros que aparecem

| Mensagem | Motivo |
| --- | --- |
| `VcpuLimitExceeded` | A [cota](/conceitos/o-que-sao-as-cotas-na-aws) de vCPUs da conta acabou. Conta nova começa baixa |
| `InsufficientInstanceCapacity` | Aquela zona não tem esse tipo agora. Tente outra zona ou outro tipo |
| `InvalidParameterValue`, citando arquitetura | AMI x86 com tipo ARM, ou o contrário |
| `UnauthorizedOperation` em `iam:PassRole` | Você não pode [entregar aquele papel](/conceitos/iam-passrole-a-permissao-que-pouca-gente-entende) |

Para ensaiar a permissão sem criar nada, existe `--dry-run`:

```bash
aws ec2 run-instances --dry-run --image-id ami-0cc5bea3879210a2b --instance-type t4g.small
```

```text saída

aws: [ERROR]: An error occurred (DryRunOperation) when calling the RunInstances operation: Request would have succeeded, but DryRun flag is set.
```

Parece erro, e é o resultado bom: "teria dado certo".

> [!nao] Uma máquina sozinha é frágil
>
> Instância falha, e o prédio também. O passo seguinte é não criar máquina à mão: um [modelo de lançamento](/conceitos/launch-template-no-auto-scaling) guarda estas respostas, e o Auto Scaling repõe a que cair.

> [!atencao] A porta 22 aberta para todos
>
> Em minutos, robôs começam a tentar senhas. Deixe o SSH fora do security group e entre pelo [Session Manager](/conceitos/conectar-com-session-manager-no-ec2).
