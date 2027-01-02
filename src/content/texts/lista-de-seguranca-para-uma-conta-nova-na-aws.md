> [!definicao]
>
> Esta é a **folha de consulta** para deixar uma conta nova em ordem, na ordem em que vale a pena fazer. Cada linha diz o que é, por que existe e onde está explicada. O primeiro bloco cabe em uma tarde e não custa quase nada.

> [!analogia] A casa nova
>
> Ao receber a chave da casa nova, ninguém começa escolhendo o quadro da sala. Primeiro, **troca a fechadura**, porque não se sabe quem tem cópia. Testa o disjuntor, acha o registro da água, confere as janelas. Câmera e alarme vêm depois. E uma vez por ano se anda pela casa de novo.

```animacao
casa-nova-aws
```

## Primeira hora

| Feito? | Item | Por quê |
| --- | --- | --- |
| 1 | [MFA no root](/conceitos/usuario-root-e-mfa-na-aws), de preferência com chave física | Quem entra como root pode tudo. A AWS exige o MFA em até 14 dias do primeiro login; faça já, e cadastre dois |
| 2 | Nenhuma chave de acesso do root | É a pior chave que pode vazar |
| 3 | E-mail do root em um grupo, e telefone atualizado | É por ali que se recupera a conta |
| 4 | Contatos alternativos: segurança, operação, cobrança | A AWS escreve para eles |
| 5 | [Alerta de custo](/conceitos/alertas-de-custo-com-aws-budgets) em um valor baixo | O primeiro sinal de invasão costuma ser a fatura |

## Primeiro dia

| Feito? | Item | Por região? |
| --- | --- | --- |
| 6 | Entrar pelo [Identity Center](/conceitos/um-login-para-todas-as-contas-no-identity-center), com MFA | Não |
| 7 | Nenhum usuário do IAM para gente | Não |
| 8 | Bloqueio público do S3 na **conta** | Não |
| 9 | [Criptografia padrão do EBS](/conceitos/criptografia-em-cada-servico-da-aws) | **Sim** |
| 10 | IMDSv2 obrigatório como padrão | **Sim** |
| 11 | Trilha do CloudTrail em todas as regiões, em outra conta | Não |
| 12 | [GuardDuty](/conceitos/amazon-guardduty) ligado | **Sim** |
| 13 | [Access Analyzer](/conceitos/iam-access-analyzer) de acesso externo | **Sim** |

## Primeiro mês

| Feito? | Item |
| --- | --- |
| 14 | [Produção e testes em contas separadas](/conceitos/varias-contas-por-que-separar-na-aws) |
| 15 | [SCP](/conceitos/escrever-a-primeira-scp) com regiões permitidas e registros protegidos |
| 16 | Pipeline com [OIDC](/conceitos/oidc-acesso-sem-chave-para-o-github-actions-na-aws), sem chave fixa |
| 17 | Senhas no [Secrets Manager](/conceitos/aws-secrets-manager) |
| 18 | Backup em outra conta, com restauração **testada** |
| 19 | [Acesso de emergência](/conceitos/conta-de-emergencia-break-glass-na-aws), ensaiado |
| 20 | Um [roteiro de resposta](/conceitos/responder-a-um-alerta-na-aws) de uma página |

## Conferir por programa

Uma lista no papel vale no dia em que foi feita. Este programa responde a parte que dá para perguntar por API:

```py conferir.py
import boto3

def item(nome, ok, conserto):
    print(f"{'ok   ' if ok else 'FALTA'}  {nome:<38}" + ("" if ok else f" {conserto}"))
    return ok

iam, ec2 = boto3.client("iam"), boto3.client("ec2")
conta = iam.get_account_summary()["SummaryMap"]
chaves = [k for u in iam.list_users()["Users"] for k in iam.list_access_keys(UserName=u["UserName"])["AccessKeyMetadata"]]
trilhas = [t for t in boto3.client("cloudtrail").describe_trails()["trailList"] if t["IsMultiRegionTrail"]]
numero = boto3.client("sts").get_caller_identity()["Account"]

feitos = [
    item("root com MFA", conta["AccountMFAEnabled"], "console, como root"),
    item("root sem chave de acesso", not conta["AccountAccessKeysPresent"], "apague a chave"),
    item("nenhuma chave fixa de usuário", not chaves, f"{len(chaves)} encontrada(s)"),
    item("alerta de custo", boto3.client("budgets").describe_budgets(AccountId=numero).get("Budgets"), "crie um orçamento"),
    item("disco cifrado por padrão", ec2.get_ebs_encryption_by_default()["EbsEncryptionByDefault"], "enable-ebs-encryption-by-default"),
    item("trilha em todas as regiões", trilhas, "crie a trilha"),
    item("GuardDuty ligado", boto3.client("guardduty").list_detectors()["DetectorIds"], "create-detector"),
]
print(f"\n{sum(map(bool, feitos))} de {len(feitos)}")
```

