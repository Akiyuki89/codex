> [!definicao]
>
> O **Session Manager** abre um terminal em um servidor sem porta aberta e sem chave SSH. Como fazer a primeira conexão está em [outro artigo](/conceitos/conectar-com-session-manager-no-ec2). Aqui, o assunto é usá-lo em um **time**: quem entra onde, o que fica gravado e como chegar ao banco privado.

> [!analogia] A portaria com registro
>
> Antes, cada morador tinha uma cópia da chave do prédio. Quem saía levava a cópia. Agora há uma **portaria**: a pessoa mostra o documento, o porteiro olha a lista, abre **aquela** porta e anota a hora. Demitiu alguém? Risca-se um nome da lista, e nenhuma fechadura muda.

```animacao
portaria-com-registro-aws
```

## Quem entra em qual máquina

A etiqueta da máquina faz o papel da lista. Esta política deixa o time da loja entrar só nas máquinas da loja, e fora de produção:

```json time-da-loja.json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": "ssm:StartSession",
      "Resource": "arn:aws:ec2:sa-east-1:123456789012:instance/*",
      "Condition": {
        "StringEquals": {
          "ssm:resourceTag/sistema": "loja",
          "ssm:resourceTag/ambiente": ["testes", "homologacao"]
        }
      }
    },
    {
      "Effect": "Allow",
      "Action": "ssm:StartSession",
      "Resource": "arn:aws:ssm:sa-east-1::document/AWS-StartPortForwardingSessionToRemoteHost"
    },
    {
      "Effect": "Allow",
      "Action": ["ssm:TerminateSession", "ssm:ResumeSession"],
      "Resource": "arn:aws:ssm:*:*:session/${aws:username}-*"
    }
  ]
}
```

A terceira frase deixa cada pessoa encerrar só as **próprias** sessões.

```bash
M=arn:aws:ec2:sa-east-1:123456789012:instance/i-0a1b2c3d4e5f67890
P="--identidade time-da-loja.json --contexto aws:username=rui"
python3 decide.py ssm:StartSession $M $P --contexto ssm:resourceTag/sistema=loja --contexto ssm:resourceTag/ambiente=testes
python3 decide.py ssm:StartSession $M $P --contexto ssm:resourceTag/sistema=loja --contexto ssm:resourceTag/ambiente=producao
python3 decide.py ssm:StartSession $M $P
```

```text conferido com a calculadora de políticas desta trilha
PERMITIDO  ssm:StartSession em arn:aws:ec2:sa-east-1:123456789012:instance/i-0a1b2c3d4e5f67890
NEGADO     ssm:StartSession em arn:aws:ec2:sa-east-1:123456789012:instance/i-0a1b2c3d4e5f67890
           ninguém permitiu (negação implícita)
NEGADO     ssm:StartSession em arn:aws:ec2:sa-east-1:123456789012:instance/i-0a1b2c3d4e5f67890
           ninguém permitiu (negação implícita)
```

Máquina **sem etiqueta** não abre para ninguém do time. É o comportamento certo, e a primeira dúvida de quem cria uma máquina à mão.

Quem pode **mudar etiquetas** pode se dar acesso. Proteja também essa ação.

## O túnel até o banco

O banco fica em sub-rede privada. Uma máquina pequena, ou uma task do ECS, serve de ponto de passagem:

**Do seu computador ao banco**

```fluxo
Seu computador | abre a porta 5433 local
Session Manager | leva o tráfego, cifrado
Máquina de passagem | sem porta aberta para fora
Banco | vê a conexão chegando da rede interna
```

```bash o comando
aws ssm start-session --target i-0a1b2c3d4e5f67890 \
  --document-name AWS-StartPortForwardingSessionToRemoteHost \
  --parameters '{"host":["loja.abc123.sa-east-1.rds.amazonaws.com"],"portNumber":["5432"],"localPortNumber":["5433"]}'
```

Depois, o programa do banco conecta em `localhost:5433`. A senha do banco continua necessária: o túnel leva até a porta, e não passa por ela.

## O que fica gravado

| Registro | Onde | Mostra |
|---|---|---|
| Quem abriu e fechou, e quando | CloudTrail | sempre |
| Tudo o que apareceu na tela | CloudWatch Logs ou S3, se você ligar | o terminal inteiro |
| O que passou pelo túnel | nenhum | só que ele existiu |

A última linha é um limite real. Para saber quais consultas rodaram, ligue a auditoria **do banco**.

O registro da tela guarda senhas digitadas. Mande para um lugar com acesso restrito.

## Produção: entrada com pedido

Para máquinas sensíveis, há o acesso **na hora** (*just-in-time node access*): a pessoa pede, alguém aprova, e a permissão dura um período. Ele é pago por hora de máquina coberta; o Session Manager comum não cobra nas instâncias do EC2. Máquinas de fora da AWS pagam por sessão desde 2026.

## Um número para acompanhar

Conte quantas vezes por semana alguém entra em produção, e pergunte o motivo.

```ramos
Por que alguém precisou entrar?
Ler um log -> envie os logs para o CloudWatch
Reiniciar um programa -> um runbook faz, com registro
Rodar um comando em dez máquinas -> Run Command
Investigar algo novo -> é para isso que a porta existe
```

> [!atencao] O acesso que escapa pelo papel da máquina
>
> Dentro da máquina, a pessoa usa as permissões **da máquina**. Se ela pode ler todos os segredos, quem entra também pode. Limitar a porta sem limitar o papel da instância protege metade.
