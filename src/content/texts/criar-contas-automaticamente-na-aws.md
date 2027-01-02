> [!definicao]
>
> Criar uma conta pelo site pede e-mail, cartão, telefone e paciência. Dentro de uma [organização](/conceitos/aws-organizations), é **uma chamada de API**. Com um pouco de código em volta, uma equipe pede uma conta e a recebe pronta: na OU certa, com acesso, regras e orçamento.

> [!analogia] A máquina de chaves
>
> Em um prédio comercial, pedir uma sala levava uma semana de papéis. Agora há um balcão: você diz o nome da empresa, e saem juntos a **chave**, o **crachá**, o **ramal** e o **contrato de limpeza**. Entregar só a chave seria rápido, e deixaria a sala sem luz.

```animacao
balcao-de-salas-aws
```

## O caminho completo

**Do pedido à conta pronta**

```fluxo
Pedido | Um arquivo no repositório: nome, dono, finalidade, teto de gasto
Aprovação | Revisão do pull request
CreateAccount | Devolve um número de protocolo
Espera | De IN_PROGRESS a SUCCEEDED, alguns minutos
OU | Move para a pasta certa, e as regras passam a valer
Enxoval | Bloqueios, papéis, orçamento, etiquetas
Acesso | Grupo da equipe ligado no Identity Center
```

## O miolo, em Python

```py nova_conta.py
import sys, time, boto3

org = boto3.client("organizations")

def criar(nome, dono):
    for c in org.get_paginator("list_accounts").paginate().search("Accounts[]"):
        if c["Name"] == nome:
            return c["Id"], "já existia"
    pedido = org.create_account(
        AccountName=nome,
        Email=f"aws+{nome}@quitanda.com.br",
        Tags=[{"Key": "dono", "Value": dono}],
    )["CreateAccountStatus"]
    while pedido["State"] == "IN_PROGRESS":
        time.sleep(10)
        pedido = org.describe_create_account_status(CreateAccountRequestId=pedido["Id"])["CreateAccountStatus"]
    if pedido["State"] == "FAILED":
        sys.exit(f"não criou: {pedido['FailureReason']}")
    return pedido["AccountId"], "criada"

def mover(conta, destino):
    atual = org.list_parents(ChildId=conta)["Parents"][0]["Id"]
    if atual != destino:
        org.move_account(AccountId=conta, SourceParentId=atual, DestinationParentId=destino)

nome, dono, ou = sys.argv[1:]
conta, situacao = criar(nome, dono)
mover(conta, ou)
pai = org.list_parents(ChildId=conta)["Parents"][0]["Type"]
print(f"{nome}: {situacao}, dentro de {pai}")
```

```bash
OU=$(cat ou.txt)
python3 nova_conta.py quitanda-entregas-testes davi $OU
python3 nova_conta.py quitanda-entregas-testes davi $OU
```

```text saída
quitanda-entregas-testes: criada, dentro de ORGANIZATIONAL_UNIT
quitanda-entregas-testes: já existia, dentro de ORGANIZATIONAL_UNIT
```

Rodar duas vezes não criou duas contas. Isso se chama **idempotência**, e aqui não é luxo: se o pipeline cair no meio, alguém vai rodá-lo de novo, e uma conta criada por engano leva meses para sumir.

Em quem testa no [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack), a conta sai na hora. Na AWS, o laço de espera trabalha.

## Como entrar na conta nova

Ela nasce **sem senha de root** e com um papel chamado `OrganizationAccountAccessRole`, que a conta de gestão pode [assumir](/conceitos/assumir-um-papel-em-outra-conta-na-aws). É por ele que o enxoval é aplicado. Depois de pronto, esse papel é administrador total e merece ser vigiado: ponha um alerta para toda vez que alguém o usar.

## Por que falha

| `FailureReason` | Conserto |
| --- | --- |
| `EMAIL_ALREADY_EXISTS` | O e-mail já é de uma conta AWS, até de uma fechada. Use outro |
| `ACCOUNT_LIMIT_EXCEEDED` | Peça aumento: o início é 10 contas |
| `CONCURRENT_ACCOUNT_MODIFICATION` | Duas criações ao mesmo tempo. Tente de novo |
| `INTERNAL_FAILURE` | Espere e repita. Persistindo, suporte |

## Comprar pronto

| Opção | Como se pede | Boa quando |
| --- | --- | --- |
| Roteiro próprio | O código de cima | Poucas contas por ano |
| `aws_organizations_account` | Terraform | Já há Terraform para tudo |
| Account Factory | Formulário do [Control Tower](/conceitos/aws-control-tower) | Pessoas pedem, sem código |
| AFT | Um arquivo por conta, com pipeline | Dezenas de contas, enxoval em Terraform |

## Fechar

```bash trecho
aws organizations close-account --account-id 210987654321
```

A conta entra em suspensão por **90 dias**, período em que pode ser reaberta, e só então some. Em 30 dias, dá para fechar até 20% das contas ou 250, o que for maior. Uma automação que cria uma conta por teste esbarra nesse teto.

Para ambientes curtos, **reaproveite**: um conjunto de contas de laboratório que são limpas e devolvidas.

> [!nao] Etiquetas na conta
>
> `dono`, `finalidade`, `validade`. Uma vez por mês, um roteiro lista as vencidas e pergunta ao dono. Sem isso, metade das contas não tem dono em dois anos.

> [!atencao] O e-mail precisa existir
>
> `aws+nome@…` deve chegar a uma caixa que **alguém lê**, de preferência uma lista de pessoas. É para lá que vão o aviso de abuso, a cobrança que falhou e o código para aceitar mudanças da conta.
