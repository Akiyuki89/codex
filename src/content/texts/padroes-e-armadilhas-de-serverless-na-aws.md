> [!definicao]
>
> **Serverless** é mais que [Lambda](/conceitos/aws-lambda): fila, tabela, barramento e fluxo também não têm servidor para cuidar. Esta página reúne os desenhos que funcionam quando essas peças se juntam, e os enganos que custam noites.

> [!analogia] O telefone sem fio
>
> Na brincadeira, a mensagem passa de ouvido em ouvido. Com dez crianças, chega outra coisa no fim, e ninguém sabe **quem** errou. Se uma sai para beber água, para tudo. Agora escreva o recado em um **quadro na parede**: cada uma lê quando pode, ninguém espera ninguém, e o original continua lá.

```animacao
telefone-sem-fio-aws
```

## Padrão 1: guardar primeiro

O pedido do cliente não pode depender de o seu código estar bom hoje. O API Gateway sabe gravar **direto na fila**, sem função no meio. Se o processamento quebrar, os pedidos estão salvos.

**Nenhum código entre o cliente e a fila**

```fluxo
Cliente | envia o pedido
API Gateway | confere o formato e grava na SQS
Cliente | recebe "recebido", com o número da mensagem
Lambda | lê a fila quando puder
```

Um trecho do [Terraform](/conceitos/terraform-ou-cdk), com a API HTTP:

```hcl main.tf
terraform {
  required_providers {
    aws = { source = "hashicorp/aws" }
  }
}

provider "aws" {
  region = "sa-east-1"
}

resource "aws_sqs_queue" "pedidos" {
  name                       = "quitanda-pedidos"
  visibility_timeout_seconds = 60
}

resource "aws_apigatewayv2_api" "loja" {
  name          = "quitanda-loja"
  protocol_type = "HTTP"
}

resource "aws_iam_role" "porta" {
  name = "quitanda-porta"
  assume_role_policy = jsonencode({
    Version = "2012-10-17"
    Statement = [{
      Effect    = "Allow"
      Action    = "sts:AssumeRole"
      Principal = { Service = "apigateway.amazonaws.com" }
    }]
  })
}

resource "aws_iam_role_policy" "so_enviar" {
  role = aws_iam_role.porta.id
  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [{
      Effect   = "Allow"
      Action   = "sqs:SendMessage"
      Resource = aws_sqs_queue.pedidos.arn
    }]
  })
}

resource "aws_apigatewayv2_integration" "fila" {
  api_id                 = aws_apigatewayv2_api.loja.id
  integration_type       = "AWS_PROXY"
  integration_subtype    = "SQS-SendMessage"
  credentials_arn        = aws_iam_role.porta.arn
  payload_format_version = "1.0"
  request_parameters = {
    QueueUrl    = aws_sqs_queue.pedidos.url
    MessageBody = "$request.body"
  }
}

resource "aws_apigatewayv2_route" "novo_pedido" {
  api_id    = aws_apigatewayv2_api.loja.id
  route_key = "POST /pedidos"
  target    = "integrations/${aws_apigatewayv2_integration.fila.id}"
}

resource "aws_apigatewayv2_stage" "padrao" {
  api_id      = aws_apigatewayv2_api.loja.id
  name        = "$default"
  auto_deploy = true
}
```

```text terraform validate
Success! The configuration is valid.
```

O código foi validado, e não aplicado em uma conta. O preço do desenho: erro de conteúdo só aparece depois, e o cliente precisa ser avisado por outro caminho.

## Os outros quatro

| Padrão | Como é | Quando |
| --- | --- | --- |
| **Leque** | um evento, vários interessados, cada um com [sua fila](/conceitos/sns-com-sqs-um-para-muitos) | pedido pago avisa estoque, nota e e-mail |
| **Condutor** | o [Step Functions](/conceitos/desenhar-um-fluxo-de-estados-no-step-functions) chama cada etapa e trata a falha | cobrar, reservar, despachar |
| **Ficha no balcão** | responde um número; o cliente pergunta depois, ou é avisado | trabalho de mais de alguns segundos |
| **Arquivo por fora** | o conteúdo grande vai ao [S3](/conceitos/links-temporarios-presigned-urls-no-s3), e a mensagem leva o endereço | foto, planilha, PDF |

