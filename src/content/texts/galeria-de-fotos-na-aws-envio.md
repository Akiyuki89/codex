> [!definicao]
>
> Uma **licença de envio** (*presigned POST*) é um formulário que a sua API assina e o S3 aceita. Quem tem o formulário envia **aquele** arquivo, sem ter nenhuma senha da AWS.

> [!analogia] A areia da obra
>
> Você compra areia para uma reforma. O caminhão não passa pela mesa da engenheira: ela entrega ao motorista um papel com o **lote**, a **quantidade máxima** e o **horário**. O porteiro da obra lê o papel e deixa descarregar. A engenheira assinou uma folha e não carregou nenhum balde.

```animacao
areia-da-obra-aws
```

## Por que não passar pela API

Uma foto de celular tem alguns megabytes. Se ela atravessar a API, você paga a função ligada durante **todo** o envio, que no 4G ruim pode levar um minuto. E há um muro: o corpo de um pedido para a Lambda tem tamanho máximo de poucos megabytes. A foto grande nem entraria.

**O pedido de envio**

```fluxo
[Celular] manda só o tipo do arquivo
[API] confere o crachá e anota a foto como esperando
[API] devolve o formulário assinado
[Celular] manda o arquivo ao S3, com o formulário
[S3] confere assinatura, tamanho, tipo e prazo
```

## O armazém

```ts src/infra/armazem-s3.ts
import { GetObjectCommand, PutObjectCommand, type S3Client } from '@aws-sdk/client-s3'
import { createPresignedPost } from '@aws-sdk/s3-presigned-post'
import type { Armazem } from '../aplicacao/portas.ts'
import { MAIOR_ARQUIVO } from '../dominio/foto.ts'

export const armazemS3 = (s3: S3Client, baldes: { originais: string; prontas: string }): Armazem => ({
  async autorizarEnvio(chave, tipo) {
    const { url, fields } = await createPresignedPost(s3, {
      Bucket: baldes.originais,
      Key: chave,
      Expires: 300,
      Fields: { 'Content-Type': tipo },
      Conditions: [['content-length-range', 1, MAIOR_ARQUIVO]],
    })
    return { url, campos: fields }
  },

  async ler(chave) {
    const { Body } = await s3.send(new GetObjectCommand({ Bucket: baldes.originais, Key: chave }))
    return Body!.transformToByteArray()
  },

  async gravar(chave, bytes) {
    await s3.send(
      new PutObjectCommand({
        Bucket: baldes.prontas,
        Key: chave,
        Body: bytes,
        ContentType: 'image/webp',
        // O nome nunca é reaproveitado para outra foto, então a cópia vale para sempre.
        CacheControl: 'public, max-age=31536000, immutable',
      }),
    )
  },
})
```

O que o formulário prende:

| Condição | O que impede |
| --- | --- |
| Nome exato do arquivo | Gravar no álbum de outra pessoa |
| `content-length-range` até 25 MB | Encher o balde com um filme |
| Tipo declarado | Mandar uma página HTML com cara de foto |
| 300 segundos | Guardar a licença para depois |

O tipo é só uma **declaração**. Alguém pode mandar um texto dizendo que é JPEG. Quem descobre a verdade é a função que [abre a foto](/conceitos/galeria-de-fotos-na-aws-reducao).

Existe também o *presigned PUT*, mais conhecido. Preferimos o POST porque ele aceita uma **faixa de tamanho** na assinatura.

## A função da API

