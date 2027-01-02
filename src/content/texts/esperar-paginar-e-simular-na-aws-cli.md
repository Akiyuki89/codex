> [!definicao]
>
> Muitas ordens na AWS voltam **antes** de o trabalho terminar. Listas grandes chegam em pedaços. E alguns comandos não têm volta. A CLI tem uma resposta para cada caso: **`wait`** espera, a **paginação** junta os pedaços e o **ensaio** mostra o que aconteceria.

> [!analogia] A senha do cartório
>
> Você entrega o papel, recebe a senha 48 e **espera o painel chamar**. Ir ao balcão a cada minuto perguntar "já está?" atrapalha todo mundo. Sair andando para o banco sem o documento também não adianta. Espera certa: olhar o painel de tempos em tempos, com uma hora para desistir.

```animacao
senha-do-cartorio-aws
```

## Esperar

`run-instances` responde em um segundo, e a máquina leva mais tempo para ligar. O comando seguinte, que precisa dela, falha. O conserto é uma linha no meio:

```bash criar.sh
set -euo pipefail

id=$(aws ec2 run-instances --image-id "$AMI" --instance-type t4g.small \
       --query 'Instances[0].InstanceId' --output text)

aws ec2 wait instance-running --instance-ids "$id"
aws ec2 describe-instances --instance-ids "$id" \
  --query 'Reservations[0].Instances[0].State.Name' --output text
```

```text saída
running
```

(Em um [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack) a máquina "liga" na hora. Na AWS, o `wait` segura de verdade.)

Por dentro, ele pergunta de tempos em tempos e tem um limite. Os números estão dentro da própria ferramenta:

```text quanto cada espera aguenta
ec2 instance-running                    a cada 15 s,  40 vezes =  10.0 min
ec2 instance-status-ok                  a cada 15 s,  40 vezes =  10.0 min
rds db-instance-available               a cada 30 s,  60 vezes =  30.0 min
dynamodb table-exists                   a cada 20 s,  25 vezes =   8.3 min
s3 object-exists                        a cada  5 s,  20 vezes =   1.7 min
cloudformation stack-create-complete    a cada 30 s, 120 vezes =  60.0 min
```

Se o tempo acaba, o comando sai com o código **255** e a mensagem `Max attempts exceeded`. O recurso pode **ainda** estar a caminho: confira o estado antes de recomeçar. Há uma diferença: `instance-running` é "ligou", e `instance-status-ok` é "ligou e passou nas verificações".

## Paginar

Um serviço não devolve dez mil itens de uma vez. Ele manda uma página e um **bilhete** (o *token*) para pedir a próxima. A CLI faz isso sozinha:

```bash
echo "todas:";        aws sqs list-queues --query 'length(QueueUrls)'
echo "de 2 em 2:";    aws sqs list-queues --page-size 2 --query 'length(QueueUrls)'
echo "só 3 na tela:"; aws sqs list-queues --max-items 3 --query 'length(QueueUrls)'
```

```text saída
todas:
7
de 2 em 2:
7
só 3 na tela:
3
```

| Opção | O que muda |
|---|---|
| nenhuma | busca todas as páginas |
| `--page-size 100` | páginas menores, **mais** pedidos, o mesmo resultado. Serve contra tempo esgotado |
| `--max-items 20` | para de mostrar em 20 e devolve um `NextToken` |
| `--starting-token …` | continua de onde parou |
| `--no-paginate` | faz **um** pedido só. Traz a primeira página e pode esconder o resto |

O `--no-paginate` é fonte de susto: no S3, um balde com 3.500 objetos parece ter 1.000.

Existe ainda outra "página", a da **tela**: resposta longa abre em um leitor que espera a tecla `q`. Em roteiro, desligue com `--no-cli-pager` ou `export AWS_PAGER=""`.

## Ensaiar

O EC2 aceita `--dry-run`. Ele confere a permissão e os parâmetros e para antes de fazer:

```bash
id=$(aws ec2 describe-instances --query 'Reservations[0].Instances[0].InstanceId' --output text)
aws ec2 terminate-instances --instance-ids "$id" --dry-run
```

```text saída

aws: [ERROR]: An error occurred (DryRunOperation) when calling the TerminateInstances operation: Request would have succeeded, but DryRun flag is set.
```

Leia com calma: o ensaio que **dá certo** aparece como erro, com `Request would have succeeded`. Sem permissão, viria `UnauthorizedOperation`.

No S3, os comandos de cópia têm a própria opção, escrita **sem hífen**:

```bash
aws s3 rm s3://quitanda-notas --recursive --exclude '*' --include '2025/*' --dryrun
```

```text saída
(dryrun) delete: s3://quitanda-notas/2025/n1.txt
```

A maioria dos serviços **não** tem ensaio. Nesses, liste antes com o mesmo filtro que vai usar para apagar. Para infraestrutura, o ensaio é o [change set](/conceitos/change-sets-drift-e-volta-atras-no-cloudformation) ou o `terraform plan`.

## O pedido em arquivo

Comando com vinte opções não se digita. A CLI escreve o modelo, você preenche e manda:

```bash
aws dynamodb create-table --generate-cli-skeleton yaml-input | head -4
```

```text saída
AttributeDefinitions:  # An array of attributes that describe the key schema for the table and indexes.
- AttributeName: ''  # [REQUIRED] A name for the attribute.
  AttributeType: S # [REQUIRED] The data type for the attribute, where. Valid values are: S, N, B.
TableName: '' # [REQUIRED] The name of the table to create.
```

Depois: `aws dynamodb create-table --cli-input-yaml file://tabela.yaml`. O arquivo vai para o Git, e a tabela do próximo mês sai igual.

## Um roteiro que para na hora certa

**A ordem que evita estrago**

```fluxo
set -euo pipefail | o roteiro para no primeiro erro
get-caller-identity | confere se a conta é a esperada
Listar e contar | quantos itens serão mexidos
Ensaio ou pergunta | uma pessoa confirma
Executar | uma ordem por vez
wait | espera ficar pronto
```

## Quando não usar a CLI

Passou de umas cinquenta linhas, com repetição e tratamento de erro? Escreva em [Python](/conceitos/sdk-para-python-boto3-na-aws) ou [JavaScript](/conceitos/sdk-para-javascript-na-aws). Está **criando** coisas que vão durar? Use [CloudFormation](/conceitos/aws-cloudformation), CDK ou Terraform, que sabem o que já existe. Um roteiro rodado duas vezes cria duas coisas.

> [!atencao] sleep 30
>
> Trocar o `wait` por uma pausa fixa funciona na terça e falha na sexta, quando a AWS demora 40 segundos. E quando ela leva 5, você perdeu 25. Pausa fixa é palpite. Pergunte o estado.
