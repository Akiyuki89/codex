> [!definicao]
>
> Um **perfil** é um nome para um conjunto de configurações: em que conta entrar, com que papel, em que região. Você escreve `--profile producao` e a CLI procura o resto no arquivo `~/.aws/config`.

> [!analogia] As carteirinhas na bolsa
>
> A Jandira tem na bolsa a carteirinha do clube, a da biblioteca e a do plano de saúde. Todas são dela, e cada uma abre uma porta. No balcão da biblioteca, ela tira a **certa**. Se entregar a do clube, a moça devolve. Pior é quando as duas funcionam, e ela usa a errada sem notar.

```animacao
carteirinhas-na-bolsa-aws
```

## O arquivo

Três seções, com três jeitos de chegar a uma credencial:

```ini ~/.aws/config
[default]
region = sa-east-1

[profile estudo]
region = sa-east-1
login_session = arn:aws:iam::123456789012:user/jandira

[profile producao]
region = us-east-1
role_arn = arn:aws:iam::210987654321:role/leitura
source_profile = estudo
role_session_name = jandira

[profile quitanda]
region = sa-east-1
sso_session = quitanda
sso_account_id = 123456789012
sso_role_name = PowerUserAccess

[sso-session quitanda]
sso_start_url = https://d-1234567890.awsapps.com/start
sso_region = sa-east-1
```

| Perfil | Como consegue a credencial |
|---|---|
| `estudo` | `aws login --profile estudo`, pela sessão do console |
| `producao` | usa a de `estudo` para [assumir um papel](/conceitos/assumir-um-papel-em-outra-conta-na-aws) em outra conta |
| `quitanda` | `aws sso login --profile quitanda`, pelo Identity Center |

Nos perfis com nome, a linha leva a palavra `profile`. No `default` e no `sso-session`, não. Esquecer a palavra é o motivo de metade dos "perfil não encontrado".

## Trocar de conta

```bash
aws sts get-caller-identity --query Arn --output text --profile producao
aws configure list --profile producao
```

```text saída
arn:aws:sts::210987654321:assumed-role/leitura/jandira
NAME       : VALUE                    : TYPE             : LOCATION
profile    : producao                 : manual           : --profile
access_key : ****************WL4R     : assume-role      :
secret_key : ****************T66c     : assume-role      :
region     : us-east-1                : config-file      : ~/.aws/config
```

O comando entrou na conta `210987654321` como `leitura`, em nome de `jandira`. O segundo mostra **de onde** veio cada valor. A palavra `assume-role` diz que houve a troca de papel. (Saídas de um [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack).)

Para não repetir `--profile` em toda linha, exporte. Vale até fechar o terminal:

```bash trecho
export AWS_PROFILE=producao      # Linux e macOS
$Env:AWS_PROFILE = "producao"    # PowerShell
```

## Quem ganha quando há dois valores

**Ordem de decisão, do mais forte ao mais fraco**

```fluxo
Opção no comando | --profile, --region
Variável de ambiente | AWS_ACCESS_KEY_ID, AWS_PROFILE, AWS_REGION
Arquivo do perfil | ~/.aws/config
```

Há uma armadilha no meio. Se existe uma **chave** em variável de ambiente e também um `AWS_PROFILE`, a chave vence:

```bash
export AWS_PROFILE=producao
export AWS_ACCESS_KEY_ID=CHAVEANTIGA AWS_SECRET_ACCESS_KEY=qualquer
aws configure list
```

```text saída
NAME       : VALUE                    : TYPE             : LOCATION
profile    : producao                 : env              : ['AWS_PROFILE', 'AWS_DEFAULT_PROFILE']
access_key : ****************TIGA     : env              :
secret_key : ****************quer     : env              :
region     : us-east-1                : config-file      : ~/.aws/config
```

O nome do perfil aparece, e a credencial é a outra (`env`). Você lê `producao` na tela e está em uma terceira conta. Para limpar: `unset AWS_ACCESS_KEY_ID AWS_SECRET_ACCESS_KEY AWS_SESSION_TOKEN`.

## Criar e conferir sem abrir o arquivo

```bash
aws configure set region sa-east-1 --profile teste
aws configure get region --profile teste
aws configure list-profiles
aws s3 ls --profile producão
```

```text saída
sa-east-1
estudo
producao
quitanda
teste
aws: [ERROR]: The config profile (producão) could not be found
```

O último erro veio de um acento. O nome do perfil é comparado letra por letra.

## Chamar uma ferramenta que não conhece perfil

Programa antigo que só entende variáveis recebe a credencial temporária assim:

```bash trecho
eval "$(aws configure export-credentials --profile producao --format env)"
```

Ela vence em pouco tempo, e isso é bom. Não ponha essa linha no arquivo de início do terminal.

## Custo, limite e quando não usar

Perfil não custa nada. Não use em servidor: lá existe um papel, e a [ordem de busca](/conceitos/credenciais-a-ordem-de-busca-na-aws) o encontra sem arquivo nenhum. No código também não escreva o nome do perfil, porque ele muda de pessoa para pessoa.

> [!atencao] O padrão que aponta para a produção
>
> Se `[default]` é a conta de produção, todo comando digitado com pressa vai para lá. Deixe no `default` só a região. Sem credencial, um comando esquecido dá erro, e erro é muito melhor que `delete-table` no lugar errado.
