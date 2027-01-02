> [!definicao]
>
> Uma **política** é um texto em **JSON** (chaves, aspas e dois-pontos) com uma ou mais **frases** (*statements*). Cada frase diz: **permita** ou **negue**, **estas ações**, **nestes recursos**, **nestas condições**. Todo o controle de acesso da AWS é feito dessas frases.

> [!analogia] O bilhete na porta da câmara fria
>
> A Jandira cola um bilhete: "O Davi **pode** / **abrir e fotografar** / **a prateleira das frutas** / **só de manhã**." Quatro partes, sempre na mesma ordem. Se ela esquecer "a prateleira das frutas" e escrever "tudo", o Davi entra no cofre, que fica na mesma sala.

```animacao
bilhete-da-camara-fria-aws
```

## Uma política inteira

```json ler-fotos.json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "VerAListaDeFotos",
      "Effect": "Allow",
      "Action": "s3:ListBucket",
      "Resource": "arn:aws:s3:::quitanda-fotos"
    },
    {
      "Sid": "BaixarAsFotos",
      "Effect": "Allow",
      "Action": ["s3:GetObject", "s3:GetObjectVersion"],
      "Resource": "arn:aws:s3:::quitanda-fotos/*"
    }
  ]
}
```

| Peça | O que é | Cuidado |
| --- | --- | --- |
| `Version` | A versão da **linguagem** | Sempre `2012-10-17`. Não é a data de hoje |
| `Sid` | Um nome para a frase | Opcional, e ajuda muito na leitura |
| `Effect` | `Allow` ou `Deny` | `Deny` ganha de qualquer `Allow` |
| `Action` | `serviço:Operação` | Aceita `*`: `s3:Get*` |
| `Resource` | O ARN do alvo | Aceita `*` |
| `Condition` | Quando a frase vale | Tem [artigo próprio](/conceitos/condicoes-do-iam) |
| `Principal` | Quem | Só em [política de recurso](/conceitos/politicas-de-identidade-e-de-recurso-na-aws) |

Sem `Version`, a AWS usa a linguagem antiga, de 2008, e variáveis como `${aws:username}` passam a valer como texto comum. O erro não aparece: a permissão só não funciona.

## O bucket e o que há dentro dele

Repare nos dois `Resource`. O primeiro é o **bucket**. O segundo termina em `/*` e é **cada arquivo**. Listar é uma ação sobre o bucket; baixar é uma ação sobre o arquivo. Veja o que acontece com quem junta os dois:

```json so-um-recurso.json
{
  "Version": "2012-10-17",
  "Statement": {
    "Effect": "Allow",
    "Action": ["s3:ListBucket", "s3:GetObject"],
    "Resource": "arn:aws:s3:::quitanda-fotos/*"
  }
}
```

```bash
aws iam put-user-policy --user-name davi --policy-name fotos --policy-document file://so-um-recurso.json
aws iam put-user-policy --user-name rute --policy-name fotos --policy-document file://ler-fotos.json
```

O Davi, com a política de um recurso só:

```bash
aws s3 cp s3://quitanda-fotos/banana.txt - --profile davi
aws s3 ls s3://quitanda-fotos --profile davi
```

```text saída
foto da banana
aws: [ERROR]: An error occurred (AccessDenied) when calling the ListObjectsV2 operation: Access Denied
```

A Rute, com a política de duas frases:

```bash
aws s3 cp s3://quitanda-fotos/banana.txt - --profile rute
aws s3 ls s3://quitanda-fotos --profile rute
```

```text saída
foto da banana
2027-01-02 03:51:54         15 banana.txt
```

O Davi baixa o arquivo e não consegue listar. Esse é o erro de política mais comum do S3, e a mensagem não diz "faltou uma linha".

## Curinga: bom no fim, perigoso no começo

| Escrita | Alcance |
| --- | --- |
| `s3:GetObject` | Uma operação |
| `s3:Get*` | Dezenas de operações de leitura, inclusive as que a AWS criar amanhã |
| `s3:*` | Tudo no S3, apagar bucket incluído |
| `*` | Tudo, em todos os serviços |

`NotAction` é a armadilha vizinha. `"Effect": "Allow", "NotAction": "iam:*"` se lê "permita **tudo, menos** IAM". Serviço lançado no ano que vem entra de graça na lista. Use `NotAction` só com `Deny`.

## Quando a AWS recusa o texto

```json errada.json
{
  "Version": "2012-10-17",
  "Statement": [{ "Effect": "Allow", "Action": "GetObject", "Resource": "*" }]
}
```

```bash
aws iam create-policy --policy-name errada --policy-document file://errada.json
```

```text saída
aws: [ERROR]: An error occurred (MalformedPolicyDocument) when calling the CreatePolicy operation: Actions/Conditions must be prefaced by a vendor, e.g., iam, sdb, ec2, etc.
```

Faltou o `s3:` antes de `GetObject`. Outros motivos do mesmo `MalformedPolicyDocument`: vírgula sobrando, aspas curvas coladas de um editor de texto e a data de hoje em `Version`.

## Onde descobrir o nome das ações

A AWS mantém a *Service Authorization Reference*, uma página por serviço, com três colunas que valem ouro: a **ação**, os **tipos de recurso** que ela aceita e as **condições** disponíveis. Se a coluna de recurso está vazia, a ação só aceita `"Resource": "*"`. É o caso de `ec2:DescribeInstances` e de quase todo `List` de serviço.

> [!nao] Tamanho
>
> Uma política gerenciada por você cabe em 6.144 letras, sem contar espaços. Chegar perto disso é sinal de que ela cuida de coisas demais.

> [!atencao] Leia em voz alta
>
> Antes de salvar, leia a frase como a do bilhete: "permita, estas ações, nestes recursos, quando". Se na leitura sair "tudo, em tudo", pare e volte.
