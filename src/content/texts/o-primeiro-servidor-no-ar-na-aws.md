> [!definicao]
>
> O **Amazon EC2** aluga computadores por segundo. Cada um se chama **instância**. Você escolhe o tamanho, o sistema e quem pode entrar, e em menos de um minuto ele está ligado.

> [!analogia] A banca alugada
>
> A Jandira aluga uma **banca pronta** em outra feira. Ela decide quatro coisas: o modelo da banca, o tamanho, em que corredor fica e por qual portão os clientes entram. Deixa também um **bilhete para o montador**: "ao abrir, ponha a placa e arrume as frutas".

```animacao
banca-alugada-aws
```

## As quatro escolhas

| Escolha | Nome na AWS | Nesta página |
|---|---|---|
| O que vem instalado | [AMI](/conceitos/amis-da-aws) | Amazon Linux 2023 |
| Tamanho | [tipo](/conceitos/familias-e-tamanhos-do-ec2) | `t4g.micro`: 2 processadores e 1 GB |
| Onde fica | [sub-rede](/conceitos/sub-redes-publicas-e-privadas-na-aws) | a pública, que já vem na conta |
| Quem entra | [security group](/conceitos/security-groups-e-network-acls-na-aws) | porta 80, para qualquer pessoa |

## O bilhete para o montador

Este script roda **uma vez**, no primeiro ligar. Chama-se *user data*.

```bash preparar.sh
#!/bin/bash
dnf install -y nginx
echo '<h1>Quitanda da Jandira: aberta!</h1>' > /usr/share/nginx/html/index.html
systemctl enable --now nginx
```

## O portão

```bash portao.sh
SG=$(aws ec2 create-security-group --group-name quitanda-site \
  --description "site da quitanda" --query GroupId --output text)

aws ec2 authorize-security-group-ingress --group-id $SG \
  --protocol tcp --port 80 --cidr 0.0.0.0/0 \
  --query 'SecurityGroupRules[].[IpProtocol,FromPort,CidrIpv4]' --output text
```

```text saída
tcp	80	0.0.0.0/0
```

`0.0.0.0/0` quer dizer "qualquer endereço da internet". Para um site, está certo. Para a porta 22, que dá acesso à máquina, **nunca**.

## Ligar

```bash
AMI=$(aws ssm get-parameter --query Parameter.Value --output text \
  --name /aws/service/ami-amazon-linux-latest/al2023-ami-kernel-default-arm64)

aws ec2 run-instances --image-id $AMI --instance-type t4g.micro \
  --security-groups quitanda-site \
  --user-data file://preparar.sh \
  --metadata-options HttpTokens=required \
  --tag-specifications 'ResourceType=instance,Tags=[{Key=Name,Value=quitanda-site}]' \
  --query 'Instances[0].[InstanceType,State.Name]' --output text
```

Três detalhes que fazem diferença:

- O número da imagem **muda por região e a cada atualização**. Por isso perguntamos à AWS qual é a mais nova, em vez de colar um `ami-0abc…` de tutorial.
- `HttpTokens=required` fecha uma porta antiga de roubo de credenciais, explicada em [metadados da instância](/conceitos/metadados-da-instancia-imdsv2-no-ec2).
- A etiqueta `Name` é o que aparece na lista do console.

Depois de ligada, pegue o endereço público e abra no navegador:

```bash
aws ec2 describe-instances --filters Name=tag:Name,Values=quitanda-site \
  --query 'Reservations[].Instances[].PublicIpAddress' --output text
```

Este é um exemplo para a **sua conta**: um emulador cadastra a máquina, mas não liga computador nenhum.

## Não abriu. E agora?

```ramos
O navegador fica carregando para sempre?
Sim, não chega resposta -> Porta fechada no security group, ou sub-rede sem saída
Não, aparece "conexão recusada" -> A máquina está no ar, e o nginx não
Abre, mas mostra outra página -> O script do primeiro ligar falhou no meio
```

O resultado do script fica em `/var/log/cloud-init-output.log`, dentro da máquina. Entre por [Session Manager](/conceitos/conectar-com-session-manager-no-ec2), sem abrir a porta 22.

## Quanto custa e como parar

```text Um mês ligado, com 8 GB de disco
EC2 t4g.micro          730 horas  US$      9,78
Disco EBS gp3               8 GB  US$      1,22
Endereço IPv4 público  730 horas  US$      3,65
-----------------------------------------------
Total do mês                      US$     14,65
```

```text O mesmo mês, com a máquina parada
Disco EBS gp3  8 GB  US$      1,22
----------------------------------
Total do mês         US$      1,22
```

- **Parar** (`stop-instances`): desliga, como o botão do computador. O disco fica, e cobra.
- **Encerrar** (`terminate-instances`): devolve a máquina. O disco principal vai junto, e não volta.

> [!atencao] Uma máquina é um ponto único
>
> Este servidor serve para aprender. Se ele travar às 3 da manhã, o site cai e só volta quando alguém acordar. Em produção, são pelo menos duas máquinas em lugares diferentes, atrás de um [balanceador](/conceitos/application-load-balancer-alb).
