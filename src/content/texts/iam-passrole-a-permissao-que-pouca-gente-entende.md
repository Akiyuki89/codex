> [!definicao]
>
> Quando você cria uma Lambda, diz **qual papel** ela vai vestir. Nesse momento, está **entregando** um papel a um serviço, e isso exige a permissão **`iam:PassRole`** sobre aquele papel. Não existe uma chamada chamada `PassRole`: é uma conferência feita **dentro** de outras.

> [!analogia] Quem assina o crachá
>
> A Jandira pode contratar um ajudante e escolher o crachá dele. Se ela puder entregar **qualquer** crachá, pode dar o de gerente ao primo e pedir que ele abra o cofre **por ela**. Por isso a empresa separa as coisas: "pode contratar" é uma permissão, e "pode entregar **este** crachá" é outra.

```animacao
quem-assina-o-cracha-aws
```

## O erro na tela

A Ana tem `lambda:CreateFunction`. Ao publicar, lê:

```text formato da mensagem na AWS
An error occurred (AccessDeniedException) when calling the CreateFunction operation:
User: arn:aws:iam::123456789012:user/ana is not authorized to perform: iam:PassRole
on resource: arn:aws:iam::123456789012:role/quitanda-api
because no identity-based policy allows the iam:PassRole action
```

Ela pediu para criar uma **função**, e a AWS reclama de **IAM**. Daí a confusão. São duas conferências em uma chamada:

**O que a AWS confere em CreateFunction**

```fluxo
lambda:CreateFunction | No recurso função
iam:PassRole | No recurso papel
Política de confiança do papel | A Lambda está na lista?
```

## Por que não é detalhe

Imagine que a Ana possa criar funções e passar **qualquer** papel. Na conta existe um papel `administrador`, feito para outra coisa. A Ana, que não administra nada, teria como rodar código com a força dele. Ela nunca recebeu esse poder, e chegaria a ele **por tabela**.

Quem concede `iam:PassRole` com `"Resource": "*"` está concedendo a soma de todos os papéis da conta que confiam em algum serviço.

## A permissão certa

```json publica-funcoes.json
{
  "Version": "2012-10-17",
  "Statement": [
    { "Sid": "PublicarFuncoes", "Effect": "Allow",
      "Action": ["lambda:CreateFunction", "lambda:UpdateFunctionCode"],
      "Resource": "arn:aws:lambda:sa-east-1:123456789012:function:quitanda-*" },
    { "Sid": "EntregarSoEstesPapeis", "Effect": "Allow",
      "Action": "iam:PassRole",
      "Resource": "arn:aws:iam::123456789012:role/quitanda-funcoes/*",
      "Condition": { "StringEquals": { "iam:PassedToService": "lambda.amazonaws.com" } } }
  ]
}
```

Dois cercados: **quais** papéis (a pasta `quitanda-funcoes/`) e **para quem** (só a Lambda). Com a calculadora de [como a AWS decide](/conceitos/como-a-aws-decide-permitir-ou-negar):

```bash
D="python3 decide.py iam:PassRole"; R=arn:aws:iam::123456789012:role; I="--identidade publica-funcoes.json"
$D $R/quitanda-funcoes/api $I --contexto iam:PassedToService=lambda.amazonaws.com
$D $R/administrador        $I --contexto iam:PassedToService=lambda.amazonaws.com
$D $R/quitanda-funcoes/api $I --contexto iam:PassedToService=ec2.amazonaws.com
```

```text saída
PERMITIDO  iam:PassRole em arn:aws:iam::123456789012:role/quitanda-funcoes/api
NEGADO     iam:PassRole em arn:aws:iam::123456789012:role/administrador
           ninguém permitiu (negação implícita)
NEGADO     iam:PassRole em arn:aws:iam::123456789012:role/quitanda-funcoes/api
           ninguém permitiu (negação implícita)
```

## Onde ela aparece

| Ação | O papel que está sendo entregue |
| --- | --- |
| `lambda:CreateFunction` | Papel de execução |
| `ecs:RegisterTaskDefinition`, `ecs:RunTask` | Papel da task e papel de execução |
| `ec2:RunInstances` com perfil | Papel da instância |
| `cloudformation:CreateStack` com papel | Papel que cria os recursos |
| `states:CreateStateMachine`, `scheduler:CreateSchedule` | Papel do fluxo ou do agendamento |
| `glue:CreateJob`, `codebuild:CreateProject` | Papel do trabalho |

A lista é grande. A regra para reconhecê-la: se a chamada tem um campo `role`, há um `PassRole` escondido.

## Não é assumir

| | `iam:PassRole` | `sts:AssumeRole` |
| --- | --- | --- |
| Quem veste o papel | Um **serviço** da AWS | **Você** |
| Deixa rastro próprio no CloudTrail? | Não. Veja o papel dentro do evento `CreateFunction` | Sim |
| Precisa da mesma conta? | Sim | Não |

Os dois dependem também da **política de confiança** do papel. Passar à Lambda um papel que só confia no EC2 falha com `The role defined for the function cannot be assumed by Lambda`. É outro erro, e outro conserto.

## No pipeline

O papel do [GitHub Actions](/conceitos/oidc-acesso-sem-chave-para-o-github-actions-na-aws) que publica a API precisa de `PassRole` para os dois papéis da task do ECS, e mais nada. Listar os dois ARNs por extenso leva um minuto.

> [!nao] Recém-criado
>
> Logo depois de criar um papel, a Lambda pode responder que não consegue assumi-lo. O IAM leva alguns segundos para espalhar a novidade. O Terraform e o CDK tentam de novo sozinhos; um roteiro seu precisa fazer o mesmo.

> [!atencao] Uma busca que vale a tarde
>
> Procure `iam:PassRole` com `"Resource": "*"` em todas as políticas da conta. Costuma haver várias, copiadas do mesmo exemplo da internet.
