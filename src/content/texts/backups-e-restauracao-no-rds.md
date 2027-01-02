> [!definicao]
>
> O RDS guarda duas coisas: uma **foto** do disco por dia e o **diário** de tudo o que mudou, enviado ao S3 a cada 5 minutos. Com as duas, ele reconstrói o banco como estava em **qualquer segundo** do período guardado. Isso se chama *point-in-time recovery*.

> [!analogia] A foto da lousa e o gravador
>
> Toda noite, o Davi fotografa a **lousa** de encomendas. Durante o dia, um **gravador** registra cada mudança: "riscou o 812", "anotou o 813". Alguém apagou a lousa às 14h32? Ele copia a foto de ontem em **outra lousa** e escuta o gravador até as 14h31. Depois compara as duas.

```animacao
foto-da-lousa-aws
```

## Automático e manual

| | Backup automático | Snapshot manual |
|---|---|---|
| Quem tira | o RDS, todo dia na janela marcada | você, quando quiser |
| Volta a qualquer segundo? | sim | não, só ao momento da foto |
| Quanto dura | 0 a 35 dias | até você apagar |
| Some com o banco? | sim, se você não pedir para manter | não |

**Zero dias desliga** o backup automático. E atenção ao padrão: criado pelo console, o banco guarda 7 dias. Criado pela CLI ou pela API sem dizer nada, guarda **1**.

```bash
aws rds create-db-instance --db-instance-identifier quitanda-banco --engine postgres \
  --engine-version 18 --db-instance-class db.t4g.small --allocated-storage 20 \
  --master-username dona --manage-master-user-password \
  --backup-retention-period 14 --preferred-backup-window 06:00-06:30 \
  --query 'DBInstance.[BackupRetentionPeriod,PreferredBackupWindow]' --output text
```

```text saída
14	06:00-06:30
```

A janela é em **UTC**: 6h são 3h da manhã em Brasília. A resposta vem de um [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack).

## O dia do DELETE sem WHERE

São 14h32. Alguém apagou a tabela de clientes inteira. O roteiro:

**Voltar às 14h31**

```fluxo
Parar de piorar | ponha a aplicação em modo só leitura
Restaurar | crie um banco novo, no segundo anterior
Comparar | veja o que falta entre o novo e o atual
Trazer de volta | copie só as linhas perdidas para o banco atual
Apagar | o banco novo cobra enquanto existir
```

```bash voltar.sh
aws rds restore-db-instance-to-point-in-time \
  --source-db-instance-identifier quitanda-banco \
  --target-db-instance-identifier quitanda-resgate \
  --restore-time 2027-01-02T17:31:00Z \
  --db-subnet-group-name quitanda-banco \
  --vpc-security-group-ids sg-0abc \
  --db-parameter-group-name quitanda-pg18
```

`17:31Z` são 14h31 em Brasília. Os três últimos parâmetros são o que mais se esquece. Sem eles, o banco novo nasce com o grupo de parâmetros **padrão** e o security group padrão: a aplicação não alcança, e a lentidão que você já tinha consertado volta.

Trazer só as linhas perdidas, e não trocar o banco inteiro, preserva os pedidos feitos **depois** das 14h32:

```bash só a tabela de clientes
pg_dump "host=ENDERECO_DO_RESGATE dbname=quitanda user=dona" --data-only --table clientes \
  | psql "host=ENDERECO_DO_BANCO dbname=quitanda user=dona"
```

Esses dois blocos são para a sua conta. O tempo da restauração cresce com o tamanho do banco: o único jeito de saber o seu é [testar](/conceitos/testar-a-restauracao-na-aws).

## Até onde dá para voltar

```bash
aws rds describe-db-instances --db-instance-identifier quitanda-banco \
  --query 'DBInstances[0].LatestRestorableTime'
```

O valor costuma ficar uns **5 minutos** atrás de agora. Num desastre total, é esse pedaço que você pode perder.

Disco recém-restaurado parece lento no começo, porque os blocos vêm do S3 conforme são pedidos. Passe pelas tabelas principais antes de abrir para o público.

## Quanto custa

Até o tamanho total dos seus discos do RDS na região, a cópia é **de graça**. Com 20 GB de banco, 20 GB de cópias não cobram. O excedente:

```text 60 GB de cópias além do incluído
RDS, backup além do incluído  60 GB  US$      5,70
--------------------------------------------------
Total do mês                         US$      5,70
```

Quem gasta aqui quase sempre esqueceu snapshots manuais de bancos que nem existem mais.

## Cópia longe do alcance

Backup na mesma conta protege contra erro, e não contra um invasor com poder de apagar. Copie para **outra conta** e, se o negócio exigir, para outra região. O [AWS Backup](/conceitos/aws-backup) faz isso com um cofre que nem o administrador abre antes do prazo.

> [!atencao] O backup que ninguém abriu
>
> A cópia roda há dois anos, e nunca alguém restaurou uma. No dia ruim, descobre-se que faltava a chave de criptografia, ou que a volta leva seis horas. Restaure de verdade a cada três meses e **anote o tempo**.
