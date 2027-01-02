> [!definicao]
>
> **Atualizar** um WordPress é necessário toda semana, porque a maior parte das invasões usa falhas já corrigidas. **Copiar e restaurar** é o que permite errar uma atualização sem medo.

> [!analogia] O bolo de prova
>
> Jandira não troca a receita no bolo da festa. Ela faz **um bolo de prova**, experimenta e, se ficou bom, usa a receita nova. E guarda um pedaço do antigo no congelador, com a data. De vez em quando descongela um: congelador quebrado só se descobre assim.

```animacao
bolo-de-prova-aws
```

## Atualizar

**Toda semana, sozinho**

```fluxo
O robô abre um pedido de mudança | versões novas do WordPress, plugins e sistema
Uma imagem de teste é montada | com as versões novas
Um site de ensaio sobe | com uma cópia recente do banco
Conferência | página inicial, busca, login, publicar um texto
Aprovação | uma pessoa olha
Troca das máquinas | duas a duas, com volta automática
```

Falha grave de segurança não espera a semana: o caminho é o mesmo, no mesmo dia.

Uma atualização do WordPress às vezes muda tabelas. Ela roda na primeira visita ao painel. Antes dela, tire uma cópia do banco na mão: a volta automática das máquinas **não desfaz** o banco.

## Copiar junto

```hcl copias.tf
resource "aws_backup_plan" "diario" {
  name = "wp-diario"
  rule {
    rule_name         = "toda-noite"
    target_vault_name = aws_backup_vault.cofre.name
    schedule          = "cron(0 6 * * ? *)" # 3h da manhã em São Paulo
    lifecycle { delete_after = 35 }
  }
  rule {
    rule_name         = "todo-mes"
    target_vault_name = aws_backup_vault.cofre.name
    schedule          = "cron(0 7 1 * ? *)"
    lifecycle { delete_after = 365 }
  }
}

# banco e arquivos na mesma hora: um post sem a foto dele não serve
resource "aws_backup_selection" "wp" {
  name         = "banco-e-arquivos"
  plan_id      = aws_backup_plan.diario.id
  iam_role_arn = aws_iam_role.copias.arn
  resources    = [aws_db_instance.wp.arn, aws_efs_file_system.enviados.arn]
}
```

O **AWS Backup** copia o banco e o disco de fotos no mesmo horário. Se as cópias fossem de dias diferentes, o texto restaurado apontaria para uma foto que ainda não existe.

Além disso, o RDS guarda um registro contínuo por 14 dias e permite voltar o banco a **qualquer minuto**. Serve para o "apaguei todos os posts às 15h12".

Contra sequestro de dados, mande uma das cópias para **outra conta**, em um cofre que nem o administrador consegue apagar antes do prazo. O caminho está em [cópia à prova de sequestro](/conceitos/backup-a-prova-de-sequestro-de-dados-na-aws).

## O ensaio de volta

A cada três meses, com um relógio na mão:

**Restaurar de verdade, em um lugar à parte**

```fluxo
Banco | restaurar para uma instância nova, com outro nome
Fotos | restaurar para um disco novo
Máquina | ligar uma com a imagem atual, apontando para os dois
Conferir | o último texto está lá? a foto dele abre? o login funciona?
Anotar | quantos minutos levou e o que travou
Apagar tudo | o ensaio custa por hora
```

Dois detalhes que só aparecem no ensaio. O banco restaurado nasce com o **grupo de segurança padrão**, e a máquina não o alcança. E o endereço do site está gravado **dentro** do banco: o ensaio tenta redirecionar para o site verdadeiro. Resolva com as constantes `WP_HOME` e `WP_SITEURL`.

Os dois números que saem dali são os que a chefia precisa ouvir: **em quanto tempo** voltamos e **quanto trabalho** se perde.

## A conta do mês

```text Preços de São Paulo, janeiro de 2027
EC2 t4g.small                                 1.460 horas  US$     39,13
Disco EBS gp3                                       40 GB  US$      6,08
Application Load Balancer, ligado               730 horas  US$     24,82
Application Load Balancer, uso               730 LCU-hora  US$      8,03
RDS db.t4g.small Multi-AZ                       730 horas  US$    100,01
RDS, disco gp3 Multi-AZ                             30 GB  US$     13,14
EFS Standard                                        10 GB  US$      5,70
EFS de acesso raro                                  90 GB  US$      3,96
NAT Gateway, um só                              730 horas  US$     67,89
NAT Gateway, tráfego                                60 GB  US$      5,58
CloudFront, entrega na América do Sul              600 GB  US$     66,00
CloudFront, pedidos HTTPS              12.000.000 pedidos  US$     26,40
CloudWatch Logs, receber                             5 GB  US$      4,50
------------------------------------------------------------------------
Total do mês                                               US$    371,24
```

O preço do banco é o do PostgreSQL da mesma máquina; confira o do MySQL na página da AWS. Aqui há **um** NAT. Se a zona dele cair, o site continua no ar, porque visitas entram pelo balanceador; só as chamadas **para fora** param. Foi uma escolha, e está escrita.

Sobra a pergunta honesta: quanto vale não cair na hora da TV? Se a resposta for "pouco", o próximo projeto custa uma fração.

Próximo: [um servidor só, bem feito](/conceitos/crescer-na-aws-um-servidor-so-bem-feito).

> [!atencao] Plugin para tudo
>
> Cada plugin é código de outra pessoa, com acesso ao seu banco. Trinta plugins são trinta portas e trinta coisas para atualizar. Antes de instalar, veja quando foi a última versão. Depois de instalar, anote por quê. Uma vez por ano, remova os que ninguém sabe explicar.