Em uma conta recém-criada, com uma chave antiga esquecida:

```text saída: antes
FALTA  root com MFA                           console, como root
ok     root sem chave de acesso              
FALTA  nenhuma chave fixa de usuário          1 encontrada(s)
FALTA  alerta de custo                        crie um orçamento
FALTA  disco cifrado por padrão               enable-ebs-encryption-by-default
FALTA  trilha em todas as regiões             crie a trilha
FALTA  GuardDuty ligado                       create-detector

1 de 7
```

Consertando o que se resolve por comando:

```bash
aws ec2 enable-ebs-encryption-by-default > /dev/null
aws guardduty create-detector --enable > /dev/null
aws iam update-access-key --user-name davi --status Inactive \
  --access-key-id $(aws iam list-access-keys --user-name davi --query 'AccessKeyMetadata[0].AccessKeyId' --output text)
python3 conferir.py
```

```text saída: depois
FALTA  root com MFA                           console, como root
ok     root sem chave de acesso              
FALTA  nenhuma chave fixa de usuário          1 encontrada(s)
FALTA  alerta de custo                        crie um orçamento
ok     disco cifrado por padrão              
FALTA  trilha em todas as regiões             crie a trilha
ok     GuardDuty ligado                      

3 de 7
```

Repare que a chave do Davi **ainda** aparece. Desativada não é apagada. Espere uma semana, para ver se algo reclama, e apague. Rode isso toda semana, em cada região usada. O teste foi no [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack).

## Quanto custa tudo isso

| Gratuito | Pago |
| --- | --- |
| MFA, Identity Center, SCP, bloqueio público | GuardDuty: centavos a alguns dólares em conta pequena |
| Criptografia padrão do EBS e do S3 | Armazenamento da trilha no S3: centavos |
| Access Analyzer de acesso externo | Config e Security Hub CSPM: deixe para quando houver quem leia |
| Primeira cópia dos eventos de administração no CloudTrail | Cópias extras e eventos de dados |
| Dois primeiros orçamentos com ação | Os demais com ação |

Em uma conta de estudos, com pouco movimento, isso costuma ficar entre centavos e poucos dólares por mês.

## O que pode esperar

Não comece por Shield Advanced, CloudHSM, Security Lake nem por ligar vinte serviços de segurança. Eles resolvem problemas que você talvez não tenha. Os vinte itens acima evitam os que **quase todo mundo** tem: chave vazada, bucket aberto, conta sem dono, fatura sem alarme.

## Para uma conta que já existe

A ordem muda. Comece perguntando **quem tem acesso hoje**: o relatório de credenciais do IAM lista cada usuário, a idade das chaves e quem está sem MFA.

```bash trecho: rode na sua conta
aws iam generate-credential-report
aws iam get-credential-report --query Content --output text | base64 -d
```

Depois, root, chaves velhas, buckets públicos, e só então o resto da lista.

> [!nao] Modelo é melhor do que lista
>
> Com mais de três contas, ponha os itens 8 a 13 em um modelo aplicado a [toda conta nova](/conceitos/criar-contas-automaticamente-na-aws). A lista vira a conferência, e não o trabalho.

> [!atencao] Não deixe o item 1 para depois
>
> O MFA do root leva cinco minutos. A AWS dá 14 dias de prazo a partir do primeiro login, e nesses dias só a senha protege a conta. Com senha repetida de outro site, é uma questão de tempo. Se for fazer só uma coisa hoje, é esta.
