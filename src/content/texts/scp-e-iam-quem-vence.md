> [!definicao]
>
> A pergunta "quem vence, a SCP ou o IAM?" parte de uma ideia errada. Não há disputa. Para uma ação acontecer, a [SCP](/conceitos/o-que-e-uma-scp) precisa **deixar** e o IAM precisa **conceder**. Faltou um dos dois, a resposta é não.

> [!analogia] A altura da porta e a chave
>
> Para o caminhão entrar no galpão, duas coisas: a **altura** da porta deixar e o motorista ter a **chave**. Porta alta não abre sozinha. Chave na mão não faz o caminhão encolher. Discutir qual das duas "manda" não leva a caixa para dentro.

```animacao
altura-e-chave-aws
```

## A tabela das quatro combinações

| SCP | IAM | Resultado |
| --- | --- | --- |
| Permite | Permite | **Passa** |
| Permite | Nada diz | Negado, falta conceder |
| Nega ou nada diz | Permite | Negado, passou do teto |
| Nega | Nega | Negado |

## Sete situações

Um teste com a mesma [calculadora](/conceitos/como-a-aws-decide-permitir-ou-negar), para as contas de produção da quitanda. Nessa OU, a SCP permite tudo, menos apagar bancos e sair de São Paulo:

```json scp-producao.json
{
  "Version": "2012-10-17",
  "Statement": [
    { "Effect": "Allow", "Action": "*", "Resource": "*" },
    { "Effect": "Deny", "Action": "rds:DeleteDB*", "Resource": "*" },
    { "Effect": "Deny", "Action": "ec2:*", "Resource": "*",
      "Condition": { "StringNotEquals": { "aws:RequestedRegion": "sa-east-1" } } }
  ]
}
```

```bash casos.sh
d="python3 decide.py"; sp="--contexto aws:RequestedRegion=sa-east-1"; us="--contexto aws:RequestedRegion=us-west-2"
echo "1 administrador apaga o banco";     $d rds:DeleteDBInstance "*" --scp scp-producao.json --identidade administrador.json $sp
echo "2 leitora lê arquivo";              $d s3:GetObject "*"        --scp scp-producao.json --identidade leitora.json $sp
echo "3 leitora cria máquina";            $d ec2:RunInstances "*"    --scp scp-producao.json --identidade leitora.json $sp
echo "4 administrador em Oregon";         $d ec2:RunInstances "*"    --scp scp-producao.json --identidade administrador.json $us
echo "5 dois níveis, um não cita o RDS";  $d rds:CreateDBInstance "*" --scp scp-producao.json --scp so-s3-e-ec2.json --identidade administrador.json $sp
```

```text saída
1 administrador apaga o banco
NEGADO     rds:DeleteDBInstance em *
           Deny explícito em scp-producao.json (scp)
2 leitora lê arquivo
PERMITIDO  s3:GetObject em *
3 leitora cria máquina
NEGADO     ec2:RunInstances em *
           ninguém permitiu (negação implícita)
4 administrador em Oregon
NEGADO     ec2:RunInstances em *
           Deny explícito em scp-producao.json (scp)
5 dois níveis, um não cita o RDS
NEGADO     rds:CreateDBInstance em *
           so-s3-e-ec2.json (scp) não permite
```

O caso 5 é o da SCP **por lista de permissão**. Uma OU de cima diz "só S3 e EC2". A de baixo diz "tudo". O RDS não passa, porque **cada nível** precisa permitir. Não adianta a OU de baixo ser generosa.

Duas situações não cabem na calculadora:

**6. O mesmo `DeleteDBInstance`, na conta de gestão.** Passa. SCPs não a alcançam.

**7. O Auto Scaling cria uma máquina que a pessoa não poderia criar.** Passa. Quem pede é um [service-linked role](/conceitos/service-linked-roles-e-papeis-de-servico-na-aws).

## "A SCP não está funcionando"

```ramos
O pedido passou e não deveria?
A conta é a de gestão -> SCP não vale ali. Tire as cargas dela
O tipo de política está desligado na raiz -> enable-policy-type
A SCP está na OU errada -> list-policies-for-target na conta e em cada pai
Quem pediu é de outra conta, pela política do bucket -> Caso de RCP
Quem pediu é um serviço -> Service-linked role
```

E o contrário, o pedido que **deveria** passar:

```ramos
A mensagem diz o quê?
explicit deny in a service control policy -> Há um Deny. Procure pela ação ou pela condição de região
no service control policy allows -> Falta Allow em algum nível. Alguém soltou a FullAWSAccess
no identity-based policy allows -> A SCP está inocente. O problema é o papel
```

## Ver o que pesa sobre uma conta

```bash peso.sh
ALVO=$(cat conta.txt)
while [ -n "$ALVO" ] && [ "$ALVO" != None ]; do
  echo "$(echo $ALVO | cut -c1-2)  $(aws organizations list-policies-for-target --target-id $ALVO \
    --filter SERVICE_CONTROL_POLICY --query 'Policies[].Name' --output text)"
  ALVO=$(aws organizations list-parents --child-id $ALVO --query 'Parents[0].Id' --output text 2>/dev/null)
done
```

```text saída: da conta até a raiz
conta  FullAWSAccess
OU     FullAWSAccess	producao
raiz   FullAWSAccess
```

O roteiro sobe da conta para os pais e mostra as SCPs de cada nível. Diante de um `AccessDenied` estranho, é a primeira coisa a rodar.

## Onde pôr cada regra

| A regra é… | Lugar |
| --- | --- |
| "Nunca, para ninguém" | SCP |
| "Este programa precisa disto" | IAM |
| "Esta equipe cria papéis, até aqui" | [Permissions boundary](/conceitos/permissions-boundaries-na-aws) |
| "Meus dados não saem" | RCP |

Uma SCP com o nome de um time dentro é sinal de que a regra está no lugar errado.

> [!nao] Simular não mostra tudo
>
> O simulador de políticas do IAM considera SCPs quando você o roda sobre uma identidade de conta-membro, **mas** ignora as SCPs que têm condições. Para essas, teste em uma conta de ensaio.

> [!atencao] Não resolva com mais Allow
>
> Diante de um `explicit deny`, acrescentar `AdministratorAccess` ao papel não muda nada, e deixa para trás um administrador novo que ninguém pediu.
