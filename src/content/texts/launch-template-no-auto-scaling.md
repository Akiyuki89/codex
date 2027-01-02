> [!definicao]
>
> Um **launch template** é uma ficha com tudo o que um servidor novo precisa ter: imagem, tamanho, disco, rede e permissões. Um **Auto Scaling group** (grupo de escala automática) é quem lê essa ficha e mantém o número certo de servidores ligados, criando e apagando sem ninguém clicar.

> [!analogia] A ficha da vaga
>
> Todo sábado a quitanda contrata ajudantes por um dia. A Jandira não explica tudo de novo a cada um. Ela deixa uma **ficha da vaga** na gaveta: avental verde, entrada às 6h, caixa 2, salário tal. A agência lê a ficha e manda quantas pessoas ela pedir. Se a ficha mudar, as pessoas que já estão trabalhando continuam de avental verde.

```animacao
ficha-da-vaga-aws
```

## Por que duas peças separadas

Um servidor criado à mão tem um problema: quando ele morre, ninguém lembra como ele foi feito. Separar resolve isso.

| Peça | Responde a | Exemplo |
|---|---|---|
| Launch template | **como** é um servidor | `t4g.small`, imagem com o site dentro, disco de 20 GB |
| Auto Scaling group | **quantos** e **onde** | de 3 a 9, espalhados em três zonas |
| Política de escala | **quando** mudar o número | quando a CPU média passar de 50% |

A terceira peça é o assunto do [próximo artigo](/conceitos/politicas-de-escala-no-auto-scaling).

## Criar a ficha

```json ficha.json
{
  "ImageId": "ami-0123456789abcdef0",
  "InstanceType": "t4g.small",
  "IamInstanceProfile": { "Name": "quitanda-site" },
  "SecurityGroupIds": ["sg-0a1b2c3d4e5f60718"],
  "MetadataOptions": { "HttpTokens": "required" },
  "BlockDeviceMappings": [
    { "DeviceName": "/dev/xvda", "Ebs": { "VolumeSize": 20, "VolumeType": "gp3", "Encrypted": true } }
  ]
}
```

- **`ImageId`**: a [imagem](/conceitos/amis-da-aws) já com o site instalado. Servidor que baixa e instala tudo ao ligar demora minutos para ficar útil.
- **`IamInstanceProfile`**: o papel com as permissões do servidor. Nenhuma chave dentro da máquina.
- **`HttpTokens: required`**: liga a [versão segura dos metadados](/conceitos/metadados-da-instancia-imdsv2-no-ec2).

```bash
aws ec2 create-launch-template --launch-template-name quitanda-site \
  --version-description "primeira" --launch-template-data file://ficha.json >/dev/null

# uma versão nova: copia a 1 e troca só o tamanho
aws ec2 create-launch-template-version --launch-template-name quitanda-site \
  --source-version 1 --version-description "servidor maior" \
  --launch-template-data '{"InstanceType": "m7g.large"}' >/dev/null

aws ec2 describe-launch-template-versions --launch-template-name quitanda-site --output table \
  --query 'LaunchTemplateVersions[].{versao: VersionNumber, descricao: VersionDescription, padrao: DefaultVersion}'
```

```text saída
----------------------------------------
|    DescribeLaunchTemplateVersions    |
+----------------+----------+----------+
|    descricao   | padrao   | versao   |
+----------------+----------+----------+
|  primeira      |  True    |  1       |
|  servidor maior|  False   |  2       |
+----------------+----------+----------+
```

Criar a versão 2 não a tornou a padrão. Isso é de propósito: você cria, testa e só então promove com `modify-launch-template --default-version 2`. (A saída vem de um [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack).)

## O grupo

```bash
aws autoscaling create-auto-scaling-group \
  --auto-scaling-group-name quitanda-site \
  --launch-template 'LaunchTemplateName=quitanda-site,Version=2' \
  --min-size 3 --desired-capacity 3 --max-size 9 \
  --vpc-zone-identifier "subnet-zona-a,subnet-zona-b,subnet-zona-c" \
  --target-group-arns arn:aws:elasticloadbalancing:sa-east-1:123456789012:targetgroup/site/0123456789abcdef \
  --health-check-type ELB --health-check-grace-period 120 \
  --default-instance-warmup 90
```

Três números mandam em tudo:

- **mínimo**: nunca menos que isso, nem de madrugada;
- **desejado**: quantos devem existir **agora**; é o número que as políticas mexem;
- **máximo**: o teto, que também protege a fatura.

O grupo divide os servidores entre as sub-redes que você listou. Com três zonas e mínimo de 3, a queda de uma zona leva um terço da força, e o grupo recria os perdidos nas outras duas.

## Qual versão o grupo usa

| `Version=` | O que acontece | Quando |
|---|---|---|
| `2` | sempre a versão 2 | produção: a mudança é um ato, e fica registrada |
| `$Default` | a que você promoveu | quando várias equipes usam o mesmo template |
| `$Latest` | a última criada | teste; em produção, qualquer rascunho vira servidor no próximo pico |

## Quanto custa

O grupo e o template são de graça. Paga-se o que eles ligam:

```text três servidores o mês inteiro
EC2 t4g.small                      2.190 horas  US$     58,69
Disco EBS gp3                            60 GB  US$      9,12
Application Load Balancer, ligado    730 horas  US$     24,82
-------------------------------------------------------------
Total do mês                                    US$     92,63
```

## O que ainda se chama launch configuration

Textos antigos usam *launch configuration*, a ficha de primeira geração. Ela não tem versões e não conhece os tipos de servidor lançados depois de 2022. Contas criadas a partir de 1º de outubro de 2024 não conseguem criar uma, por nenhum caminho. Se você herdou uma, o console tem um botão que a copia para um template.

## Quando não usar

Se o seu programa roda em contêiner, quem cria e repõe cópias é o [ECS](/conceitos/escalar-e-atualizar-um-servico-no-ecs) ou o EKS, e no Fargate não existe servidor para descrever. O Auto Scaling group continua ótimo para programas instalados direto na máquina, para quem precisa de GPU e para frotas de [Spot](/conceitos/instancias-spot-na-aws).

> [!atencao] Mudei o template e nada mudou
>
> A pessoa sobe a versão 3, olha o site e vê a versão antiga. O template só vale para servidores que **ainda vão nascer**. Os ligados continuam como estavam, e o grupo vira uma mistura conforme os antigos morrem. Para trocar todos de forma controlada, use o [instance refresh](/conceitos/instance-refresh-no-auto-scaling).
