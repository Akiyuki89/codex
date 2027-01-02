> [!definicao]
>
> O DynamoDB guarda cada dado em três zonas, e isso não protege contra um programa que apaga o que não devia. Para isso existem a **recuperação no tempo** (PITR), que volta a qualquer segundo dos últimos **35 dias**, e o **backup sob demanda**, uma foto que fica até você apagar.

> [!analogia] A gravação da câmera
>
> A câmera da quitanda grava sem parar e guarda os últimos 35 dias. Sumiu uma caixa na terça? Volta-se a fita para **terça, 14h05**. Ninguém precisou prever o problema. Mas a câmera **tem que estar ligada**: a fita de ontem não existe para quem apertou o botão hoje.

```animacao
gravacao-da-camera-aws
```

## Ligar

```bash
aws dynamodb update-continuous-backups --table-name pedidos \
  --point-in-time-recovery-specification PointInTimeRecoveryEnabled=true,RecoveryPeriodInDays=35 \
  --query 'ContinuousBackupsDescription.PointInTimeRecoveryDescription.[PointInTimeRecoveryStatus,RecoveryPeriodInDays]' \
  --output text
```

```text saída
ENABLED	35
```

O período pode ser menor, de 1 a 35 dias. Encurtar **não** barateia: o preço é pelo tamanho da tabela. (Saídas do [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack).)

No Terraform, são três linhas que deviam estar em toda tabela:

```hcl
point_in_time_recovery {
  enabled = true
}
deletion_protection_enabled = true
```

A última recusa o comando que apaga a tabela.

## Voltar

```bash voltar.sh
aws dynamodb restore-table-to-point-in-time \
  --source-table-name pedidos --target-table-name pedidos-resgate \
  --use-latest-restorable-time --query 'TableDescription.TableName'

aws dynamodb scan --table-name pedidos-resgate --select COUNT --query Count
aws dynamodb describe-time-to-live --table-name pedidos-resgate --query TimeToLiveDescription.TimeToLiveStatus
```

```text saída
"pedidos-resgate"
3
"DISABLED"
```

Para um instante exato, troque a opção por `--restore-date-time 2027-01-02T14:04:59-03:00`.

Os três itens voltaram em uma tabela **nova**. O TTL veio desligado. A documentação lista o que precisa ser refeito à mão:

- ajuste automático de capacidade;
- etiquetas;
- stream e, com ele, a ligação com as suas Lambdas;
- TTL;
- alarmes e políticas de permissão.

Por isso, guarde a tabela no Terraform, e não na memória de alguém.

A aplicação continua apontando para a tabela antiga. O caminho mais seguro é copiar **só os itens perdidos** do resgate para a original, com um programa pequeno, e apagar o resgate depois.

O tempo varia de minutos a horas. Ele não cresce na mesma medida do tamanho, mas só um [teste](/conceitos/testar-a-restauracao-na-aws) diz o seu.

## Foto para guardar por anos

| | Volta no tempo | Backup sob demanda |
|---|---|---|
| Alcance | 35 dias, a cada segundo | o instante da foto |
| Dura | enquanto estiver ligado | até você apagar |
| Boa para | dedo errado, bug de ontem | obrigação de guardar 5 anos |

Para agendar fotos, copiar para outra conta e trancar contra exclusão, use o [AWS Backup](/conceitos/aws-backup).

## Exportar para relatório

A Carla quer as vendas por bairro do ano. Um [Scan](/conceitos/consultar-com-query-e-evitar-scan-no-dynamodb) leria a tabela inteira e disputaria capacidade com os clientes. A exportação lê da **cópia de segurança**, e a tabela nem sente:

```bash para a sua conta
aws dynamodb export-table-to-point-in-time \
  --table-arn arn:aws:dynamodb:sa-east-1:123456789012:table/pedidos \
  --s3-bucket quitanda-relatorios --s3-prefix pedidos/2027-01-02 \
  --export-format DYNAMODB_JSON
```

Os arquivos chegam comprimidos, em JSON com as letras de tipo (`{"S": "ana"}`). Daí o [Athena](/conceitos/sql-direto-no-s3) faz SQL em cima. Exige a volta no tempo **ligada**.

**Um relatório que não incomoda a loja**

```fluxo
Primeira vez | exportação completa da tabela
Todo dia | exportação incremental: só o que mudou
S3 | arquivos por data
Athena | SQL, cobrado pelo que ler
```

Não há prazo garantido: pode levar minutos ou mais. Não faça uma tela esperar por isso. Para dados quase na hora, prefira o [stream](/conceitos/streams-e-ttl-no-dynamodb).

Os preços de backup, restauração e exportação são por GB, e ainda não estão na nossa calculadora: confira na [página oficial](https://aws.amazon.com/dynamodb/pricing/on-demand/).

> [!atencao] "É gerenciado, a AWS deve ter cópia"
>
> Sem a volta no tempo ligada e sem backup, item apagado **não volta**, e o suporte não tem como ajudar. Passe hoje por todas as tabelas e confira. É o comando mais barato deste módulo.
