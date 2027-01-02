> [!definicao]
>
> **Acesso entre contas** é quando uma identidade da conta A trabalha em recursos da conta B. Em vez de criar um usuário na conta B, cria-se lá um **papel** que confia na conta A. Quem é de A assume o papel e recebe uma credencial temporária **de B**.

> [!analogia] O contador que atende duas lojas
>
> O contador trabalha no escritório dele. A quitanda deixou na recepção um **crachá de visitante** com o nome do escritório. Ele entra, usa o crachá, devolve e vai embora. A quitanda não o contratou, e o escritório não abriu mão de dizer **qual** contador vai.

```animacao
cracha-de-visitante-aws
```

## As duas metades

**Quem escreve o quê**

```fluxo
Conta A (123456789012) | Política de identidade: pode assumir o papel da conta B
Conta B (210987654321) | Política de confiança do papel: a conta A pode assumir
Conta B | Política de permissões do papel: o que se faz lá dentro
```

Do lado da conta **B**, a de produção:

```json confianca.json
{
  "Version": "2012-10-17",
  "Statement": [{
    "Effect": "Allow",
    "Principal": { "AWS": "arn:aws:iam::123456789012:role/quitanda-relatorios" },
    "Action": "sts:AssumeRole"
  }]
}
```

Do lado da conta **A**, a de quem pede:

```json pode-assumir.json
{
  "Version": "2012-10-17",
  "Statement": [{
    "Effect": "Allow",
    "Action": "sts:AssumeRole",
    "Resource": "arn:aws:iam::210987654321:role/leitor-de-vendas"
  }]
}
```

## Na prática

Com o [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack) fazendo o papel das duas contas, a Ana tenta **antes** e **depois** da metade dela existir:

```bash
aws sts assume-role --role-arn arn:aws:iam::210987654321:role/leitor-de-vendas \
  --role-session-name ana --query AssumedRoleUser.Arn --output text --profile ana
```

```text saída
aws: [ERROR]: An error occurred (AccessDenied) when calling the AssumeRole operation: User: arn:aws:iam::123456789012:user/ana is not authorized to perform: sts:AssumeRole
```

```bash
aws iam put-user-policy --user-name ana --policy-name assumir-vendas --policy-document file://pode-assumir.json
```

```bash
aws sts assume-role --role-arn arn:aws:iam::210987654321:role/leitor-de-vendas \
  --role-session-name ana --query AssumedRoleUser.Arn --output text --profile ana
```

```text saída
arn:aws:sts::210987654321:assumed-role/leitor-de-vendas/ana
```

O número da conta no ARN mudou para `210987654321`. Dali em diante, a Ana **é** alguém da conta B. As permissões dela na conta A ficam de lado até a sessão acabar. Não se somam.

O emulador não confere a confiança do outro lado. Na AWS, faltando a metade de B, a mensagem é quase igual e termina em `because no resource-based policy allows the sts:AssumeRole action`. É o final da frase que diz **qual conta** consertar.

## Confiar na conta ou no papel

| `Principal` | Quem entra | Cuidado |
| --- | --- | --- |
| `…:role/quitanda-relatorios` | Só aquele papel | Se ele for apagado e recriado, a confiança **quebra** |
| `…:root` | Qualquer identidade de A que **a conta A** autorizar | Você delega a decisão |
| `"*"` com `aws:PrincipalOrgID` | Qualquer conta da organização | Some `ArnLike` com o nome do papel |

Sobre a primeira linha: ao salvar, a AWS troca o ARN por um código interno daquele papel exato. Recriado com o mesmo nome, o papel é **outro**. Na política aparece um `AROA…` solto, e ninguém entende nada. O conserto é salvar a política de novo.

## Sem digitar chave nenhuma

Na CLI, um perfil resolve tudo. Ela chama o STS e renova por conta própria:

```text trecho do arquivo de configuração da CLI
[profile vendas-producao]
role_arn       = arn:aws:iam::210987654321:role/leitor-de-vendas
source_profile = quitanda
region         = sa-east-1
```

Daí em diante: `aws s3 ls --profile vendas-producao`. No console, é o menu *Switch role*. Para **pessoas** com várias contas, o [Identity Center](/conceitos/um-login-para-todas-as-contas-no-identity-center) faz isso com uma tela de escolha, e é o caminho recomendado.

## Precisa mesmo de um papel?

```ramos
O que a outra conta precisa acessar?
Um bucket, fila, tópico, segredo ou chave -> Política de recurso resolve, e quem chama continua sendo quem é
Vários serviços, ou EC2, RDS, ECS -> Papel na conta de destino
Uma sub-rede, uma imagem, um resolvedor -> Compartilhar com o AWS RAM
Acesso de pessoas -> Identity Center
```

A diferença entre as duas primeiras aparece em cópias. Com **política de recurso**, o programa fala com as duas contas ao mesmo tempo: lê de uma e grava na outra. Com **papel**, ele troca de identidade a cada passo.

## Gravar um objeto no bucket de outra conta

Nos buckets atuais, o dono do bucket é dono do que entra nele. Em buckets anteriores a abril de 2023, o objeto podia pertencer a **quem enviou**, e o dono do bucket não conseguia ler. Se isso acontecer, ligue *Bucket owner enforced* no bucket.

> [!nao] Um limite de tempo
>
> Papel que assume papel dura no máximo uma hora. Um trabalho de três horas que atravessa contas precisa renovar no caminho, e os SDKs só fazem isso se **eles** assumiram o papel.

> [!atencao] Liste quem confia em você
>
> Uma vez por trimestre, leia as políticas de confiança de todos os papéis da conta de produção. Fornecedor que saiu em 2024 costuma continuar lá. O [Access Analyzer](/conceitos/iam-access-analyzer) lista isso de graça.
