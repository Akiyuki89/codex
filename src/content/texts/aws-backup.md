> [!definicao]
>
> O **AWS Backup** cuida das cópias de segurança de vários serviços em um lugar só. Em vez de configurar o snapshot do disco, o do banco e o dos arquivos, cada um na sua tela, você escreve **um plano** e diz quais recursos ele cobre.

> [!analogia] A caderneta de vacinas
>
> Antes, cada filho da Jandira tinha as vacinas anotadas em um papel diferente, e sempre faltava uma. A médica deu uma **caderneta da família**: o calendário é um só, serve para todos, e quem nasce entra nele no mesmo dia. Ela não precisa lembrar de ninguém. Precisa apenas olhar se sobrou quadradinho em branco.

```animacao
caderneta-de-vacinas-aws
```

## As quatro peças

| Peça | O que é | Na caderneta |
|---|---|---|
| **Plano** (*backup plan*) | as regras: horário, retenção, cópias | o calendário |
| **Seleção** | quais recursos entram, de preferência por etiqueta | os filhos |
| **Cofre** (*backup vault*) | onde as cópias ficam, com chave e permissões próprias | a gaveta com chave |
| **Ponto de recuperação** | uma cópia pronta para restaurar | a dose aplicada |

Ele cobre, entre outros, EC2 e EBS, RDS, Aurora, DynamoDB, EFS, FSx, S3, Redshift, EKS e, desde novembro de 2026, também servidores e bancos que estão **fora** da AWS.

## Montar

```json plano.json
{
  "BackupPlanName": "quitanda-critico",
  "Rules": [
    {
      "RuleName": "todo-dia-as-3h",
      "TargetBackupVaultName": "quitanda",
      "ScheduleExpression": "cron(0 3 * * ? *)",
      "ScheduleExpressionTimezone": "America/Sao_Paulo",
      "StartWindowMinutes": 60,
      "CompletionWindowMinutes": 240,
      "Lifecycle": { "DeleteAfterDays": 35 },
      "CopyActions": [
        {
          "DestinationBackupVaultArn": "arn:aws:backup:us-east-1:210987654321:backup-vault:cofre-de-fora",
          "Lifecycle": { "DeleteAfterDays": 90 }
        }
      ]
    },
    {
      "RuleName": "primeiro-domingo-do-mes",
      "TargetBackupVaultName": "quitanda",
      "ScheduleExpression": "cron(0 4 ? * 1#1 *)",
      "Lifecycle": { "DeleteAfterDays": 365 }
    }
  ]
}
```

```json quem.json
{
  "SelectionName": "tudo-que-for-critico",
  "IamRoleArn": "arn:aws:iam::123456789012:role/quitanda-backup",
  "ListOfTags": [
    { "ConditionType": "STRINGEQUALS", "ConditionKey": "recuperacao", "ConditionValue": "critico" }
  ]
}
```

```bash criar.sh
aws backup create-backup-vault --backup-vault-name quitanda >/dev/null
PLANO=$(aws backup create-backup-plan --backup-plan file://plano.json --query BackupPlanId --output text)

aws backup get-backup-plan --backup-plan-id "$PLANO" --output table \
  --query 'BackupPlan.Rules[].{regra: RuleName, guarda_dias: Lifecycle.DeleteAfterDays, quando: ScheduleExpression}'
```

```text saída
-------------------------------------------------------------------
|                          GetBackupPlan                          |
+-------------+-----------------------+---------------------------+
| guarda_dias |        quando         |           regra           |
+-------------+-----------------------+---------------------------+
|  35         |  cron(0 3 * * ? *)    |  todo-dia-as-3h           |
|  365        |  cron(0 4 ? * 1#1 *)  |  primeiro-domingo-do-mes  |
+-------------+-----------------------+---------------------------+
```

Falta ligar o plano aos recursos:

```bash
aws backup create-backup-selection --backup-plan-id "$PLANO" --backup-selection file://quem.json
```

A cópia de fora vai para **outra conta** (`210987654321`) em **outra região**, e dura mais que a de casa. Um comando errado, ou uma chave roubada, na conta da loja não chega lá. O emulador guarda o plano e não faz cópia nenhuma. A seleção foi conferida com a definição oficial da API, e não executada.

Duas exigências da cópia para outra conta: as duas precisam estar na mesma [organização](/conceitos/aws-organizations), com a função ligada pela conta de gestão, e o banco precisa usar uma **chave própria** do KMS. A chave padrão da AWS não pode ser compartilhada.

## Por etiqueta, e não por lista

Uma lista de recursos envelhece: alguém cria um banco novo em março e só descobre em agosto que ele nunca teve cópia. Com a etiqueta, o recurso entra sozinho. Para fechar a porta, use uma [política de etiquetas](/conceitos/etiquetas-de-alocacao-na-aws) ou uma regra do [AWS Config](/conceitos/o-que-o-aws-config-registra) que acuse banco sem ela. O **Backup Audit Manager**, parte do próprio serviço, gera o relatório do que está descoberto.

## Foto ou fita

Há dois tipos de cópia, e eles se completam:

| | Foto (*snapshot*) | Contínuo (PITR) |
|---|---|---|
| Volta para | a hora da foto | qualquer segundo, até 35 dias atrás |
| Serve para | guardar meses, copiar para longe | desfazer o `DELETE` das 10h42 |
| Serviços | todos os cobertos | RDS, Aurora, S3 e alguns outros |

Use os dois nos bancos que importam.

## Quanto custa

O plano é gratuito. Paga-se o que fica guardado, a travessia e a restauração. Os snapshots do EBS são **incrementais**: o primeiro é inteiro, e os seguintes guardam só o que mudou.

```text 200 GB de disco que mudam 2% ao dia, guardados 35 dias
primeira foto                    200 GB  US$     13,60
as 34 seguintes, só as mudanças  136 GB  US$      9,25
cópia para a Virgínia            120 GB  US$     16,56
------------------------------------------------------
Total do mês                             US$     39,41
```

Guardar as fotos na outra região também se paga, pelo preço de lá. Se a conta assustar, mexa na **retenção**, que é o que mais pesa, antes de mexer na frequência.

> [!atencao] O backup rodou e ficou vazio
>
> O papel do plano não tinha permissão em um dos bancos, e o serviço de um tipo de recurso estava **desligado** na tela de configurações da região (*Settings → Service opt-in*). O painel mostrava "plano ativo". Crie um aviso no EventBridge para `Backup Job State Change` com estado `FAILED` e confira toda semana a lista de recursos **sem** cópia recente. A prova final é [restaurar](/conceitos/testar-a-restauracao-na-aws).