## Sete armadilhas

**1. Função chama função.** A primeira paga para esperar, e a falha de uma derruba as duas. Ponha uma [fila](/conceitos/filas-entre-funcoes-na-aws), um condutor, ou junte o código.

**2. O laço.** A função escreve onde é chamada. Separe a entrada da saída, e leia sobre [o laço dos gatilhos](/conceitos/gatilhos-da-lambda).

**3. A função que só copia.** Ler do DynamoDB Streams e publicar no EventBridge, sem regra nenhuma, é trabalho do [EventBridge Pipes](/conceitos/eventbridge-pipes). Menos código é menos erro, e menos conta.

**4. Uma função gigante.** O sistema inteiro em uma função tem a soma de todas as permissões, demora a ligar e obriga todas as rotas a usar a memória da mais pesada.

**5. Uma função por linha.** Sessenta funções para uma API de sessenta rotas são sessenta papéis, sessenta pacotes e sessenta partidas a frio. Comece com **uma por assunto**: pedidos, estoque, entrega. Separe a rota que tem outra permissão, outra memória ou outro ritmo.

**6. Estado na memória.** Carrinho em variável global funciona no teste, com uma cópia só. Com duas, o cliente vê o carrinho sumir e voltar. Estado vai para o [DynamoDB](/conceitos/tabelas-itens-e-chaves-no-dynamodb).

**7. Agenda que varre tudo.** "A cada minuto, procure pedidos atrasados na tabela inteira." Com 2 milhões de pedidos, é uma varredura por minuto. Grave um aviso **com hora marcada** no [Scheduler](/conceitos/scheduler-tarefas-com-hora-marcada-no-eventbridge) quando o pedido nasce.

O tamanho da sétima, lendo 2 milhões de itens de 1 KB, com leitura eventual, a cada minuto:

```text Varrer a tabela o mês inteiro
DynamoDB, leituras  10.800.000.000 leituras  US$  2.025,00
----------------------------------------------------------
Total do mês                                 US$  2.025,00
```

```text Um aviso com hora marcada por pedido, 300 mil no mês
EventBridge Scheduler, disparos  300.000 disparos  US$      0,51
----------------------------------------------------------------
Total do mês                                       US$      0,51
```

Preços de São Paulo em 1º de janeiro de 2027. A primeira conta é o exemplo de um desenho que funciona em desenvolvimento, com 200 itens, e explode em silêncio.

## Coreografia ou condutor?

```ramos
O fluxo tem quantos passos que dependem um do outro?
Um ou dois -> Eventos e filas
Três ou mais, e precisa desfazer se falhar -> Step Functions ou função durável
Vários interessados que não se conhecem -> EventBridge
Alguém vai perguntar "em que pé está o pedido 812?" -> Condutor, que tem essa resposta
```

A comparação completa está em [coreografia e orquestração](/conceitos/coreografia-e-orquestracao-na-aws).

## Quando não é serverless

- Processo que fica ligado o tempo todo, como um servidor de jogo.
- Resposta em poucos milésimos, sempre, sem exceção.
- Trabalho de horas em um processador só: [Batch](/conceitos/batch-lambda-ou-ecs) ou Fargate.
- Sistema pronto que supõe disco local e processo único: mova para contêiner primeiro.

> [!nao] Um endereço para seguir o pedido
>
> Em sistema de eventos, o erro aparece longe da causa. Crie um número no primeiro passo, passe-o em toda mensagem e escreva-o em todo registro. Depois, uma consulta conta a história inteira.

> [!atencao] O desenho com dez serviços
>
> Cada peça nova resolve um problema e traz uma permissão, um limite e um jeito próprio de falhar. Comece com uma API, uma função e uma tabela. Ponha a fila quando algo **precisar** esperar, e o barramento quando aparecer o **terceiro** interessado.
