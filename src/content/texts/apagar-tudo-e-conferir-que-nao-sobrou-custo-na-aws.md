> [!definicao]
>
> Estudar na nuvem termina com **faxina**. Cada recurso esquecido cobra por hora, calado. Esta página mostra a ordem de apagar e como **provar** que não sobrou nada.

> [!analogia] Devolver a banca
>
> Quando a feira acaba, a Jandira não vai embora e pronto. Ela desmonta o toldo, devolve a banca, desliga o freezer e dá uma volta pelo corredor. O que fica ligado na tomada aparece **na conta de luz dela**, e não na de quem achou.

```animacao
devolver-a-banca-aws
```

## Etiquete desde o começo

Uma **etiqueta** (*tag*) é um par nome e valor colado no recurso. Se tudo o que você criou no estudo tem `projeto=estudo`, uma busca acha tudo.

```bash criar.sh
aws sqs create-queue --queue-name estudo-pedidos --tags projeto=estudo >/dev/null
aws dynamodb create-table --table-name estudo-clientes --billing-mode PAY_PER_REQUEST \
  --attribute-definitions AttributeName=id,AttributeType=S --key-schema AttributeName=id,KeyType=HASH \
  --tags Key=projeto,Value=estudo >/dev/null
aws ec2 create-volume --size 20 --availability-zone sa-east-1a \
  --tag-specifications 'ResourceType=volume,Tags=[{Key=projeto,Value=estudo}]' >/dev/null
```

```bash
aws resourcegroupstaggingapi get-resources --tag-filters Key=projeto,Values=estudo \
  --query 'ResourceTagMappingList[].ResourceARN' --output text | tr '\t' '\n' | sed 's/vol-.*/vol-0a1b…/'
```

```text saída
arn:aws:sqs:sa-east-1:123456789012:estudo-pedidos
arn:aws:dynamodb:sa-east-1:123456789012:table/estudo-clientes
arn:aws:ec2:sa-east-1:123456789012:volume/vol-0a1b…
```

Aquele volume é um disco de 20 GB que **não está ligado a máquina nenhuma**. Ninguém lembraria dele.

## A ordem

Recursos se apoiam uns nos outros, e a AWS recusa apagar o que alguém ainda usa (`DependencyViolation`). Vá de fora para dentro:

**De fora para dentro**

```fluxo
Entrada | CloudFront, balanceador, API Gateway
Quem trabalha | servidores, tarefas, funções
Dados | bancos e buckets, depois de copiar o que importa
Sobras | discos soltos, snapshots, imagens, logs
Rede | NAT Gateway, endereços IP, sub-redes, VPC
```

Se você criou com [CloudFormation](/conceitos/aws-cloudformation) ou Terraform, a ordem é problema da ferramenta: `aws cloudformation delete-stack` ou `terraform destroy`. É o melhor motivo para não criar clicando.

## Os seis esquecidos

| Quem | Por que sobra | Comando que acha |
|---|---|---|
| Disco solto | encerrou a máquina, e o segundo disco ficou | `aws ec2 describe-volumes --filters Name=status,Values=available` |
| Endereço IP parado | foi reservado e não está em uso | `aws ec2 describe-addresses --query 'Addresses[?AssociationId==null]'` |
| NAT Gateway | veio junto com a VPC do tutorial | `aws ec2 describe-nat-gateways` |
| Snapshot | o banco apagado deixou uma cópia final | `aws ec2 describe-snapshots --owner-ids self` |
| Balanceador | o cluster foi embora, e ele ficou | `aws elbv2 describe-load-balancers` |
| Logs sem prazo | guardam para sempre por padrão | `aws logs describe-log-groups --query 'logGroups[?retentionInDays==null]'` |

Dois deles, ligados por um mês, já pagam um almoço:

```text Esquecidos
NAT Gateway, ligado    730 horas  US$     67,89
Disco solto de 100 GB     100 GB  US$     15,20
Endereço IPv4 público  730 horas  US$      3,65
-----------------------------------------------
Total do mês                      US$     86,74
```

## Passar em todas as regiões

O tutorial mandou usar a Virgínia, e você usa São Paulo. Este laço procura discos soltos em todas:

```bash
for r in $(aws ec2 describe-regions --query 'Regions[].RegionName' --output text); do
  n=$(aws ec2 describe-volumes --region $r --filters Name=status,Values=available --query 'length(Volumes)')
  if [ "$n" -gt 0 ]; then echo "$r: $n disco(s) solto(s)"; fi
done
```

```text saída
sa-east-1: 1 disco(s) solto(s)
```

## A prova

1. Apague e espere dois dias.
2. Abra **Billing → Bills** e olhe o mês, serviço por serviço.
3. No [Cost Explorer](/conceitos/achar-o-que-mais-gasta-na-aws), agrupe **por dia**: a última barra precisa ser zero.

Para encerrar tudo de uma vez, feche a conta pelo root. Ela fica suspensa por 90 dias, prazo para se arrepender, e depois o conteúdo é apagado.

> [!atencao] Apagar a pilha não apaga tudo
>
> Bucket com arquivo dentro, banco com proteção contra exclusão e logs costumam **sobreviver** ao `delete-stack` e ao `destroy`. É de propósito: dado perdido não volta. Leia o que a ferramenta disse que pulou.