```ts src/lambdas/api.ts
import { randomUUIDv7 } from 'node:crypto'
import { DynamoDBClient } from '@aws-sdk/client-dynamodb'
import { S3Client } from '@aws-sdk/client-s3'
import { GetSecretValueCommand, SecretsManagerClient } from '@aws-sdk/client-secrets-manager'
import { DynamoDBDocumentClient } from '@aws-sdk/lib-dynamodb'
import type { APIGatewayProxyEventV2WithJWTAuthorizer, APIGatewayProxyResultV2 } from 'aws-lambda'
import { listarAlbum, pedirEnvio } from '../aplicacao/galeria.ts'
import type { Armazem, Catalogo, Vitrine } from '../aplicacao/portas.ts'
import { FotoImpossivel } from '../dominio/foto.ts'
import { armazemS3 } from '../infra/armazem-s3.ts'
import { catalogoDynamo } from '../infra/catalogo-dynamodb.ts'
import { vitrineCloudFront } from '../infra/vitrine-cloudfront.ts'

const responder = (statusCode: number, corpo: unknown): APIGatewayProxyResultV2 => ({
  statusCode,
  headers: { 'content-type': 'application/json', 'cache-control': 'no-store' },
  body: JSON.stringify(corpo),
})

export const criarFuncao =
  (p: { catalogo: Catalogo; armazem: Armazem; vitrine: Vitrine }) =>
  async (pedido: APIGatewayProxyEventV2WithJWTAuthorizer): Promise<APIGatewayProxyResultV2> => {
    // Quem é a pessoa vem do crachá já conferido pela porta de entrada, e nunca do corpo do pedido.
    const dono = String(pedido.requestContext.authorizer.jwt.claims.sub)
    const album = pedido.pathParameters?.album ?? ''
    try {
      if (pedido.routeKey === 'POST /albuns/{album}/fotos') {
        const { tipo } = JSON.parse(pedido.body ?? '{}') as { tipo?: unknown }
        const envio = await pedirEnvio({ ...p, sortearId: randomUUIDv7 }, { dono, album, tipo: String(tipo) })
        return responder(201, envio)
      }
      const { limite, depoisDe } = pedido.queryStringParameters ?? {}
      return responder(200, await listarAlbum(p, { dono, album, limite: Number(limite) || 50, depoisDe }))
    } catch (erro) {
      if (erro instanceof FotoImpossivel) return responder(422, { erro: erro.message })
      if (erro instanceof SyntaxError) return responder(400, { erro: 'json-invalido' })
      throw erro
    }
  }

async function montar() {
  const { TABELA = '', BALDE_ORIGINAIS = '', BALDE_PRONTAS = '', SITE = '', CHAVE_ID = '', CHAVE_SEGREDO } = process.env
  const segredo = await new SecretsManagerClient({}).send(new GetSecretValueCommand({ SecretId: CHAVE_SEGREDO }))
  return criarFuncao({
    catalogo: catalogoDynamo(DynamoDBDocumentClient.from(new DynamoDBClient({})), TABELA),
    armazem: armazemS3(new S3Client({}), { originais: BALDE_ORIGINAIS, prontas: BALDE_PRONTAS }),
    vitrine: vitrineCloudFront({ site: SITE, idDaChave: CHAVE_ID, chavePrivada: segredo.SecretString! }),
  })
}

let funcao: ReturnType<typeof montar> | undefined

export const handler = async (pedido: APIGatewayProxyEventV2WithJWTAuthorizer) => {
  funcao ??= montar()
  return (await funcao)(pedido)
}
```

O `handler` do fim é a montagem: cria os clientes, busca a chave no Secrets Manager e guarda o resultado em `funcao`. A Lambda reaproveita a mesma cópia em muitos pedidos, então a busca acontece uma vez por cópia. A `criarFuncao`, que recebe as portas prontas, é a parte que os testes usam.

O dono da foto sai de `claims.sub`, o número da pessoa no crachá. Este teste manda `dono: 'bia'` no corpo de um pedido da Ana e confere que a foto continua sendo da Ana:

```ts testes/lambdas.test.ts (trecho)
test('a API usa o crachá, e não o que a pessoa escreve', async () => {
  const catalogo = catalogoEmMemoria()
  const api = criarApi({ catalogo, armazem: armazemEmMemoria(), vitrine: vitrineSimples })
  const pedir = (tipo: string) =>
    api({
      routeKey: 'POST /albuns/{album}/fotos',
      pathParameters: { album: 'praia' },
      body: JSON.stringify({ tipo, dono: 'bia' }),
      requestContext: { authorizer: { jwt: { claims: { sub: 'ana' } } } },
    } as unknown as APIGatewayProxyEventV2WithJWTAuthorizer) as Promise<{ statusCode: number }>
  assert.equal((await pedir('image/jpeg')).statusCode, 201)
  assert.equal([...catalogo.fotos.values()][0]?.dono, 'ana')
  assert.equal((await pedir('text/html')).statusCode, 422)
})
```

## A base e a porta de entrada

```hcl infra/main.tf
terraform {
  required_version = ">= 1.17"
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 6.75"
    }
  }
}

provider "aws" {
  region = "sa-east-1"
  default_tags {
    tags = { projeto = var.nome }
  }
}

variable "nome" {
  type    = string
  default = "galeria"
}

variable "site" {
  type        = string
  description = "Endereço do site, como https://galeria.example"
}

variable "pacotes" {
  type        = string
  default     = "../dist"
  description = "Pasta com processar.zip e api.zip"
}

variable "chave_publica" {
  type        = string
  description = "Metade pública do par que assina os endereços das fotos, em PEM"
}

variable "segredo_da_chave" {
  type        = string
  description = "ARN do segredo com a metade privada, criado fora daqui para não passar pelo estado"
}

variable "funcoes_ao_mesmo_tempo" {
  type        = number
  default     = 20
  description = "Teto de cópias da função que reduz fotos"
  validation {
    condition     = var.funcoes_ao_mesmo_tempo >= 2 && var.funcoes_ao_mesmo_tempo <= 200
    error_message = "A AWS pede no mínimo 2. Acima de 200, confira antes a cota da conta."
  }
}

module "nucleo" {
  source = "./nucleo"
  nome   = var.nome
  site   = var.site
}

output "api" {
  value = aws_apigatewayv2_api.galeria.api_endpoint
}
```

