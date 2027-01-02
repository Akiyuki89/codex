> [!definicao]
>
> Um **identity pool** troca uma **prova de login** por uma **credencial temporária da AWS**. Com ela, o aplicativo do cliente fala **direto** com um serviço, como o S3, sem passar pelo seu servidor. A prova pode vir do user pool, do Google, da Apple ou de um provedor da sua empresa.

> [!analogia] O balcão dos armários
>
> No balneário, a carteirinha do clube não abre armário nenhum. Você a mostra no **balcão dos armários** e recebe uma chave numerada, que vale até o fim da tarde. Ela abre **um** armário, o seu. Quem só vai usar o restaurante nem passa por ali.

```animacao
balcao-dos-armarios-aws
```

## User pool ou identity pool

| | [User pool](/conceitos/user-pools-cadastro-e-login-no-cognito) | Identity pool |
| --- | --- | --- |
| Responde | Quem é você? | O que você pode tocar na AWS? |
| Entrega | Tokens | Chave, segredo e token de sessão |
| Guarda senha | Sim | Não |
| Usam juntos? | Muitas vezes, mas um não exige o outro | |

## O caminho

**Uma foto sobe direto para o S3**

```fluxo
Login | A Rute entra e recebe o token
GetId | O identity pool dá a ela um código fixo
GetCredentialsForIdentity | Troca o token por credencial, pelo STS
S3 | O aplicativo envia a foto, sem servidor no meio
```

A credencial vale uma hora. Por trás há dois [papéis do IAM](/conceitos/papeis-para-ec2-ecs-e-lambda): um para quem entrou e outro para visitante, se você permitir.

## A política que separa as pessoas

O segredo está em uma **variável**. O código da pessoa entra no lugar, na hora da decisão:

```json pasta-de-cada-um.json
{
  "Version": "2012-10-17",
  "Statement": [{
    "Effect": "Allow",
    "Action": ["s3:GetObject", "s3:PutObject"],
    "Resource": "arn:aws:s3:::quitanda-fotos/clientes/${cognito-identity.amazonaws.com:sub}/*"
  }]
}
```

```bash
RUTE="--contexto cognito-identity.amazonaws.com:sub=sa-east-1:rute-77"
F=arn:aws:s3:::quitanda-fotos/clientes
python3 decide.py s3:PutObject $F/sa-east-1:rute-77/abacate.jpg --identidade pasta-de-cada-um.json $RUTE
python3 decide.py s3:GetObject $F/sa-east-1:davi-12/segredo.jpg --identidade pasta-de-cada-um.json $RUTE
```

```text saída
PERMITIDO  s3:PutObject em arn:aws:s3:::quitanda-fotos/clientes/sa-east-1:rute-77/abacate.jpg
NEGADO     s3:GetObject em arn:aws:s3:::quitanda-fotos/clientes/sa-east-1:davi-12/segredo.jpg
           ninguém permitiu (negação implícita)
```

Uma política serve para um milhão de clientes. O resultado vem da [calculadora de decisões](/conceitos/como-a-aws-decide-permitir-ou-negar).

O código do identity pool é **outro**, diferente do `sub` do user pool. Usar um no lugar do outro dá `AccessDenied` sem explicação, e é o tropeço de quem está começando.

## A confiança do papel

```json confianca.json
{
  "Version": "2012-10-17",
  "Statement": [{
    "Effect": "Allow",
    "Principal": { "Federated": "cognito-identity.amazonaws.com" },
    "Action": "sts:AssumeRoleWithWebIdentity",
    "Condition": {
      "StringEquals": { "cognito-identity.amazonaws.com:aud": "sa-east-1:codigo-do-identity-pool" },
      "ForAnyValue:StringLike": { "cognito-identity.amazonaws.com:amr": "authenticated" }
    }
  }]
}
```

As duas condições importam. Sem `aud`, um identity pool de **qualquer conta** do mundo poderia assumir o seu papel. Sem `amr`, um visitante sem login entraria pelo papel de quem tem login.

## No navegador

```js trecho: envio direto do navegador
import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3"
import { fromCognitoIdentityPool } from "@aws-sdk/credential-providers"

const s3 = new S3Client({
  region: "sa-east-1",
  credentials: fromCognitoIdentityPool({
    clientConfig: { region: "sa-east-1" },
    identityPoolId: "sa-east-1:codigo-do-identity-pool",
    logins: { "cognito-idp.sa-east-1.amazonaws.com/CODIGO_DO_USER_POOL": idToken },
  }),
})
await s3.send(new PutObjectCommand({ Bucket: "quitanda-fotos", Key: `clientes/${identityId}/abacate.jpg`, Body: foto }))
```

Aqui se usa o **ID token**, e não o access token.

## Você precisa disso?

```ramos
Como o aplicativo usa a AWS?
Só chama a minha API -> Não precisa. O access token resolve
Envia um arquivo de vez em quando -> Link temporário do S3 é mais enxuto
Muitos arquivos, IoT ou DynamoDB direto -> Identity pool
```

A [URL assinada, ou link temporário,](/conceitos/links-temporarios-presigned-urls-no-s3) dá ao cliente **uma** operação em **um** objeto. Expõe muito menos do que uma credencial inteira.

## Custo e limites

O identity pool não é cobrado. Você paga o user pool, se usar, e o serviço que o cliente toca. Esse é o ponto: com credencial na mão, um cliente mal-intencionado pode enviar **terabytes** para a sua conta. Limite tamanho na URL assinada ou vigie o custo do bucket.

## Visitante sem login

O acesso **não autenticado** entrega credencial a qualquer pessoa que tenha o código do identity pool, e ele está no código do site, à vista. A AWS aplica a essa sessão um teto de serviços permitidos, mas o que o papel permitir, o mundo inteiro pode.

Deixe desligado. Se precisar mesmo, dê uma única ação de escrita, como enviar métricas, e nenhuma leitura.

> [!nao] Papéis por grupo
>
> O identity pool pode escolher o papel pelo grupo do usuário ou por uma regra. Útil para separar `atacado` de `varejo`, mas duas políticas com variável costumam bastar.

> [!atencao] A credencial está no navegador
>
> Quem abre as ferramentas de desenvolvedor a copia e usa fora do aplicativo. Ela não é secreta **para o próprio cliente**. Escreva a política supondo que ele vai tentar tudo o que ela permite.
