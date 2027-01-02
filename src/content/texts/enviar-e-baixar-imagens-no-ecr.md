> [!definicao]
>
> O **ECR** (*Elastic Container Registry*) é o **depósito de imagens** da AWS. Uma [imagem](/conceitos/camadas-de-imagem) é o pacote com o seu programa e tudo que ele precisa. Você a envia do seu computador ou do CI, e o ECS, o EKS e a Lambda a buscam na hora de rodar.

> [!analogia] O guarda-volumes da rodoviária
>
> Você entrega a mala e recebe um **canhoto**. Com ele, a mala sai em qualquer guichê. Quem não está na lista nem chega ao balcão. E o guarda-volumes é esperto: se a sua mala de hoje tem a mesma caixa de ontem, ele **não carrega a caixa de novo**, só anota que é a mesma.

```animacao
guarda-volumes-da-estacao-aws
```

## O endereço

**123456789012.dkr.ecr.sa-east-1.amazonaws.com/quitanda/api:1.4.0**

```fluxo
123456789012 | a conta
sa-east-1 | a região onde a imagem mora
quitanda/api | o repositório, um por programa
1.4.0 | a etiqueta, um apelido para aquele conteúdo
```

O nome verdadeiro é o **digest**, uma impressão digital como `sha256:9d1d…`. A etiqueta aponta para ele, e pode ser trocada. O digest, não.

## Criar o repositório

```bash
aws ecr create-repository --repository-name quitanda/api \
  --image-tag-mutability IMMUTABLE \
  --query 'repository.[repositoryUri,imageTagMutability]' --output text
```

```text saída
123456789012.dkr.ecr.sa-east-1.amazonaws.com/quitanda/api	IMMUTABLE
```

A resposta vem de um [emulador local](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack). Ele guarda o cadastro do repositório, e não recebe imagens.

`IMMUTABLE` faz a etiqueta valer para sempre. Sem isso, alguém publica outra coisa com o nome `1.4.0`, e duas máquinas rodam "a mesma versão" com códigos diferentes. Com a trava, o segundo envio é recusado:

```text Na AWS, ao repetir a etiqueta
tag invalid: The image tag '1.4.0' already exists in the 'quitanda/api' repository
and cannot be overwritten because the tag is immutable.
```

## Enviar

```bash enviar.sh
REGISTRO=123456789012.dkr.ecr.sa-east-1.amazonaws.com

aws ecr get-login-password \
  | docker login --username AWS --password-stdin $REGISTRO

docker build -t quitanda/api:1.4.0 .
docker tag quitanda/api:1.4.0 $REGISTRO/quitanda/api:1.4.0
docker push $REGISTRO/quitanda/api:1.4.0
```

O usuário é sempre a palavra `AWS`. A senha é um código temporário, que vale **12 horas**. Em um computador de trabalho, o auxiliar `amazon-ecr-credential-helper` faz esse login sozinho.

## Por que o segundo envio é rápido

Uma imagem é uma pilha de camadas. Aqui estão duas versões do mesmo programa, construídas de verdade, mudando só o `app.py`:

```dockerfile Dockerfile
FROM python:3-alpine
WORKDIR /app
COPY requirements.txt .
COPY app.py .
CMD ["python", "app.py"]
```

```text Comparando as duas imagens
camadas na versão 2: 7
iguais às da versão 1: 6
a enviar: 1
```

O `docker push` mostra isso como `Layer already exists`. A lição vale para o [Dockerfile](/conceitos/boas-praticas-de-dockerfile): o que muda pouco vem **antes** do que muda sempre.

## Quem pode o quê

Enviar e baixar são permissões diferentes. O servidor só baixa:

```json baixar.json
{
  "Version": "2012-10-17",
  "Statement": [
    { "Effect": "Allow", "Action": "ecr:GetAuthorizationToken", "Resource": "*" },
    { "Effect": "Allow",
      "Action": ["ecr:BatchGetImage", "ecr:GetDownloadUrlForLayer"],
      "Resource": "arn:aws:ecr:sa-east-1:123456789012:repository/quitanda/*" }
  ]
}
```

O `GetAuthorizationToken` precisa de `*`, porque o código de login vale para o registro inteiro. O CI ganha também as ações de envio, com [acesso sem chave](/conceitos/oidc-acesso-sem-chave-para-o-github-actions-na-aws).

## Os erros, e o que cada um diz

| Mensagem | Motivo |
| --- | --- |
| `no basic auth credentials` | O login expirou, ou foi feito em outra região |
| `name unknown: The repository … does not exist` | O repositório não foi criado, ou o nome tem erro |
| `denied: User … is not authorized` | Falta permissão de envio |
| `CannotPullContainerError`, no ECS | A tarefa não alcança o ECR: rede ou papel |

Sobre o segundo: o ECR aprendeu a **criar o repositório no primeiro envio**, desde que exista um modelo de criação para aquele prefixo. Sem modelo, o erro continua.

Em rede privada sem NAT, são três caminhos a abrir: dois [endpoints](/conceitos/interface-endpoints-na-aws) (`ecr.api` e `ecr.dkr`) e o [gateway do S3](/conceitos/gateway-endpoints-na-aws), porque as camadas moram no S3. Esquecer o S3 dá um erro confuso: o login funciona e o download trava.

## Um cache para o Docker Hub

O Docker Hub limita quantas imagens cada endereço baixa por hora. Com o **pull through cache**, o ECR busca uma vez, guarda a cópia e confere de novo a cada 24 horas:

```bash
docker pull 123456789012.dkr.ecr.sa-east-1.amazonaws.com/docker-hub/library/python:3.13-slim
```

Para o Docker Hub é preciso guardar um usuário no Secrets Manager, em um segredo com o prefixo `ecr-pullthroughcache/`.

## Quanto custa

Dez programas, cada um com 30 versões de 200 MB, sem contar camadas repetidas:

```text Conta do mês
ECR, imagens  60 GB  US$      6,00
----------------------------------
Total do mês         US$      6,00
```

Baixar na mesma região não cobra tráfego. Baixar em **outra** região, sim. Preços de 1º de janeiro de 2027. As [regras de limpeza](/conceitos/analise-de-vulnerabilidades-e-limpeza-no-ecr) evitam que esse número só cresça.

> [!nao] Um repositório por programa
>
> O ECR cobra por GB, e não por repositório. Separar por programa deixa a limpeza, a permissão e o histórico de cada um independentes.

> [!atencao] Não publique em `latest`
>
> Com `latest`, ninguém sabe o que está rodando, e a volta atrás não tem para onde voltar. Use o número da versão ou o código do commit.