```hcl infra/porta.tf
resource "aws_cognito_user_pool" "pessoas" {
  name                     = var.nome
  username_attributes      = ["email"]
  auto_verified_attributes = ["email"]
  mfa_configuration        = "OPTIONAL"
  software_token_mfa_configuration {
    enabled = true
  }
}

resource "aws_cognito_user_pool_client" "site" {
  name                          = "site"
  user_pool_id                  = aws_cognito_user_pool.pessoas.id
  explicit_auth_flows           = ["ALLOW_USER_SRP_AUTH", "ALLOW_REFRESH_TOKEN_AUTH"]
  prevent_user_existence_errors = "ENABLED"
}

resource "aws_apigatewayv2_api" "galeria" {
  name          = var.nome
  protocol_type = "HTTP"
  cors_configuration {
    allow_origins = [var.site]
    allow_methods = ["GET", "POST"]
    allow_headers = ["authorization", "content-type"]
    max_age       = 3600
  }
}

resource "aws_apigatewayv2_authorizer" "cracha" {
  api_id           = aws_apigatewayv2_api.galeria.id
  name             = "cracha"
  authorizer_type  = "JWT"
  identity_sources = ["$request.header.Authorization"]
  jwt_configuration {
    issuer   = "https://${aws_cognito_user_pool.pessoas.endpoint}"
    audience = [aws_cognito_user_pool_client.site.id]
  }
}

resource "aws_apigatewayv2_integration" "api" {
  api_id                 = aws_apigatewayv2_api.galeria.id
  integration_type       = "AWS_PROXY"
  integration_uri        = aws_lambda_function.funcao["api"].invoke_arn
  payload_format_version = "2.0"
}

resource "aws_apigatewayv2_route" "api" {
  for_each           = toset(["GET /albuns/{album}/fotos", "POST /albuns/{album}/fotos"])
  api_id             = aws_apigatewayv2_api.galeria.id
  route_key          = each.key
  target             = "integrations/${aws_apigatewayv2_integration.api.id}"
  authorization_type = "JWT"
  authorizer_id      = aws_apigatewayv2_authorizer.cracha.id
}

resource "aws_apigatewayv2_stage" "padrao" {
  api_id      = aws_apigatewayv2_api.galeria.id
  name        = "$default"
  auto_deploy = true
  default_route_settings {
    throttling_rate_limit  = 50
    throttling_burst_limit = 100
  }
}

resource "aws_lambda_permission" "api" {
  action        = "lambda:InvokeFunction"
  function_name = aws_lambda_function.funcao["api"].function_name
  principal     = "apigateway.amazonaws.com"
  source_arn    = "${aws_apigatewayv2_api.galeria.execution_arn}/*/*"
}
```

A porta de entrada (*API Gateway*) confere o crachá **antes** de acordar a função. Um pedido sem crachá válido morre ali e não custa execução. Os limites de 50 pedidos por segundo, com picos de 100, seguram um robô apressado. Eles valem para a API inteira, e não por pessoa.

O Cognito cuida de cadastro, senha e segunda etapa. O site usa o fluxo SRP, em que a senha não viaja nem para a própria AWS.

## E se a pessoa desistir?

Pediu a licença e fechou o celular? A foto ficaria `esperando` para sempre. Por isso ela nasce com data de validade, o campo `vence`, e o DynamoDB apaga o registro depois de sete dias. Quando a foto fica pronta, o campo some, e ela vira permanente.

> [!nao] Balde público "só para o envio"
>
> Diante do primeiro erro de permissão, alguém libera a gravação para todo mundo. Em poucos dias, o balde guarda filmes de desconhecidos, e a conta é sua. O erro costuma ser outro: a regra de **CORS**, que diz de quais sites o navegador pode enviar.

> [!atencao] O que o laboratório não provou
>
> O emulador aceitou assinatura trocada, arquivo grande demais e nome de arquivo diferente. Quem barra tudo isso é o S3 de verdade. Antes de abrir ao público, **tente burlar a sua própria licença** numa conta de treino: são três pedidos, e os três precisam falhar.
