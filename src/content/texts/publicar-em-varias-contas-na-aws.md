> [!definicao]
>
> Com contas separadas para testes e produção, e talvez uma por cliente, a publicação precisa **atravessar** contas. A solução comum: uma conta de ferramentas constrói o pacote, e em cada conta de destino existe um papel que ela pode assumir, só para publicar.

> [!analogia] O caminhão da matriz
>
> A matriz assa o pão e manda o **mesmo** pão às dez lojas. O caminhão tem um crachá que abre a porta de entrega de cada loja, e só ela. Ele passa primeiro na loja do próprio bairro. Se o pão estiver ruim, as outras nove nem recebem.

```animacao
caminhao-da-matriz-aws
```

## O desenho

```arvore
organizacao/
├── ferramentas/ # a esteira e o registro de imagens
├── testes/ # papel "publicador"
├── homologacao/ # papel "publicador"
└── producao/ # papel "publicador", só após aprovação
```

O papel `publicador` confia **na esteira**, e não na conta de ferramentas inteira:

```json confianca-do-publicador.json
{
  "Version": "2012-10-17",
  "Statement": [{
    "Effect": "Allow",
    "Principal": { "AWS": "arn:aws:iam::123456789012:role/esteira" },
    "Action": "sts:AssumeRole",
    "Condition": { "StringEquals": { "aws:PrincipalOrgID": "o-quitanda123" } }
  }]
}
```

## Ondas

```py ondas.py
ONDAS = [["testes"], ["homologacao"], ["loja-interna"], ["cliente-07", "cliente-12"],
         ["cliente-01", "cliente-02", "cliente-03", "cliente-04", "cliente-05"]]

def publicar(versao, com_defeito_em=()):
    feitas = []
    for n, onda in enumerate(ONDAS, 1):
        ruins = [c for c in onda if c in com_defeito_em]
        feitas += onda
        print(f"  onda {n}: {', '.join(onda)}", "-> FALHOU em " + ", ".join(ruins) if ruins else "-> ok")
        if ruins:
            total = sum(map(len, ONDAS))
            print(f"  parou: {len(feitas)} de {total} contas receberam a {versao}")
            return
    print(f"  {versao} em todas")

print("versão boa"); publicar("v41")
print("versão que quebra com muitos dados"); publicar("v42", {"cliente-07", "cliente-01", "cliente-03"})
```

```text simulação das ondas
versão boa
  onda 1: testes -> ok
  onda 2: homologacao -> ok
  onda 3: loja-interna -> ok
  onda 4: cliente-07, cliente-12 -> ok
  onda 5: cliente-01, cliente-02, cliente-03, cliente-04, cliente-05 -> ok
  v41 em todas
versão que quebra com muitos dados
  onda 1: testes -> ok
  onda 2: homologacao -> ok
  onda 3: loja-interna -> ok
  onda 4: cliente-07, cliente-12 -> FALHOU em cliente-07
  parou: 5 de 10 contas receberam a v42
```

O defeito só aparecia com dados reais, e duas contas sofreram. As cinco maiores não receberam. Entre uma onda e outra, **espere**: muitos problemas levam meia hora para aparecer, como memória que cresce.

## Com Terraform

Cada conta tem o **próprio estado**, e o mesmo código recebe um arquivo de valores:

```hcl provedor.tf
variable "conta" {
  type = string
  validation {
    condition     = can(regex("^[0-9]{12}$", var.conta))
    error_message = "A conta tem 12 números."
  }
}

provider "aws" {
  region              = "sa-east-1"
  allowed_account_ids = [var.conta]
  assume_role { role_arn = "arn:aws:iam::${var.conta}:role/publicador" }
}
```

`allowed_account_ids` é o cinto de segurança: se a credencial for de outra conta, o Terraform para antes de tocar em qualquer coisa.

## Com StackSets

Para o que é **igual** em todas as contas, como um papel, uma regra de auditoria ou um alarme, o CloudFormation tem os **StackSets**. Você escreve um modelo e escolhe as unidades da organização. Conta nova entrou na pasta? Recebe sozinha.

Serve bem para a base. Para a aplicação, a esteira em ondas dá mais controle.

## O que costuma travar

```ramos
A outra conta não consegue?
Não baixa a imagem do ECR -> o repositório precisa de uma política que permita a outra conta
Não lê o pacote do S3 -> o balde e a chave do KMS precisam permitir, os dois
AssumeRole negado -> confira os dois lados: quem pede e quem confia
Funcionou em nove e falhou em uma -> aquela conta foi mexida à mão
```

> [!atencao] O papel de publicador com administrador
>
> É comum dar `AdministratorAccess` a ele "para não travar". Com isso, quem controlar a esteira controla **todas** as contas. Limite o que ele pode criar, proíba mexer no próprio papel, e proteja o repositório da esteira como se fosse a produção, porque é.
