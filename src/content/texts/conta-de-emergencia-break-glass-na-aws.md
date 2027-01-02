> [!definicao]
>
> **Break glass** ("quebre o vidro") é um acesso poderoso, guardado para quando o caminho normal **não funciona**: o provedor de login caiu, alguém apagou o Identity Center, uma [SCP](/conceitos/o-que-e-uma-scp) trancou todo mundo. Ele existe, quase nunca é usado e **faz barulho** quando é.

> [!analogia] O martelinho do ônibus
>
> Ao lado da janela do ônibus há um martelinho preso por um lacre. Ele não serve para arejar o ônibus em dia quente. Serve para **um** momento. Está à vista de todos, qualquer um sabe usar, e o lacre rompido conta ao motorista o que houve.

```animacao
martelinho-do-onibus-aws
```

## Quando o vidro se quebra

| Situação | Quebra? |
| --- | --- |
| O provedor de identidade está fora, e a loja também | Sim |
| Uma mudança tirou o acesso de todos | Sim |
| A conta foi invadida e é preciso agir já | Sim |
| O Davi esqueceu o celular do MFA | **Não**. Há um processo para isso |
| A aprovação está demorando | **Não** |

Escreva essa lista antes. Às três da manhã, tudo parece emergência.

## Como montar

```arvore
emergencia
├── dois-usuarios-do-IAM  # na conta de gestão ou em uma dedicada, sem depender do Identity Center
│   ├── quebra-vidro-1  # guardado com a Ana
│   └── quebra-vidro-2  # guardado com a Rute
├── chave-fisica  # uma FIDO2 para cada, em cofres diferentes
├── sem-chave-de-acesso  # só console, nada de chave fixa
└── papel-em-cada-conta  # quitanda-emergencia, que confia só nos dois
```

É o raro caso em que um **usuário do IAM** é a resposta certa. Ele não depende de nada que possa estar quebrado junto.

O root **não** é o quebra-vidro. Ele continua guardado para as [poucas tarefas que só ele faz](/conceitos/usuario-root-e-mfa-na-aws), e nas contas-membro pode nem ter senha.

O papel de destino aceita só os dois usuários e exige o segundo fator:

```json confianca.json
{
  "Version": "2012-10-17",
  "Statement": [{
    "Effect": "Allow",
    "Principal": { "AWS": [
      "arn:aws:iam::123456789012:user/quebra-vidro-1",
      "arn:aws:iam::123456789012:user/quebra-vidro-2"
    ] },
    "Action": "sts:AssumeRole",
    "Condition": {
      "Bool": { "aws:MultiFactorAuthPresent": "true" },
      "NumericLessThan": { "aws:MultiFactorAuthAge": "3600" }
    }
  }]
}
```

```bash
aws iam create-role --role-name quitanda-emergencia --assume-role-policy-document file://confianca.json \
  --max-session-duration 3600 --tags Key=uso,Value=emergencia --query 'Role.[RoleName,MaxSessionDuration]' --output text
aws iam attach-role-policy --role-name quitanda-emergencia --policy-arn arn:aws:iam::aws:policy/AdministratorAccess
aws iam list-access-keys --user-name quebra-vidro-1 --query 'length(AccessKeyMetadata)'
```

```text saída
quitanda-emergencia	3600
0
```

O `0` é importante: nenhuma chave fixa. Coloque o papel como exceção nas SCPs que podem trancar a empresa, como a [de região](/conceitos/escrever-a-primeira-scp). **Não** o coloque como exceção na que protege os registros.

## O alarme

Uma regra do EventBridge que dispara quando alguém assume o papel:

```json alarme.json
{
  "source": ["aws.sts"],
  "detail-type": ["AWS API Call via CloudTrail"],
  "detail": {
    "eventName": ["AssumeRole"],
    "requestParameters": { "roleArn": [{ "suffix": ":role/quitanda-emergencia" }] }
  }
}
```

Antes de confiar nela, teste o filtro com um evento de exemplo:

```bash
for papel in quitanda-emergencia quitanda-recibos; do
  printf '%-22s ' $papel
  aws events test-event-pattern --event-pattern file://alarme.json --event file://$papel.json --query Result
done
```

```text saída
quitanda-emergencia    true
quitanda-recibos       false
```

O aviso vai para **todos** os responsáveis, e não só para quem está de plantão. Crie a regra em cada região, porque o STS é regional, e outra para o **login no console** dos dois usuários.

## Durante e depois

**O uso de verdade**

```fluxo
Abrir | Anotar hora, motivo e quem está junto
Entrar | Chave física, papel de emergência, uma hora
Consertar | Só o que devolve o acesso normal
Sair | Voltar ao login comum assim que ele responder
Contar | No dia seguinte: o que houve e o que muda
```

## O treino

Duas vezes por ano, com hora marcada, alguém que **não** montou o esquema tenta entrar. O treino encontra sempre as mesmas coisas: a chave física sumiu, o PIN foi esquecido, a pessoa saiu da empresa, a SCP nova bloqueia o papel, o e-mail do alarme vai para uma lista morta.

Um quebra-vidro nunca testado é uma esperança, e não um plano.

## Quanto custa

Usuários e papéis do IAM são gratuitos. O custo são duas ou quatro chaves FIDO2 e duas manhãs por ano.

> [!nao] Nunca uma pessoa só
>
> Dois usuários, dois cofres, duas pessoas. Se a Ana estiver em um avião, a Rute abre. E nenhuma das duas consegue usar sem a outra ficar sabendo.

> [!atencao] O atalho que vira rotina
>
> Se o quebra-vidro é usado todo mês, o problema é o caminho normal. Conserte a permissão que falta no dia a dia, em vez de se acostumar com o alarme tocando.
