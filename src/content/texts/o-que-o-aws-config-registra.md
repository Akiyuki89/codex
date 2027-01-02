> [!definicao]
>
> O **AWS Config** guarda o **histórico de configuração** dos recursos da conta. Toda vez que um deles muda, o Config tira uma foto de como ficou. Com o álbum, dá para responder "como estava o firewall na terça às 14h?" e "quais buckets estão fora da regra agora?".

> [!analogia] As fotos da vitrine
>
> Todo fim de tarde, a Jandira fotografa a vitrine. Quando o cliente reclama que o preço era outro, ela abre a foto daquele dia. A **câmera do corredor** mostra quem mexeu. As duas se completam: uma diz **como estava**, a outra diz **quem passou**. Nenhuma das duas segura a mão de ninguém.

```animacao
fotos-da-vitrine-aws
```

## Config e CloudTrail

| | [CloudTrail](/conceitos/quem-fez-o-que-na-conta-no-cloudtrail) | Config |
| --- | --- | --- |
| Guarda | **Chamadas** | **Estados** |
| Pergunta | Quem apagou a regra? | Como a regra estava antes? |
| Unidade | Evento | *Configuration item* |
| Compara com uma regra? | Não | Sim |

Em uma investigação, vai-se do Config (o que mudou e quando) para o CloudTrail (quem foi).

## Ligar

São três peças: **o que** gravar, **onde** guardar e o botão de ligar.

```bash
aws configservice put-configuration-recorder \
  --configuration-recorder name=padrao,roleARN=arn:aws:iam::123456789012:role/quitanda-config \
  --recording-group '{"allSupported": false, "resourceTypes": ["AWS::S3::Bucket", "AWS::EC2::SecurityGroup", "AWS::IAM::Role"]}'
aws configservice put-delivery-channel --delivery-channel name=padrao,s3BucketName=quitanda-auditoria
aws configservice start-configuration-recorder --configuration-recorder-name padrao
aws configservice describe-configuration-recorder-status \
  --query 'ConfigurationRecordersStatus[].[name,recording]' --output text
```

```text saída
padrao	True
```

Gravamos **três tipos**, e não tudo. O motivo está mais abaixo, na conta. Ele é **regional**: repita em cada região usada.

## Uma foto por dentro

```bash
aws s3api put-bucket-tagging --bucket quitanda-auditoria --tagging 'TagSet=[{Key=dono,Value=seguranca}]'
aws configservice get-resource-config-history --resource-type AWS::S3::Bucket --resource-id quitanda-auditoria \
  --query 'configurationItems[0].{tipo:resourceType, nome:resourceName, regiao:awsRegion, etiquetas:tags, partes:keys(supplementaryConfiguration)}'
```

```json saída
{
    "tipo": "AWS::S3::Bucket",
    "nome": "quitanda-auditoria",
    "regiao": "sa-east-1",
    "etiquetas": {
        "dono": "seguranca"
    },
    "partes": [
        "AccessControlList",
        "BucketTaggingConfiguration",
        "BucketAccelerateConfiguration",
        "BucketLoggingConfiguration",
        "BucketPolicy",
        "IsRequesterPaysEnabled",
        "BucketNotificationConfiguration"
    ]
}
```

No [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack) só existe a foto atual. Na AWS, a lista traz uma por mudança, da mais nova para a mais velha, com o campo `relationships`: qual security group está em qual instância, em qual sub-rede. É isso que permite a pergunta "se eu apagar este, o que quebra?".

Há atraso. Uma mudança costuma aparecer em alguns **minutos**, e não em segundos.

## Perguntar à conta inteira

O Config aceita uma linguagem parecida com [SQL](/conceitos/cheat-sheet-de-sql) sobre o estado atual:

```sql trecho: consulta avançada do Config
SELECT resourceId, awsRegion, configuration.instanceType
WHERE resourceType = 'AWS::EC2::Instance'
  AND tags.tag = 'ambiente=testes'
```

Com um **agregador**, a mesma consulta cobre todas as contas da [organização](/conceitos/aws-organizations). É o inventário que ninguém precisa atualizar na mão.

## Quanto custa

Preços de São Paulo em janeiro de 2027, que mudam:

| Item | Preço |
| --- | --- |
| Foto na gravação **contínua** | US$ 0,003 cada |
| Foto na gravação **diária** | US$ 0,012 cada, no máximo uma por recurso por dia |
| Avaliação de regra | US$ 0,001 cada, nas primeiras 100.000 do mês |

O número que importa é **quantas mudanças** acontecem:

```py conta.py
def mes(nome, recursos, mudancas_por_dia, modo="continua"):
    fotos = recursos * 30 * (mudancas_por_dia if modo == "continua" else min(mudancas_por_dia, 1))
    preco = 0.003 if modo == "continua" else 0.012
    print(f"{nome:<46} {fotos:>7.0f} fotos   US$ {fotos * preco:>7.2f}")

mes("300 recursos quase parados", 300, 0.1)
mes("5000 tasks por dia (interface nasce e some)", 5000, 2)
mes("a mesma coisa em gravação diária", 5000, 2, "diaria")
```

```bash
python3 conta.py
```

```text saída
300 recursos quase parados                         900 fotos   US$    2.70
5000 tasks por dia (interface nasce e some)     300000 fotos   US$  900.00
a mesma coisa em gravação diária                150000 fotos   US$ 1800.00
```

Contêineres que nascem e morrem o dia todo criam **interfaces de rede**, e cada uma gera foto ao nascer e ao sumir. A gravação diária **não** salva nesse caso: cada interface é um recurso novo, e a foto custa quatro vezes mais. O que salva é **não gravar** `AWS::EC2::NetworkInterface`.

Recurso que muda mais de quatro vezes ao dia sai mais barato na gravação diária. Abaixo disso, na contínua.

## Quando não usar

Sem ninguém para ler os achados, o Config é um arquivo caro. Em uma conta de estudos, não ligue. Para saber só **quem fez**, use o CloudTrail: os últimos 90 dias dele são gratuitos.

> [!nao] O gravador de outro serviço
>
> O [Security Hub CSPM](/conceitos/aws-security-hub-cspm) e o Control Tower dependem do Config. Desligá-lo para economizar esvazia os dois, sem aviso claro.

> [!atencao] Guarde longe
>
> O bucket das fotos deve morar na conta de registros, com [trava de exclusão](/conceitos/object-lock-arquivos-que-ninguem-apaga-no-s3). Quem apaga o recurso não pode apagar também a foto.
