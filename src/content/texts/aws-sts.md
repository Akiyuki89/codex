> [!definicao]
>
> O **AWS STS** (*Security Token Service*) é o serviço que **emite credenciais temporárias**. Você prova quem é, diz qual [papel](/conceitos/usuarios-grupos-e-papeis-na-aws) quer usar, e ele devolve um conjunto de chaves **com prazo de validade**. Quase todo acesso moderno à AWS passa por ele, ainda que você não veja.

> [!analogia] A pulseira do parque
>
> Na bilheteria, você mostra o documento e recebe uma **pulseira de hoje**. Os brinquedos só olham a pulseira. Se ela cair no chão, quem a achar brinca até a noite, e amanhã ela é lixo. O documento, que vale dez anos, nunca saiu do seu bolso.

```animacao
pulseira-do-parque-aws
```

## A troca

**Como sts:AssumeRole funciona**

```fluxo
Identidade | Você chama AssumeRole com o ARN do papel
Confiança | O STS lê a política de confiança do papel
Emissão | Devolve chave, segredo e token, com prazo
Uso | As chamadas seguem assinadas com os três
Fim | No prazo, ExpiredToken. Pede-se outra
```

A Ana não pode nada, menos **assumir** o papel `conferente`, que lê o S3:

```bash
aws s3 ls --profile ana
aws sts assume-role --role-arn arn:aws:iam::123456789012:role/conferente \
  --role-session-name ana --duration-seconds 3600 --profile ana \
  --query '[AssumedRoleUser.Arn, Credentials.Expiration]' --output text
```

```text saída
aws: [ERROR]: An error occurred (AccessDenied) when calling the ListBuckets operation: Access Denied
arn:aws:sts::123456789012:assumed-role/conferente/ana	2027-01-02T07:52:05.852152+00:00
```

O nome da sessão (`ana`) vira parte da identidade. É ele que aparece no [CloudTrail](/conceitos/quem-fez-o-que-na-conta-no-cloudtrail), e por isso deve dizer **quem** está por trás. Agora com a pulseira no braço:

```bash
aws sts get-caller-identity --query Arn --output text --profile conferente
aws s3 ls --profile conferente
aws s3 rb s3://quitanda-notas --profile conferente
```

```text saída
arn:aws:sts::123456789012:assumed-role/conferente/ana
2027-01-02 03:52:04 quitanda-notas
remove_bucket failed: s3://quitanda-notas An error occurred (AccessDenied) when calling the DeleteBucket operation: Access Denied
```

`get-caller-identity` é o "quem sou eu" da AWS. Não exige permissão nenhuma e é o primeiro comando a rodar quando algo dá `AccessDenied`. Metade das vezes, você não é quem pensava.

## Como reconhecer

| Começo da chave | Tipo | Vence? |
| --- | --- | --- |
| `akia…`, em maiúsculas | Chave fixa de um usuário | Não |
| `asia…`, em maiúsculas | Temporária, emitida pelo STS | Sim |

Uma chave `ASIA` sem o **token de sessão** é inútil: a resposta é `InvalidClientTokenId`. Esquecer de copiar o terceiro valor é o erro número um de quem exporta as variáveis à mão.

## As chamadas do STS

| Chamada | Quem usa |
| --- | --- |
| `AssumeRole` | Identidade da AWS, nesta ou em outra conta |
| `AssumeRoleWithWebIdentity` | Quem traz um token OIDC: [GitHub Actions](/conceitos/oidc-acesso-sem-chave-para-o-github-actions-na-aws), pods do EKS |
| `AssumeRoleWithSAML` | Login corporativo por SAML |
| `GetSessionToken` | Usuário do IAM que quer provar o MFA |
| `GetWebIdentityToken` | O contrário: um papel da AWS pede um token assinado para entrar em um serviço **de fora** |

A última é mais nova. Precisa ser ligada na conta, e o token vale de 1 a 60 minutos.

## Quanto dura

- O padrão de `AssumeRole` é **1 hora**. Mínimo de 15 minutos.
- O teto é o `MaxSessionDuration` do papel, entre 1 e 12 horas.
- Assumir um papel **a partir de outro papel** (encadear) limita a sessão a **1 hora**, mesmo que o papel aceite 12.

Os SDKs renovam sozinhos. Quem copia as chaves para um `.env` recebe `ExpiredToken` no meio da tarde.

## Dá para cancelar?

Não individualmente. A credencial vale até o prazo. O que existe é pôr no papel uma negação para **tudo que foi emitido antes de agora**:

```json negar-sessoes-antigas.json
{
  "Version": "2012-10-17",
  "Statement": [{
    "Effect": "Deny", "Action": "*", "Resource": "*",
    "Condition": { "DateLessThan": { "aws:TokenIssueTime": "2027-01-02T12:00:00Z" } }
  }]
}
```

O botão *Revoke active sessions* do console faz exatamente isso. Quem estiver trabalhando com aquele papel é derrubado também, e entra de novo.

## Limitar ainda mais na hora de assumir

`AssumeRole` aceita uma **política de sessão**: um teto só daquela sessão. Um serviço que atende muitos clientes assume o mesmo papel para todos, e passa a cada vez "só a pasta deste cliente". É a base de [isolar dados por cliente](/conceitos/isolar-dados-por-cliente-com-iam).

## Custo e endereço

O STS é **gratuito**. Use o endereço da sua região (`sts.sa-east-1.amazonaws.com`), e não o global antigo (`sts.amazonaws.com`), que nasceu preso à Virgínia. SDKs e CLI atuais já escolhem o regional.

> [!nao] Região desligada
>
> Uma região que precisa ser ativada só aceita tokens emitidos por endereço regional. Mais um motivo para abandonar o global.

> [!atencao] Prazo curto é o valor do STS
>
> Aumentar tudo para 12 horas "para não incomodar" devolve boa parte do risco da chave fixa. Uma hora para programas, e o turno de trabalho para pessoas, são bons começos.
