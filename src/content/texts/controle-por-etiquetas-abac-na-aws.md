> [!definicao]
>
> **ABAC** (*attribute-based access control*) decide o acesso pelos **atributos** de quem pede e do que é pedido. Na AWS, atributo é **etiqueta**: "pode mexer se a etiqueta `time` da pessoa for **igual** à do recurso". Uma frase cobre todas as equipes.

> [!analogia] A cor da etiqueta na geladeira
>
> Na geladeira da copa, cada turma tem uma cor. A regra colada na porta é uma só: **pegue só o pote da sua cor**. Entrou turma nova? Dá-se uma cor, e a regra não muda. Ela depende de duas coisas: ninguém pôr pote sem cor e ninguém **trocar a cor** do pote alheio.

```animacao
cor-na-geladeira-aws
```

## Papel por equipe, ou uma regra só

| | Por papel (RBAC) | Por etiqueta (ABAC) |
| --- | --- | --- |
| 3 equipes | 3 políticas | 1 |
| 30 equipes | 30 | 1 |
| Recurso novo | Muitas vezes, editar política | Etiquetar |
| Ver quem acessa o quê | Ler a política | Cruzar etiquetas |
| Funciona em tudo | Sim | Só onde o serviço aceita |

A última linha é o preço. A [comparação geral](/conceitos/rbac-abac-e-rebac) explica os modelos fora da AWS.

## A política

```json por-time.json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "MexeNoQueEDoTime",
      "Effect": "Allow",
      "Action": ["ec2:StartInstances", "ec2:StopInstances", "ec2:RebootInstances"],
      "Resource": "arn:aws:ec2:*:*:instance/*",
      "Condition": { "StringEquals": { "aws:ResourceTag/time": "${aws:PrincipalTag/time}" } }
    },
    {
      "Sid": "CriaSoComAEtiquetaDoTime",
      "Effect": "Allow",
      "Action": "ec2:CreateVolume",
      "Resource": "*",
      "Condition": { "StringEquals": { "aws:RequestTag/time": "${aws:PrincipalTag/time}" } }
    },
    {
      "Sid": "NinguemTrocaAEtiqueta",
      "Effect": "Deny",
      "Action": ["ec2:CreateTags", "ec2:DeleteTags"],
      "Resource": "*",
      "Condition": {
        "ForAnyValue:StringEquals": { "aws:TagKeys": "time" },
        "StringNotEqualsIfExists": { "ec2:CreateAction": "CreateVolume" }
      }
    }
  ]
}
```

São três chaves de condição, e confundi-las é o erro mais comum:

| Chave | É a etiqueta de |
| --- | --- |
| `aws:PrincipalTag/time` | Quem **pede** |
| `aws:ResourceTag/time` | O recurso que **já existe** |
| `aws:RequestTag/time` | A etiqueta que vem **no pedido**, ao criar |

## Testar

```text saída da calculadora
loja para máquina da loja                  PERMITIDO
loja para máquina do estoque               NEGADO
loja para máquina sem etiqueta             NEGADO
pessoa sem etiqueta, máquina da loja       NEGADO
loja cria disco com etiqueta da loja       PERMITIDO
loja cria disco sem etiqueta               NEGADO
```

O resultado vem da [calculadora de decisões](/conceitos/como-a-aws-decide-permitir-ou-negar). A terceira e a sexta linhas mostram o lado bom: **esquecer** a etiqueta fecha, e não abre.

## De onde vem a etiqueta da pessoa

```ramos
Como a pessoa entra?
Identity Center -> Atributos do diretório viram etiquetas da sessão, sem tocar no IAM
Papel de um programa -> Etiqueta no próprio papel
GitHub Actions por OIDC -> Uma política por repositório costuma ser mais clara
Usuário do IAM -> Etiqueta no usuário, se ainda houver algum
```

O primeiro caso é onde o ABAC rende mais. A pessoa muda de equipe no diretório da empresa, e o acesso muda no próximo login.

Há também as **etiquetas de sessão**: quem assume o papel as informa em `--tags`. A confiança do papel precisa permitir `sts:TagSession`, e deve **limitar os valores** aceitos. Sem o limite, cada um escolhe a equipe que quer ser.

## Onde funciona e onde não

- **EC2, RDS, Lambda, Secrets Manager, DynamoDB**: a maioria das ações aceita.
- **S3**: etiqueta de **objeto** tem chaves próprias, `s3:ExistingObjectTag/…`. Etiqueta de **bucket** no controle de acesso precisa ser **ativada** em cada bucket.
- **Ações de listar**, como `ec2:DescribeInstances`: não aceitam. Todos veem a lista inteira.

Cada serviço tem a sua página na *Service Authorization Reference*, com uma coluna de chaves por ação. Sem olhar lá, você descobre em produção.

## O ponto fraco

A segurança inteira passa a morar na etiqueta. Por isso:

1. Negue trocar a chave usada na regra, como no terceiro trecho. Melhor ainda em uma [SCP](/conceitos/o-que-e-uma-scp), com exceção para o pipeline.
2. Padronize. `Time`, `time` e `equipe` são três etiquetas diferentes. As *tag policies* da organização cuidam disso.
3. Separe as etiquetas de **acesso** das de [custo](/conceitos/etiquetas-de-alocacao-na-aws), que muita gente edita.

## Quando não usar

Com três equipes em contas **separadas**, a conta já é a cerca, e é mais forte do que qualquer etiqueta. O ABAC brilha quando várias equipes dividem a **mesma** conta.

> [!nao] Curinga não passa no StringEquals
>
> `"aws:ResourceTag/time": "*"` com `StringEquals` compara com um asterisco de verdade. Para "qualquer valor, desde que exista", use `Null` com `"false"`.

> [!atencao] Etiqueta vazia dos dois lados
>
> Se a pessoa **não** tem a etiqueta, a variável fica sem valor e a comparação falha, o que é bom. Mas se alguém criar a etiqueta com valor **vazio** nos dois lados, elas são iguais. Exija uma lista de valores válidos.
