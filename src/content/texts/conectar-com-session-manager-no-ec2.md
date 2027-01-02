> [!definicao]
>
> O **Session Manager** abre um terminal dentro da instância **sem SSH**. Não há porta 22 aberta, não há arquivo de chave para guardar e não é preciso IP público. Quem pode entrar é decidido pelas permissões do [IAM](/conceitos/usuarios-grupos-e-papeis-na-aws).

> [!analogia] O rádio do vigia
>
> No galpão antigo, quem queria falar com o vigia batia no portão, e qualquer um podia bater. Agora o vigia tem um **rádio**: é ele quem chama a central, de dentro, e fica na escuta. A central confere quem você é e passa a conversa. O portão pode ficar **trancado para sempre**.

```animacao
radio-do-vigia-aws
```

## Por que abandonar a porta 22

Com SSH, a porta fica à vista da internet inteira, e a chave é um arquivo. Arquivo se copia, vai por mensagem, fica no computador de quem já saiu da empresa. E o servidor só sabe que "ec2-user" entrou, porque todo mundo usa o mesmo nome.

## Como funciona

**Uma sessão, passo a passo**

```fluxo
Agente | um programa já instalado no Amazon Linux e no Ubuntu oficiais
Saída | o agente abre uma conexão para a AWS, na porta 443
Você | roda start-session com a sua identidade
IAM | confere se você pode abrir sessão naquela máquina
Canal | a AWS costura as duas conexões, cifradas
Registro | o CloudTrail anota quem, quando e onde
```

Repare no sentido: a instância **liga para fora**. Por isso funciona em sub-rede privada, com o security group sem nenhuma regra de entrada.

## Os três requisitos

**1. Agente.** Vem nas AMIs oficiais do Amazon Linux 2023 e do Ubuntu.

**2. Permissão da máquina.** Um papel com a política `AmazonSSMManagedInstanceCore`:

```bash
aws iam attach-role-policy --role-name quitanda-web \
  --policy-arn arn:aws:iam::aws:policy/AmazonSSMManagedInstanceCore
aws iam list-attached-role-policies --role-name quitanda-web --query 'AttachedPolicies[].PolicyName' --output text
```

```text saída
AmazonSSMManagedInstanceCore
```

Há um atalho para a conta inteira: a **Default Host Management Configuration** dá essa permissão a toda instância que use [IMDSv2](/conceitos/metadados-da-instancia-imdsv2-no-ec2), sem papel em cada uma.

**3. Caminho.** A máquina precisa alcançar a AWS na porta 443: por IP público, por [NAT](/conceitos/nat-gateway-na-aws) ou por [endpoints](/conceitos/interface-endpoints-na-aws) dentro da VPC.

## Entrar

No seu computador, instale a CLI e o complemento `session-manager-plugin`. Depois:

```bash
aws ssm start-session --target i-0a1b2c3d4e5f67890
```

Para usar um banco privado como se estivesse no seu computador, a mesma sessão vira um túnel:

```bash
aws ssm start-session --target i-0a1b2c3d4e5f67890 \
  --document-name AWS-StartPortForwardingSessionToRemoteHost \
  --parameters host=quitanda.abc123.sa-east-1.rds.amazonaws.com,portNumber=5432,localPortNumber=5432
```

A sessão em si não roda em emulador: estes dois comandos são para a sua conta. Quem não quer instalar nada usa o botão **Connect** do console, aba Session Manager.

## Quem pode entrar onde

A permissão pode olhar a etiqueta da máquina. Esta deixa a equipe entrar só no ambiente de teste:

```json so-teste.json
{
  "Version": "2012-10-17",
  "Statement": [
    { "Effect": "Allow",
      "Action": "ssm:StartSession",
      "Resource": "arn:aws:ec2:sa-east-1:123456789012:instance/*",
      "Condition": { "StringEquals": { "ssm:resourceTag/Ambiente": "teste" } } },
    { "Effect": "Allow",
      "Action": "ssm:StartSession",
      "Resource": "arn:aws:ssm:sa-east-1:123456789012:document/SSM-SessionManagerRunShell" },
    { "Effect": "Allow",
      "Action": ["ssm:TerminateSession", "ssm:ResumeSession"],
      "Resource": "arn:aws:ssm:*:*:session/${aws:userid}-*" }
  ]
}
```

O segundo bloco é o que muita gente esquece. Sem citar o **documento** da sessão, a pessoa poderia usar outros documentos, como o do túnel.

## O erro clássico

```text A mensagem
An error occurred (TargetNotConnected) when calling the StartSession operation:
i-0a1b2c3d4e5f67890 is not connected.
```

Ela diz que o rádio do vigia está mudo. Siga a ordem:

```ramos
Por que o agente não chamou?
Sem papel ou sem a política -> Anexe e espere alguns minutos, ou reinicie o agente
Sub-rede privada sem NAT e sem endpoint -> Falta o caminho
Security group sem saída na 443 -> Libere a saída
Imagem própria ou antiga -> O agente pode não estar instalado
```

Para ver quem está na escuta: `aws ssm describe-instance-information`.

## Quanto custa

A sessão no EC2 é gratuita. O que pode custar é o caminho. Em uma rede sem NAT, são dois endpoints, `ssm` e `ssmmessages`, em uma zona:

```text Conta do mês
Interface endpoint, por AZ  1.460 horas  US$     30,66
------------------------------------------------------
Total do mês                             US$     30,66
```

Preços de 1º de janeiro de 2027. Agentes antigos, de antes da versão 3.3.40, pedem ainda um terceiro, o `ec2messages`.

| Forma de entrar | Porta aberta | Precisa de | Duração |
| --- | --- | --- | --- |
| Session Manager | Nenhuma | Agente e papel | Configurável |
| EC2 Instance Connect Endpoint | 22, só para o endpoint | Um endpoint grátis na VPC | Até 1 hora |
| SSH direto | 22 para alguém | Chave e IP público | Livre |

> [!nao] Guardar o que foi digitado
>
> Dá para mandar a transcrição da sessão para o S3 ou para o CloudWatch Logs. Avise a equipe, e lembre que uma senha digitada também seria gravada.

> [!atencao] Entrar deve ser raro
>
> Se toda semana alguém entra para consertar a mesma coisa, o conserto pertence à [imagem](/conceitos/amis-da-aws) ou ao [user data](/conceitos/user-data-preparar-ao-ligar-no-ec2). Máquina ajustada à mão ninguém sabe refazer.
