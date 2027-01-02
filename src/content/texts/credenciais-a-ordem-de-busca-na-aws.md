> [!definicao]
>
> Seu código nunca diz qual credencial usar. O SDK **procura**, em uma ordem fixa, e fica com a primeira que encontrar. Essa fila de lugares se chama **cadeia de credenciais**. Quase todo "funciona aqui e não lá" tem a resposta nela.

> [!analogia] Procurar os óculos
>
> A Jandira perde os óculos e procura sempre na mesma ordem: na testa, no bolso, na mesa, na gaveta. Achou, **para**. Um dia, encontra na testa os óculos velhos, sai com eles e passa a manhã achando que a vista piorou. Os novos estavam na gaveta, e ela nem chegou lá.

```animacao
procurar-os-oculos-aws
```

## A fila

**Onde o SDK procura**

```fluxo
No código | credencial passada na criação do cliente
Variáveis de ambiente | AWS_ACCESS_KEY_ID e companhia
Identidade da web | arquivo de token do EKS ou do CI
Arquivos do perfil | config e credentials: SSO, login, papel, chave
Contêiner | endereço que o ECS e o EKS preenchem
Máquina | metadados da instância, no EC2
Nada | erro: credencial não encontrada
```

A ordem exata do meio muda um pouco de linguagem para linguagem. As pontas não mudam: **código e variável primeiro, máquina por último**.

## Perguntar de onde veio

O Python conta em qual lugar parou. O programa abaixo não fala com a AWS, só procura:

```py quem.py
import boto3

c = boto3.Session().get_credentials()
print(c.method if c else "nenhuma credencial")
```

```text o mesmo programa em cinco situações
env                            <- chave na variável + perfil exportado
assume-role                    <- perfil com papel
assume-role-with-web-identity  <- token do EKS + endereço do contêiner
container-role                 <- só o endereço do contêiner
nenhuma credencial             <- nada
```

Leia a primeira linha com calma. Havia um perfil **e** uma chave na variável. Ganhou a chave (`env`), sem nenhum aviso. Na terceira havia dois caminhos, e o token venceu o contêiner. (Os endereços são de um [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack).)

## Por que isso é bom

O código abaixo está certo nos três lugares:

```py trecho
s3 = boto3.client("s3")     # nenhuma chave, nenhum perfil
```

| Onde roda | O que a busca encontra |
|---|---|
| No seu computador | o perfil do `aws sso login` ou do `aws login` |
| No [ECS ou na Lambda](/conceitos/papeis-para-ec2-ecs-e-lambda) | o papel da tarefa ou da função |
| No EC2 | o papel da instância, pelos [metadados](/conceitos/metadados-da-instancia-imdsv2-no-ec2) |
| No GitHub Actions | as variáveis que a ação de login preencheu |

Credencial temporária também se **renova** sozinha quando vem da cadeia. Quem copia a credencial para uma variável perde isso: ela vence em uma hora e o programa para.

## O erro que mais aparece

```text duas linguagens, a mesma falta
Python      Unable to locate credentials
JavaScript  Could not load credentials from any providers
```

```ramos
A credencial não apareceu. Onde está rodando?
No seu computador -> o login venceu, ou faltou AWS_PROFILE
No contêiner do seu computador -> ele não enxerga o seu perfil. Passe as variáveis temporárias
No ECS -> faltou taskRoleArn na definição da tarefa. O papel de execução é outro
No EC2 -> a instância não tem papel, ou o contêiner está a um salto a mais do IMDS
No EKS -> a conta de serviço não está ligada a um papel
```

E o erro oposto, mais perigoso: **achou, e era a errada**. O sintoma é `AccessDenied` com um nome que você não reconhece na mensagem. Pergunte sempre, de dentro do lugar com problema:

```bash
aws sts get-caller-identity --query Account --output text
aws configure list | grep -v secret_key
```

```text saída
123456789012
NAME       : VALUE                    : TYPE             : LOCATION
profile    : <not set>                : None             : None
access_key : ****************este     : env              : 
region     : sa-east-1                : env              : ['AWS_REGION', 'AWS_DEFAULT_REGION']
```

A coluna `TYPE` diz de onde veio: `env`, `config-file`, `sso`, `login`, `assume-role` ou `iam-role`.

## Três regras

- **Nada no código.** Nem chave, nem nome de perfil.
- **Nada em variável fixa no servidor.** Uma `AWS_ACCESS_KEY_ID` no arquivo `.env` da produção vence o papel para sempre.
- **Região também se procura.** `You must specify a region` é a mesma busca, feita para `AWS_REGION`.

Em Python, o perfil do `aws login` pede um pacote a mais: `pip install "boto3[crt]"`. Sem ele, a CLI entra e o seu programa não.

## Quando escolher à mão

Ao falar com **duas contas** no mesmo programa, peça a credencial da segunda de forma explícita, com um [assume role](/conceitos/assumir-um-papel-em-outra-conta-na-aws), e deixe a cadeia cuidar da primeira. Fora isso, deixe a busca trabalhar.

> [!atencao] O papel que ninguém usava
>
> Uma loja trocou chaves fixas por papéis e comemorou. Seis meses depois, apagou a chave antiga no IAM e o site caiu. A variável velha continuava no servidor e vencia o papel o tempo todo. Antes de apagar uma chave, veja a **data do último uso** no IAM e espere zerar.
