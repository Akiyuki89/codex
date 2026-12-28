> [!definicao]
>
> A **vitrine** é o CloudFront, a rede da AWS que guarda cópias dos arquivos perto de quem vê. Para conteúdo privado, ela exige um endereço **assinado**: com prazo e com o caminho que ele abre.

> [!analogia] A chave da casa de praia
>
> A imobiliária aluga uma casa por um fim de semana. Ela não entrega uma chave para o quarto, outra para a cozinha e outra para cada gaveta. Entrega **uma**, que abre aquela casa inteira e para de funcionar no domingo. A casa do lado tem outra chave.

```animacao
chave-da-casa-de-praia-aws
```

## O catálogo

```ts src/infra/catalogo-dynamodb.ts
import { ConditionalCheckFailedException } from '@aws-sdk/client-dynamodb'
import { type DynamoDBDocumentClient, GetCommand, PutCommand, QueryCommand, UpdateCommand } from '@aws-sdk/lib-dynamodb'
import type { Catalogo } from '../aplicacao/portas.ts'
import type { Foto } from '../dominio/foto.ts'

const SETE_DIAS = 7 * 24 * 60 * 60

const chave = (dono: string, album: string, id: string) => ({ pk: `${dono}#${album}`, sk: id })

function paraFoto(item: Record<string, any>): Foto {
  const { pk, sk, vence, ...resto } = item
  const [dono, album] = pk.split('#')
  return { dono, album, id: sk, ...resto } as Foto
}

export const catalogoDynamo = (banco: DynamoDBDocumentClient, tabela: string): Catalogo => ({
  async criar(foto) {
    const { dono, album, id, ...resto } = foto
    await banco.send(
      new PutCommand({
        TableName: tabela,
        // Quem pediu o envio e desistiu some sozinho em uma semana.
        Item: { ...chave(dono, album, id), ...resto, vence: Math.floor(Date.now() / 1000) + SETE_DIAS },
        ConditionExpression: 'attribute_not_exists(pk)',
      }),
    )
  },

  async buscar({ dono, album, id }) {
    const { Item } = await banco.send(
      new GetCommand({ TableName: tabela, Key: chave(dono, album, id), ConsistentRead: true }),
    )
    return Item && paraFoto(Item)
  },

  async concluir({ dono, album, id }, resultado) {
    const campos = Object.entries(resultado)
    try {
      await banco.send(
        new UpdateCommand({
          TableName: tabela,
          Key: chave(dono, album, id),
          UpdateExpression: `SET ${campos.map(([nome]) => `#${nome} = :${nome}`).join(', ')} REMOVE vence`,
          ConditionExpression: '#estado = :esperando',
          ExpressionAttributeNames: Object.fromEntries(campos.map(([nome]) => [`#${nome}`, nome])),
          ExpressionAttributeValues: {
            ':esperando': 'esperando',
            ...Object.fromEntries(campos.map(([nome, valor]) => [`:${nome}`, valor])),
          },
        }),
      )
      return true
    } catch (erro) {
      if (erro instanceof ConditionalCheckFailedException) return false
      throw erro
    }
  },

  async listar(dono, album, limite, depoisDe) {
    const { Items = [], LastEvaluatedKey } = await banco.send(
      new QueryCommand({
        TableName: tabela,
        KeyConditionExpression: 'pk = :album',
        ExpressionAttributeValues: { ':album': `${dono}#${album}` },
        ScanIndexForward: false, // o id começa pela hora: de trás para a frente, a mais nova vem primeiro
        Limit: limite,
        ...(depoisDe && { ExclusiveStartKey: chave(dono, album, depoisDe) }),
      }),
    )
    return { fotos: Items.map(paraFoto), proxima: LastEvaluatedKey?.['sk'] }
  },
})
```

No DynamoDB, você escolhe a chave pensando na **pergunta**. A nossa é sempre a mesma: "quais são as fotos deste álbum?".

| Parte da chave | Valor | Para quê |
| --- | --- | --- |
| `pk` | `ana#praia` | Junta as fotos de um álbum no mesmo lugar |
| `sk` | Um UUID versão 7 | Começa pela hora, então a ordem já é a de chegada |

