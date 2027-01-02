> [!definicao]
>
> Uma **chave de acesso** é um par de textos que dá a um programa o poder de agir na sua conta. Se ela foi parar em um repositório público, em um print ou em um log, trate como **usada**: há programas que varrem a internet procurando chaves, e eles levam segundos.

> [!analogia] A chave da quitanda caiu na rua
>
> A Jandira perdeu a chave com uma **etiqueta com o endereço**. Ela não sai perguntando quem achou. Primeiro **troca a fechadura**. Depois confere se alguém entrou, o que levou e se deixou uma janela destrancada para voltar.

```animacao
chave-na-rua-aws
```

## A ordem

**A primeira hora**

```fluxo
Desativar a chave | 2 minutos
Cortar sessões abertas | 5 minutos
Ver o que foi feito | CloudTrail
Procurar portas deixadas abertas | usuários, chaves e papéis novos
Apagar o que não é seu | em todas as regiões
Avisar a AWS | caso no suporte
```

## 1. Desativar

**Desative**, não apague: a chave desativada para de funcionar na hora e continua visível para a investigação.

```bash
aws iam update-access-key --user-name robo-do-site \
  --access-key-id "$(cat .id)" --status Inactive
aws iam list-access-keys --user-name robo-do-site \
  --query 'AccessKeyMetadata[].[UserName,Status]' --output text
```

```text saída
robo-do-site	Inactive
```

Não sabe de quem é a chave? `aws sts get-access-key-info --access-key-id …` diz a conta.

O sistema que usava a chave vai parar. Pare assim mesmo. Uma hora de site fora do ar custa menos que uma madrugada de máquinas caras ligadas por outra pessoa.

## 2. Cortar sessões abertas

Com a chave, dá para pedir [credenciais temporárias](/conceitos/aws-sts), e estas **não morrem** com a chave. Esta política nega tudo o que foi emitido antes de agora:

```json cortar.json
{
  "Version": "2012-10-17",
  "Statement": [{
    "Effect": "Deny",
    "Action": "*",
    "Resource": "*",
    "Condition": { "DateLessThan": { "aws:TokenIssueTime": "2027-01-02T15:00:00Z" } }
  }]
}
```

No console, o papel do IAM tem um botão que faz o mesmo: **Revoke active sessions**.

## 3. Ver o que foi feito

O [CloudTrail](/conceitos/quem-fez-o-que-na-conta-no-cloudtrail) guarda 90 dias de ações de administração, sem configurar nada:

```bash
aws cloudtrail lookup-events --region us-east-1 \
  --lookup-attributes AttributeKey=AccessKeyId,AttributeValue=ID_DA_CHAVE \
  --query 'Events[].[EventTime,EventName,EventSource]' --output table
```

Os nomes contam a história. `GetCallerIdentity` e `List…` são alguém olhando em volta. `RunInstances`, `CreateUser` e `CreateAccessKey` são alguém se instalando.

## 4. Procurar a janela destrancada

| Onde olhar | O que não devia estar lá |
|---|---|
| Usuários e chaves do IAM | criados nas últimas horas |
| Papéis | relação de confiança com uma conta que você não conhece |
| Lambda e agendamentos | função que recria o acesso sozinha |
| EC2, ECS e SageMaker | máquinas grandes, em regiões que você não usa |
| SES | envio de e-mail em massa |

Passe em **todas** as regiões. Quem invade escolhe as que você não olha.

## 5. Falar com a AWS

Abra um caso em **Account and billing**, que é gratuito. Se a própria AWS achou a chave antes de você, ela já mandou um e-mail e colou na chave uma política que bloqueia o pior (`AWSCompromisedKeyQuarantine`). Sobre a cobrança, veja [a fatura assustou](/conceitos/a-fatura-assustou-como-agir-na-aws).

## Para não acontecer de novo

1. **Não tenha chave**. Programa na AWS usa [papel](/conceitos/papeis-para-ec2-ecs-e-lambda); CI usa [OIDC](/conceitos/oidc-acesso-sem-chave-para-o-github-actions-na-aws); pessoa usa `aws sso login`.
2. Ligue a checagem de segredos no repositório, que barra o envio.
3. Ligue o [GuardDuty](/conceitos/amazon-guardduty) em todas as regiões.

> [!atencao] "Apaguei o commit"
>
> O arquivo sai da tela e continua no histórico, nas cópias e nos robôs que já leram. Reescrever o histórico do Git é arrumação. **Quem protege é desativar a chave.**
