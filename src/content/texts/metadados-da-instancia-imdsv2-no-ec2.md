> [!definicao]
>
> **Metadados** são os dados que a instância pode consultar sobre si mesma: o número, a zona, o IP e as **credenciais temporárias** do papel dela. Ficam em `http://169.254.169.254`, um endereço que só responde **de dentro** da máquina. O **IMDSv2** é a versão que exige um bilhete para perguntar.

> [!analogia] O guichê do vestiário
>
> No vestiário do mercado há um guichê que entrega a chave do cofre do setor. Antes, quem **passasse um papel** por baixo do vidro recebia a chave, mesmo que o papel tivesse sido trazido por um entregador inocente a mando de outro. Agora é preciso ir **em pessoa**, pegar uma senha e mostrar a senha no segundo pedido. Entregador nenhum faz as duas coisas.

```animacao
guiche-do-vestiario-aws
```

## Por que ele existe

Um programa no servidor precisa ler o S3. Escrever uma chave no arquivo de configuração é a pior saída: ela vaza com o arquivo. Com um [papel](/conceitos/papeis-para-ec2-ecs-e-lambda), a AWS gera credenciais que duram poucas horas e as deixa nesse endereço interno. O SDK busca e renova sozinho. Você não vê nada disso, e é bom que seja assim.

## O golpe que a versão 1 permite

Suponha que o site da quitanda tenha uma função "mostrar a foto a partir de um endereço". A pessoa manda um link, e o **servidor** vai buscar. Se alguém manda o link `http://169.254.169.254/…`, o servidor busca também, porque para ele é um endereço como outro qualquer. E devolve na tela as credenciais da máquina.

Esse truque se chama **SSRF**: fazer o servidor pedir em seu nome. Na versão 1 funcionava, porque um `GET` comum era suficiente.

Para ver a diferença sem uma instância, este exemplo usa um guichê de mentira no próprio computador, com as mesmas regras de cabeçalho da documentação:

```bash pedido-simples.sh
curl -s http://169.254.169.254/latest/meta-data/iam/security-credentials/
```

```text Com a versão 1 aceita
quitanda-web
```

```text Com a versão 2 obrigatória
401 Unauthorized
```

Na versão 1 veio o nome do papel. Mais um pedido com esse nome no fim traria as credenciais.

## Como se pergunta na versão 2

```bash pedido-v2.sh
IMDS=http://169.254.169.254
BILHETE=$(curl -s -X PUT $IMDS/latest/api/token \
  -H "X-aws-ec2-metadata-token-ttl-seconds: 300")

curl -s $IMDS/latest/meta-data/iam/security-credentials/ \
  -H "X-aws-ec2-metadata-token: $BILHETE"
```

```text saída
quitanda-web
```

Primeiro um `PUT` com cabeçalho próprio, depois o `GET` com o bilhete. Uma função do tipo "busque este link" quase nunca deixa escolher o método **e** os cabeçalhos. É essa a barreira. O bilhete vale de 1 segundo a 6 horas.

Há mais uma trava: o `PUT` com o cabeçalho `X-Forwarded-For`, típico de um intermediário repassando o pedido, é recusado.

## Tornar obrigatória

Na criação, `--metadata-options HttpTokens=required`. Em uma máquina que já existe:

```bash exigir.sh
ID=$(aws ec2 describe-instances --query 'Reservations[0].Instances[0].InstanceId' --output text)
aws ec2 modify-instance-metadata-options --instance-id $ID \
  --http-tokens required --http-put-response-hop-limit 2 \
  --query 'InstanceMetadataOptions.[HttpTokens,HttpPutResponseHopLimit]' --output text
```

```text saída
required	2
```

Aqui a resposta vem do [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack). Para a conta inteira, por região:

```bash
aws ec2 modify-instance-metadata-defaults --http-tokens required --http-put-response-hop-limit 2
aws ec2 modify-instance-metadata-defaults --http-tokens-enforced enabled
```

O primeiro muda o **padrão** das máquinas novas. O segundo **recusa** criar máquina que aceite a versão 1, mesmo que alguém peça.

## O erro do contêiner

O programa roda na máquina, passa a rodar em Docker na mesma máquina, e de repente:

```text Mensagem típica do SDK em Python
botocore.exceptions.NoCredentialsError: Unable to locate credentials
```

A resposta do `PUT` sai com um limite de **saltos** de rede igual a 1. O contêiner está um salto além, e a resposta morre no caminho. Com `hop-limit 2`, ela chega. É uma trava de propósito: se os contêineres **não** devem usar o papel da máquina, deixe em 1. No [ECS](/conceitos/cluster-task-definition-e-service-no-ecs) e no [EKS](/conceitos/permissoes-para-pods-no-eks), cada um recebe o seu próprio papel por outro caminho.

## Antes de desligar a versão 1

A métrica `MetadataNoToken`, no CloudWatch, conta quantos pedidos ainda chegam sem bilhete. Zero por duas semanas é sinal verde. Se não zera, procure SDK antigo ou script com `curl`.

> [!nao] Há coisas úteis ali
>
> `placement/availability-zone`, `instance-type` e `spot/instance-action`, que avisa dois minutos antes de uma [instância Spot](/conceitos/instancias-spot-na-aws) ser retomada. Ligando a opção `InstanceMetadataTags`, as etiquetas também aparecem.

> [!atencao] O papel ainda manda
>
> O IMDSv2 dificulta o roubo, e não conserta um papel que pode tudo. Se a máquina só lê um bucket, o papel dela só deve [ler aquele bucket](/conceitos/menor-privilegio-na-pratica-na-aws).