Para abrir a página, `Query` vai direto ao álbum e lê 50 itens. A alternativa preguiçosa, `Scan` com filtro, lê a tabela **inteira** e joga fora o que não serve. Você paga pelo que foi lido, e não pelo que recebeu.

A paginação usa a última foto vista como marcador. Se fotos novas chegarem enquanto a pessoa rola a tela, nada se repete e nada é pulado.

## Uma assinatura por álbum

```ts src/infra/vitrine-cloudfront.ts
import { getSignedCookies } from '@aws-sdk/cloudfront-signer'
import type { Vitrine } from '../aplicacao/portas.ts'

const UMA_HORA = 60 * 60

/** Assina uma vez por álbum. A assinatura vale para todos os arquivos dentro dele. */
export const vitrineCloudFront = (c: { site: string; idDaChave: string; chavePrivada: string }): Vitrine => ({
  abrirAlbum(dono, album) {
    // Arredondar a hora faz o endereço se repetir, e o navegador aproveita a cópia que já tem.
    const vence = (Math.floor(Date.now() / 1000 / UMA_HORA) + 2) * UMA_HORA
    const policy = JSON.stringify({
      Statement: [
        {
          Resource: `${c.site}/prontas/${dono}/${album}/*`,
          Condition: { DateLessThan: { 'AWS:EpochTime': vence } },
        },
      ],
    })
    // A biblioteca chama de cookies, mas os mesmos campos valem no fim do endereço.
    const campos = getSignedCookies({
      policy,
      keyPairId: c.idDaChave,
      privateKey: c.chavePrivada,
      algorithm: 'SHA256',
    })
    const consulta = new URLSearchParams({
      Policy: campos['CloudFront-Policy']!,
      Signature: campos['CloudFront-Signature']!,
      'Key-Pair-Id': campos['CloudFront-Key-Pair-Id']!,
      'Hash-Algorithm': 'SHA256',
    })
    return (chave) => `${c.site}/${chave}?${consulta}`
  },
})
```

Assinar é uma conta pesada de propósito. Uma página tem 50 fotos com duas cópias cada: seriam cem assinaturas. O `*` no fim do caminho faz **uma** servir para todas.

O vencimento arredondado tem outro motivo. Se cada visita gerasse um endereço diferente, o navegador acharia que é outra foto e baixaria tudo de novo. Com a hora cheia, o endereço se repete, e a cópia guardada no aparelho serve.

O teste refaz o que o CloudFront faria: abre a assinatura com a chave pública e confere o caminho.

```ts testes/lambdas.test.ts (trecho)
test('a autorização do álbum tem assinatura válida e não abre o álbum do vizinho', () => {
  const { publicKey, privateKey } = generateKeyPairSync('rsa', { modulusLength: 2048 })
  const vitrine = vitrineCloudFront({
    site: 'https://fotos.example',
    idDaChave: 'K1',
    chavePrivada: privateKey.export({ type: 'pkcs8', format: 'pem' }).toString(),
  })
  const { searchParams } = new URL(vitrine.abrirAlbum('ana', 'praia')('prontas/ana/praia/1/mini.webp'))
  // O CloudFront troca três sinais do base64 por outros que cabem num endereço.
  const abrir = (nome: string) =>
    Buffer.from(searchParams.get(nome)!.replaceAll('-', '+').replaceAll('_', '=').replaceAll('~', '/'), 'base64')
  const policy = abrir('Policy')
  assert.ok(createVerify('RSA-SHA256').update(policy).verify(publicKey, abrir('Signature')))
  assert.equal(JSON.parse(policy.toString()).Statement[0].Resource, 'https://fotos.example/prontas/ana/praia/*')
})
```

## A infraestrutura da vitrine

```hcl infra/vitrine.tf
resource "aws_cloudfront_public_key" "vitrine" {
  name_prefix = "${var.nome}-"
  encoded_key = var.chave_publica
  lifecycle {
    create_before_destroy = true
  }
}

resource "aws_cloudfront_key_group" "vitrine" {
  name  = var.nome
  items = [aws_cloudfront_public_key.vitrine.id]
}

resource "aws_cloudfront_origin_access_control" "vitrine" {
  name                              = var.nome
  origin_access_control_origin_type = "s3"
  signing_behavior                  = "always"
  signing_protocol                  = "sigv4"
}

data "aws_cloudfront_cache_policy" "otimizada" {
  name = "Managed-CachingOptimized"
}

resource "aws_cloudfront_distribution" "vitrine" {
  enabled     = true
  comment     = var.nome
  price_class = "PriceClass_All" # as classes mais baratas deixam de fora a América do Sul
  origin {
    origin_id                = "prontas"
    domain_name              = module.nucleo.pecas.prontas_porta
    origin_access_control_id = aws_cloudfront_origin_access_control.vitrine.id
  }
  default_cache_behavior {
    target_origin_id       = "prontas"
    allowed_methods        = ["GET", "HEAD"]
    cached_methods         = ["GET", "HEAD"]
    viewer_protocol_policy = "redirect-to-https"
    cache_policy_id        = data.aws_cloudfront_cache_policy.otimizada.id
    trusted_key_groups     = [aws_cloudfront_key_group.vitrine.id]
  }
  restrictions {
    geo_restriction {
      restriction_type = "none"
    }
  }
  viewer_certificate {
    cloudfront_default_certificate = true
  }
}

data "aws_iam_policy_document" "so_a_vitrine" {
  statement {
    actions   = ["s3:GetObject"]
    resources = ["${module.nucleo.pecas.prontas_arn}/*"]
    principals {
      type        = "Service"
      identifiers = ["cloudfront.amazonaws.com"]
    }
    condition {
      test     = "StringEquals"
      variable = "AWS:SourceArn"
      values   = [aws_cloudfront_distribution.vitrine.arn]
    }
  }
}

resource "aws_s3_bucket_policy" "so_a_vitrine" {
  bucket = module.nucleo.pecas.prontas
  policy = data.aws_iam_policy_document.so_a_vitrine.json
}
```

São duas portas trancadas, uma atrás da outra:

1. O **balde** só aceita pedidos do CloudFront, e só **desta** distribuição. Quem descobrir o endereço do S3 não abre nada.
2. O **CloudFront** só entrega com assinatura feita pela nossa chave, por causa de `trusted_key_groups`.

`PriceClass_All` parece desperdício, mas as opções mais baratas não usam os pontos da América do Sul. Para quem está no Brasil, a foto viria de longe.

## A chave que assina

O par é criado fora do Terraform. A metade pública vai para o código. A privada vai direto para o cofre, sem passar pelo estado:

```bash
openssl genpkey -algorithm RSA -pkeyopt rsa_keygen_bits:2048 -out privada.pem
openssl pkey -in privada.pem -pubout -out publica.pem
aws secretsmanager create-secret --name galeria-vitrine --secret-string file://privada.pem
rm privada.pem
```

A última parte, com o comando `aws`, não foi executada aqui. Para trocar a chave no futuro, acrescente a nova em `items`, no grupo de chaves, espere os endereços antigos vencerem e retire a velha.

> [!nao] Assinar para o balde inteiro
>
> Com `prontas/*` no caminho, a assinatura também funciona, e todos os testes de tela passam. Só que a Ana, trocando um pedaço do endereço, abre as fotos da Bia. O caminho assinado precisa ter **o dono e o álbum**.

> [!atencao] Endereço assinado é um papel que se passa adiante
>
> Quem copiar o endereço e mandar num grupo dá acesso a quem receber, por até duas horas. E não só àquela foto: ao álbum. É a troca que fizemos por uma página rápida. Para fotos mais sensíveis, use os **cookies** assinados, que não vão junto quando alguém copia o endereço, ou um prazo menor.
