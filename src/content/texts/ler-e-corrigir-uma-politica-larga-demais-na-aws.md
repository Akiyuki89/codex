> [!definicao]
>
> Uma política é **larga demais** quando permite mais do que o programa usa. O sintoma clássico é `"Action": "*"`, escrito em uma sexta-feira para "fazer funcionar". Corrigir é um trabalho de **leitura**: descobrir o que é usado, escrever só isso e trocar sem derrubar nada.

> [!analogia] A faxina do molho de chaves
>
> O entregador ganhou uma cópia do molho inteiro no primeiro dia, na pressa. Hoje ele abre **o portão** e **o armário das caixas**. A Jandira não confisca tudo de manhã: observa por uns dias, faz as duas cópias, testa as duas portas **com ele ao lado** e só então recolhe o molho.

```animacao
recolher-o-molho-aws
```

## O ponto de partida

A função que fecha pedidos da quitanda roda com isto:

```json larga.json
{
  "Version": "2012-10-17",
  "Statement": [
    { "Effect": "Allow", "Action": ["s3:*", "dynamodb:*", "sqs:*", "iam:*"], "Resource": "*" }
  ]
}
```

E o código faz três coisas: **lê** um pedido no DynamoDB, **grava** o recibo no S3 e **manda** um aviso na fila.

## Passo 1: o tamanho do buraco

Um programinha conta o que a política alcança, usando a própria lista de ações que vem com o SDK:

```py alcance.py
import fnmatch, json, sys, boto3

servicos = {"s3": "s3", "dynamodb": "dynamodb", "sqs": "sqs", "iam": "iam"}
for arquivo in sys.argv[1:]:
    total = 0
    for frase in json.load(open(arquivo))["Statement"]:
        acoes = frase["Action"] if isinstance(frase["Action"], list) else [frase["Action"]]
        for padrao in acoes:
            servico, nome = padrao.split(":")
            operacoes = boto3.client(servicos[servico], region_name="sa-east-1").meta.service_model.operation_names
            total += len(fnmatch.filter(operacoes, nome))
    print(f"{arquivo:<14} {total} operações")
```

```json justa.json
{
  "Version": "2012-10-17",
  "Statement": [
    { "Sid": "LerOPedido", "Effect": "Allow", "Action": "dynamodb:GetItem",
      "Resource": "arn:aws:dynamodb:sa-east-1:123456789012:table/quitanda-pedidos" },
    { "Sid": "GravarORecibo", "Effect": "Allow", "Action": "s3:PutObject",
      "Resource": "arn:aws:s3:::quitanda-recibos/*" },
    { "Sid": "AvisarAEntrega", "Effect": "Allow", "Action": "sqs:SendMessage",
      "Resource": "arn:aws:sqs:sa-east-1:123456789012:quitanda-entregas" }
  ]
}
```

```bash
python3 alcance.py larga.json justa.json
```

```text saída
larga.json     414 operações
justa.json     3 operações
```

Os nomes do SDK e os das permissões não batem em cem por cento dos casos, então leia como ordem de grandeza. De centenas para três.

## Passo 2: o que assusta primeiro

Nem todo excesso pesa igual. Ataque nesta ordem:

| Permissão larga | O que ela entrega |
| --- | --- |
| `iam:*`, ou `iam:PassRole` em `*` | A conta inteira, em um ou dois passos |
| `sts:AssumeRole` em `*` | Todo papel que confia na conta |
| `secretsmanager:GetSecretValue` em `*` | Todas as senhas |
| `kms:Decrypt` em `*` | Abre o que os outros guardaram |
| `s3:*` em `*` | Ler e **apagar** qualquer bucket |
| `lambda:UpdateFunctionCode` em `*` | Trocar o código de uma função que tem mais poder |

Na política de cima, `iam:*` sai **hoje**. O programa nem usa.

## Passo 3: descobrir o que é usado

**Três fontes, da mais certa para a menos**

```fluxo
O código | Procure as chamadas do SDK
O último uso | iam get-service-last-accessed-details, por papel
O registro | CloudTrail, e a política gerada pelo Access Analyzer
```

O [CloudTrail](/conceitos/quem-fez-o-que-na-conta-no-cloudtrail) grava por padrão as ações de **administração**. Leitura de objeto do S3 e de item do DynamoDB são eventos de **dados**, pagos à parte e desligados de início. Sem eles, uma política montada só pelo registro sai faltando o principal.

## Passo 4: trocar sem derrubar

Uma política gerenciada guarda até cinco versões, e a volta é um comando:

```bash
ARN=$(aws iam create-policy --policy-name fecha-pedido --policy-document file://larga.json --query Policy.Arn --output text)
aws iam create-policy-version --policy-arn $ARN --policy-document file://justa.json --set-as-default \
  --query 'PolicyVersion.VersionId' --output text
aws iam list-policy-versions --policy-arn $ARN --query 'Versions[].[VersionId,IsDefaultVersion]' --output text
```

```text saída
v2
v1	False
v2	True
```

Se a entrega quebrar, `aws iam set-default-policy-version --version-id v1` devolve a anterior. Saída do [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack).

Ponha um [alarme](/conceitos/alarmes-do-cloudwatch) nos erros da função antes de trocar, e escolha um dia em que o fechamento do mês **não** vá rodar. Tarefa mensal é a que sempre aparece depois.

## Sinais para procurar nas outras políticas

- `"Resource": "*"` em ação que aceita recurso.
- `Allow` com `NotAction` ou `NotResource`.
- Política de confiança com `"Principal": {"AWS": "*"}`.
- `AdministratorAccess` em papel de programa.
- `PowerUserAccess`, que parece menor, e ainda apaga bancos.

> [!nao] Leitura também é risco
>
> `ReadOnlyAccess` lê o conteúdo dos buckets e das tabelas, e não só os nomes. Para quem só olha a configuração, existe `ViewOnlyAccess`.

> [!atencao] Estreita demais também custa
>
> Uma política que quebra toda semana ensina a equipe a pedir `*`. Deixe o papel do ambiente de testes mais folgado, e aperte no caminho para a produção.
