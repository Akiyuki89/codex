> [!definicao]
>
> A **AWS** roda .NET tão bem quanto qualquer linguagem. O que muda é o nome das coisas. Para uma API comum, você entrega uma **imagem** de container, e a AWS cuida das máquinas. Para funções pequenas, existe o **Lambda**.

> [!analogia] A feira grande
>
> A feira tem trezentas barracas, e quem chega se perde. Mas quem quer fazer **feijoada** passa por cinco. Uma API precisa de um lugar para rodar, um banco, um lugar para segredos, um para registros e uma porta com HTTPS. O resto da feira fica para outro domingo.

```animacao
feira-grande-cs
```

## Onde rodar

```ramos
Como é o seu caso?
Uma API em container, sem complicação -> ECS Express Mode
Vários serviços, rede sob controle -> ECS com Fargate
Poucos pedidos, ou em rajadas -> Lambda
A equipe já vive no Kubernetes -> EKS
Uma pasta publicada, sem container -> Elastic Beanstalk
```

O **App Runner**, que muitos tutoriais ainda indicam, fechou para clientes novos em 30 de abril de 2026. Quem já usava continua. A própria AWS aponta o **ECS Express Mode** como caminho: a partir da imagem, ele cria o serviço, o balanceador, o HTTPS, a escala e os registros.

## Do projeto ao registro de imagens

```bash terminal
aws ecr create-repository --repository-name lavanderia
aws ecr get-login-password | docker login --username AWS --password-stdin \
  123456789012.dkr.ecr.sa-east-1.amazonaws.com

dotnet publish src/Api -t:PublishContainer \
  -p:ContainerRegistry=123456789012.dkr.ecr.sa-east-1.amazonaws.com \
  -p:ContainerRepository=lavanderia -p:ContainerImageTag=9c1f2e7
```

Dali, crie o serviço no console ou, melhor, com [Terraform](/conceitos/ecs-fargate-com-terraform), para poder repetir.

## Duas funções, dois papéis

| Função do IAM | Serve para |
| --- | --- |
| De **execução** | O ECS baixar a imagem e ler os segredos |
| Da **tarefa** | A sua API chamar S3, SQS e outros |

Trocar as duas é o erro que mais gasta tarde. "Não consegue baixar a imagem" é a primeira. `AccessDenied` dentro da API é a segunda.

## Nada de chave no código

```csharp trecho
builder.Services.AddAWSService<IAmazonS3>();      // pacote AWSSDK.Extensions.NETCore.Setup
```

O SDK procura a identidade sozinho: na sua máquina, o perfil do `aws configure sso`. No ECS, a função da tarefa. Se você está escrevendo `new AmazonS3Client("chave", "senha")`, pare.

## Segredos

Na definição da tarefa, o segredo vira uma variável, e a API nem sabe de onde veio:

```json trecho da definição da tarefa
"secrets": [{
  "name": "ConnectionStrings__Loja",
  "valueFrom": "arn:aws:secretsmanager:sa-east-1:123456789012:secret:loja-banco"
}]
```

Se o segredo for trocado, a API só vê o novo na próxima vez que **ligar**.

## Atrás do balanceador

O balanceador fala HTTPS com o mundo e HTTP com a API. Ligue o `UseForwardedHeaders`, como em [um servidor com Nginx](/conceitos/aspnet-em-um-servidor-linux-com-nginx), aceitando a faixa de endereços da sua rede. E aponte a checagem de saúde para `/pronto`.

## Registros e rastros

O que a API escreve no console vai para o **CloudWatch**. Escreva em JSON, e dê um **prazo** para guardar: sem ele, o log fica para sempre, e a conta cresce em silêncio. Para rastros, um coletor do OpenTelemetry ao lado manda para o X-Ray.

## O banco

**RDS** com PostgreSQL, em uma rede sem acesso da internet. O grupo de segurança do banco aceita só o grupo da API. Com a autenticação do IAM, até a senha some: o Npgsql recebe um token novo a cada poucos minutos, pelo `UsePeriodicPasswordProvider`.

> [!nao] Peça menos memória
>
> No Fargate, paga-se pelo tamanho **pedido**, e não pelo usado. Uma API pequena em .NET vive bem com meio processador e 1 GB. Comece baixo, olhe o gráfico, e suba.

> [!atencao] Região e rede custam
>
> O tráfego **entre zonas** e o NAT Gateway aparecem na conta de quem não esperava. Crie um alerta de orçamento antes do primeiro serviço, e confira preços na calculadora oficial.
