> [!definicao]
>
> Cada **camada de teste** responde a uma pergunta diferente. A regra está certa? As peças se encaixam? A infraestrutura continua como combinado? Nenhuma responde pelas outras.

> [!analogia] A canoa na piscina
>
> Antes de descer o rio, o canoeiro testa a canoa na **piscina**. Ali ele descobre um furo, um banco solto, um remo curto. Não descobre a correnteza nem as pedras. A piscina não substitui o rio. Ela garante que, no rio, o problema será o rio.

```animacao
canoa-na-piscina-aws
```

## As três camadas

| Camada | Comando | O que prova |
| --- | --- | --- |
| Regra | `npm test` | Estados, repetição, foto ruim, crachá, assinatura |
| Encaixe | `npm run nuvem` | Formulário, aviso, fila, gravação com condição, sobras |
| Infraestrutura | `terraform test` | Permissões estreitas, baldes fechados, resposta parcial |

## A regra

```ts testes/galeria.test.ts
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { listarAlbum, pedirEnvio, processarFoto } from '../src/aplicacao/galeria.ts'
import { FotoImpossivel, lerChaveOriginal } from '../src/dominio/foto.ts'
import { armazemEmMemoria, catalogoEmMemoria, vitrineSimples } from '../src/infra/memoria.ts'

const album = { dono: 'ana', album: 'praia' }

function montar() {
  let numero = 0
  let aberturas = 0
  const catalogo = catalogoEmMemoria()
  const armazem = armazemEmMemoria()
  const estudio = {
    async reduzir(original: Uint8Array) {
      aberturas++
      if (original.length === 0) throw new FotoImpossivel('imagem-invalida')
      return { largura: 1280, altura: 853, copias: { mini: new Uint8Array(1), media: new Uint8Array(2) } }
    },
  }
  const p = { catalogo, armazem, estudio, vitrine: vitrineSimples, sortearId: () => `foto-${++numero}` }
  const enviar = async (bytes = new Uint8Array(9)) => {
    const { envio } = await pedirEnvio(p, { ...album, tipo: 'image/jpeg' })
    armazem.arquivos.set(envio.campos.key!, bytes)
    return envio.campos.key!
  }
  return { p, enviar, aberturas: () => aberturas }
}

test('do pedido à foto pronta', async () => {
  const { p, enviar } = montar()
  assert.equal(await processarFoto(p, await enviar()), 'pronta')
  const { fotos } = await listarAlbum(p, { ...album, limite: 10 })
  assert.equal(fotos[0]?.mini, 'https://vitrine.example/prontas/ana/praia/foto-1/mini.webp')
})

test('o mesmo aviso duas vezes faz o trabalho uma vez', async () => {
  const { p, enviar, aberturas } = montar()
  const chave = await enviar()
  assert.deepEqual([await processarFoto(p, chave), await processarFoto(p, chave)], ['pronta', 'repetida'])
  assert.equal(aberturas(), 1)
})

test('dois avisos ao mesmo tempo: só um conclui', async () => {
  const { p, enviar } = montar()
  const chave = await enviar()
  const desfechos = await Promise.all([processarFoto(p, chave), processarFoto(p, chave)])
  assert.deepEqual(desfechos.sort(), ['pronta', 'repetida'])
})

test('arquivo que não é foto é recusado, e não volta para a fila', async () => {
  const { p, enviar } = montar()
  assert.equal(await processarFoto(p, await enviar(new Uint8Array(0))), 'recusada')
  const { fotos } = await listarAlbum(p, { ...album, limite: 10 })
  assert.equal(fotos[0]?.estado, 'recusada')
  assert.equal(fotos[0]?.mini, undefined)
})

test('falha passageira do armazém sobe, para a fila tentar de novo', async () => {
  const { p, enviar } = montar()
  const chave = await enviar()
  const quebrado = { ...p, armazem: { ...p.armazem, gravar: () => Promise.reject(new Error('S3 fora do ar')) } }
  await assert.rejects(processarFoto(quebrado, chave), /fora do ar/)
  assert.equal(await processarFoto(p, chave), 'pronta')
})

test('arquivo que ninguém pediu é ignorado', async () => {
  const { p } = montar()
  assert.equal(await processarFoto(p, 'originais/ana/praia/intrusa'), 'ignorada')
  assert.equal(lerChaveOriginal('originais/ana/../../bia/x'), undefined)
})

test('tipo e álbum estranhos são recusados antes do envio', async () => {
  const { p } = montar()
  await assert.rejects(pedirEnvio(p, { ...album, tipo: 'image/svg+xml' }), /tipo-nao-aceito/)
  await assert.rejects(pedirEnvio(p, { ...album, album: '../bia', tipo: 'image/png' }), /album-invalido/)
})

test('o álbum vem em páginas, da mais nova para a mais antiga', async () => {
  const { p, enviar } = montar()
  for (let i = 0; i < 5; i++) await enviar()
  const primeira = await listarAlbum(p, { ...album, limite: 2 })
  const segunda = await listarAlbum(p, { ...album, limite: 2, depoisDe: primeira.proxima })
  assert.deepEqual([...primeira.fotos, ...segunda.fotos].map((f) => f.id), ['foto-5', 'foto-4', 'foto-3', 'foto-2'])
})
```

Compare a falha passageira com o arquivo ruim. Na primeira, o erro sobe e a segunda tentativa dá certo. Na segunda, a foto é recusada e ninguém insiste.

As funções têm o próprio arquivo. Dois dos testes provocam os problemas do lote:

```ts testes/lambdas.test.ts (começo)
import assert from 'node:assert/strict'
import { createVerify, generateKeyPairSync } from 'node:crypto'
import { test } from 'node:test'
import type { APIGatewayProxyEventV2WithJWTAuthorizer, SQSEvent } from 'aws-lambda'
import type { Desfecho } from '../src/aplicacao/galeria.ts'
import { armazemEmMemoria, catalogoEmMemoria, vitrineSimples } from '../src/infra/memoria.ts'
import { vitrineCloudFront } from '../src/infra/vitrine-cloudfront.ts'
import { criarFuncao as criarApi } from '../src/lambdas/api.ts'
import { criarFuncao as criarProcessador } from '../src/lambdas/processar.ts'

const aviso = (messageId: string, key: string) => ({
  messageId,
  body: JSON.stringify({ Records: [{ s3: { object: { key } } }] }),
})
const lote = (...avisos: { messageId: string; body: string }[]) => ({ Records: avisos }) as unknown as SQSEvent
const folgado = { getRemainingTimeInMillis: () => 60_000 }

test('uma foto com problema não arrasta as vizinhas do lote', async () => {
  const processar = async (chave: string): Promise<Desfecho> => {
    if (chave === 'b') throw new Error('S3 fora do ar')
    return 'pronta'
  }
  const resposta = await criarProcessador(processar)(lote(aviso('1', 'a'), aviso('2', 'b'), aviso('3', 'c')), folgado)
  assert.deepEqual(resposta.batchItemFailures, [{ itemIdentifier: '2' }])
})

test('sem tempo para mais uma, devolve o resto à fila', async () => {
  let tempo = 25_000
  const processar = async (): Promise<Desfecho> => {
    tempo -= 16_000
    return 'pronta'
  }
  const resposta = await criarProcessador(processar)(lote(aviso('1', 'a'), aviso('2', 'b')), {
    getRemainingTimeInMillis: () => tempo,
  })
  assert.deepEqual(resposta.batchItemFailures, [{ itemIdentifier: '2' }])
})

test('chave com espaço e acento chega inteira, e o aviso de teste do S3 passa', async () => {
  const vistas: string[] = []
  const processar = async (chave: string): Promise<Desfecho> => {
    vistas.push(chave)
    return 'pronta'
  }
  const deTeste = { messageId: '2', body: JSON.stringify({ Event: 's3:TestEvent' }) }
  await criarProcessador(processar)(lote(aviso('1', 'f%C3%A9rias+de+julho'), deTeste), folgado)
  assert.deepEqual(vistas, ['férias de julho'])
})
```

O arquivo continua com o [teste do crachá](/conceitos/galeria-de-fotos-na-aws-envio) e o [da assinatura](/conceitos/galeria-de-fotos-na-aws-vitrine), que você já viu.

## O encaixe

```ts testes/nuvem.ts
// Precisa do emulador: local/ligar.sh && . local/lab.env
import assert from 'node:assert/strict'
import { randomUUIDv7 } from 'node:crypto'
import { test } from 'node:test'
import { DynamoDBClient } from '@aws-sdk/client-dynamodb'
import { GetObjectCommand, S3Client } from '@aws-sdk/client-s3'
import { GetQueueAttributesCommand, SendMessageCommand, SQSClient } from '@aws-sdk/client-sqs'
import { DynamoDBDocumentClient } from '@aws-sdk/lib-dynamodb'
import sharp from 'sharp'
import { esvaziar } from '../local/ponte.ts'
import { pedirEnvio } from '../src/aplicacao/galeria.ts'
import { armazemS3 } from '../src/infra/armazem-s3.ts'
import { catalogoDynamo } from '../src/infra/catalogo-dynamodb.ts'
import { handler } from '../src/lambdas/processar.ts'

const { TABELA = '', BALDE_ORIGINAIS = '', BALDE_PRONTAS = '', FILA = '', SOBRAS = '' } = process.env
const s3 = new S3Client({ forcePathStyle: true })
const sqs = new SQSClient({})
const catalogo = catalogoDynamo(DynamoDBDocumentClient.from(new DynamoDBClient({})), TABELA)
const armazem = armazemS3(s3, { originais: BALDE_ORIGINAIS, prontas: BALDE_PRONTAS })

const album = () => ({ dono: 'ana', album: `album-${randomUUIDv7()}` })
const quantasSobraram = async () => {
  const { Attributes } = await sqs.send(
    new GetQueueAttributesCommand({ QueueUrl: SOBRAS, AttributeNames: ['ApproximateNumberOfMessages'] }),
  )
  return Number(Attributes?.ApproximateNumberOfMessages)
}

/** O que o navegador faz: pede o formulário e manda o arquivo direto para o S3. */
async function enviar(onde: { dono: string; album: string }, bytes: Uint8Array) {
  const { id, envio } = await pedirEnvio({ catalogo, armazem, sortearId: randomUUIDv7 }, { ...onde, tipo: 'image/jpeg' })
  const formulario = new FormData()
  for (const [nome, valor] of Object.entries(envio.campos)) formulario.set(nome, valor)
  formulario.set('file', new Blob([Buffer.from(bytes)]))
  const resposta = await fetch(envio.url, { method: 'POST', body: formulario })
  assert.ok(resposta.ok, `S3 respondeu ${resposta.status}`)
  return { ...onde, id }
}

const jpeg = await sharp({ create: { width: 2400, height: 1600, channels: 3, background: '#39c' } }).jpeg().toBuffer()

test('a foto entra pelo S3, o aviso cai na fila, e a cópia fica pronta', async () => {
  await esvaziar(sqs, FILA, handler) // ao ligar a notificação, o S3 manda um aviso de teste
  const foto = await enviar(album(), jpeg)
  assert.equal(await esvaziar(sqs, FILA, handler), 1)
  assert.equal((await catalogo.buscar(foto))?.estado, 'pronta')
  const mini = await s3.send(
    new GetObjectCommand({ Bucket: BALDE_PRONTAS, Key: `prontas/ana/${foto.album}/${foto.id}/mini.webp` }),
  )
  assert.match(mini.CacheControl!, /immutable/)
  assert.equal((await sharp(await mini.Body!.transformToByteArray()).metadata()).width, 320)
})

test('texto fingindo ser foto é recusado e não ocupa a fila de sobras', async () => {
  const antes = await quantasSobraram()
  const foto = await enviar(album(), Buffer.from('oi'))
  await esvaziar(sqs, FILA, handler)
  assert.deepEqual(await catalogo.buscar(foto), { ...foto, estado: 'recusada', motivo: 'imagem-invalida' })
  assert.equal(await quantasSobraram(), antes)
})

test('foto que some do S3 é tentada cinco vezes e vai para as sobras', async () => {
  const antes = await quantasSobraram()
  const { id, envio } = await pedirEnvio({ catalogo, armazem, sortearId: randomUUIDv7 }, { ...album(), tipo: 'image/png' })
  const corpo = JSON.stringify({ Records: [{ s3: { object: { key: envio.campos.key } } }] })
  await sqs.send(new SendMessageCommand({ QueueUrl: FILA, MessageBody: corpo }))
  assert.equal(await esvaziar(sqs, FILA, handler), 5, id)
  assert.equal(await quantasSobraram(), antes + 1)
})

test('vinte chamadas para a mesma foto: uma conclui', async () => {
  const onde = { ...album(), id: randomUUIDv7() }
  await catalogo.criar({ ...onde, estado: 'esperando' })
  const pronta = { estado: 'pronta', largura: 1, altura: 1 } as const
  const respostas = await Promise.all(Array.from({ length: 20 }, () => catalogo.concluir(onde, pronta)))
  assert.equal(respostas.filter(Boolean).length, 1)
})

test('as páginas do álbum não repetem nem pulam', async () => {
  const onde = album()
  const ids = Array.from({ length: 7 }, () => randomUUIDv7()).sort()
  for (const id of ids) await catalogo.criar({ ...onde, id, estado: 'esperando' })
  const vistos: string[] = []
  let depoisDe: string | undefined
  do {
    const pagina = await catalogo.listar(onde.dono, onde.album, 3, depoisDe)
    vistos.push(...pagina.fotos.map((f) => f.id))
    depoisDe = pagina.proxima
  } while (depoisDe)
  assert.deepEqual(vistos, ids.toReversed())
})
```

A função `enviar` faz o mesmo que o navegador faria: pede a licença, monta o formulário e manda o arquivo direto ao S3. A partir daí, o aviso, a fila e as novas tentativas são do emulador.

Dois testes falharam na primeira vez, e os dois ensinaram algo. Um contava uma entrega a mais: era o aviso de teste que o S3 manda ao ligar a notificação. O outro reclamava da ordem do álbum: sete fotos criadas no **mesmo milissegundo** não têm ordem certa entre si, porque o UUID só guarda a hora até ali.

## A infraestrutura

```hcl infra/tests/galeria.tftest.hcl
# Nenhum destes testes fala com a AWS: o provedor é de mentira. Antes, rode npm run empacotar.
mock_provider "aws" {
  mock_data "aws_caller_identity" {
    defaults = { account_id = "123456789012" }
  }
  mock_data "aws_iam_policy_document" {
    defaults = { json = "{\"Version\":\"2012-10-17\",\"Statement\":[]}" }
  }
  mock_resource "aws_s3_bucket" {
    defaults = { arn = "arn:aws:s3:::balde-de-mentira" }
  }
  mock_resource "aws_sqs_queue" {
    defaults = { arn = "arn:aws:sqs:sa-east-1:123456789012:fila-de-mentira" }
  }
  mock_resource "aws_dynamodb_table" {
    defaults = { arn = "arn:aws:dynamodb:sa-east-1:123456789012:table/de-mentira" }
  }
  mock_resource "aws_iam_role" {
    defaults = { arn = "arn:aws:iam::123456789012:role/de-mentira" }
  }
  mock_resource "aws_lambda_function" {
    defaults = {
      arn        = "arn:aws:lambda:sa-east-1:123456789012:function:de-mentira"
      invoke_arn = "arn:aws:apigateway:sa-east-1:lambda:path/2015-03-31/functions/de-mentira/invocations"
    }
  }
  mock_resource "aws_cloudfront_distribution" {
    defaults = { arn = "arn:aws:cloudfront::123456789012:distribution/DEMENTIRA" }
  }
  mock_resource "aws_apigatewayv2_api" {
    defaults = { execution_arn = "arn:aws:execute-api:sa-east-1:123456789012:de-mentira" }
  }
  mock_resource "aws_sns_topic" {
    defaults = { arn = "arn:aws:sns:sa-east-1:123456789012:de-mentira" }
  }
}

variables {
  site             = "https://galeria.example"
  chave_publica    = "chave de mentira"
  segredo_da_chave = "arn:aws:secretsmanager:sa-east-1:123456789012:secret:vitrine-abc123"
}

run "uma_foto_ruim_nao_repete_o_lote" {
  assert {
    condition     = contains(aws_lambda_event_source_mapping.fotos.function_response_types, "ReportBatchItemFailures")
    error_message = "Sem resposta parcial, uma foto ruim faz o lote inteiro voltar."
  }
}

run "a_fila_espera_a_funcao_terminar" {
  assert {
    condition     = module.nucleo.espera_da_fila >= 6 * aws_lambda_function.funcao["processar"].timeout
    error_message = "A AWS pede que a fila esconda a mensagem por seis vezes o tempo da função."
  }
}

run "ninguem_entra_sem_cracha" {
  assert {
    condition     = alltrue([for rota in aws_apigatewayv2_route.api : rota.authorization_type == "JWT"])
    error_message = "Toda rota precisa conferir o crachá."
  }
  assert {
    condition     = length(aws_cloudfront_distribution.vitrine.default_cache_behavior[0].trusted_key_groups) == 1
    error_message = "A vitrine só entrega foto com endereço assinado."
  }
}

run "nenhuma_permissao_com_asterisco_solto" {
  assert {
    condition = alltrue(flatten([
      for papel in [data.aws_iam_policy_document.processar, data.aws_iam_policy_document.api] : [
        for regra in papel.statement : [
          !contains(regra.resources, "*"),
          alltrue([for acao in regra.actions : !strcontains(acao, "*")]),
        ]
      ]
    ]))
    error_message = "Escreva a ação e o recurso por extenso."
  }
}

run "teto_de_copias_absurdo_e_barrado" {
  command = plan
  variables {
    funcoes_ao_mesmo_tempo = 5000
  }
  expect_failures = [var.funcoes_ao_mesmo_tempo]
}
```

```hcl infra/tests/nucleo.tftest.hcl
mock_provider "aws" {
  mock_data "aws_caller_identity" {
    defaults = { account_id = "123456789012" }
  }
  mock_data "aws_iam_policy_document" {
    defaults = { json = "{\"Version\":\"2012-10-17\",\"Statement\":[]}" }
  }
  mock_resource "aws_s3_bucket" {
    defaults = { arn = "arn:aws:s3:::balde-de-mentira" }
  }
  mock_resource "aws_sqs_queue" {
    defaults = { arn = "arn:aws:sqs:sa-east-1:123456789012:fila-de-mentira" }
  }
}

variables {
  nome = "teste"
  site = "https://galeria.example"
}

run "os_dois_baldes_ficam_fechados" {
  module {
    source = "./nucleo"
  }
  assert {
    condition = length(aws_s3_bucket_public_access_block.fechado) == 2 && alltrue([
      for b in aws_s3_bucket_public_access_block.fechado :
      b.block_public_acls && b.block_public_policy && b.ignore_public_acls && b.restrict_public_buckets
    ])
    error_message = "Original e cópia são fotos de família: nada de balde público."
  }
}

run "a_fila_so_ouve_o_balde_das_originais" {
  module {
    source = "./nucleo"
  }
  assert {
    condition = anytrue([
      for c in data.aws_iam_policy_document.s3_avisa.statement[0].condition :
      c.variable == "aws:SourceArn" && contains(c.values, aws_s3_bucket.originais.arn)
    ])
    error_message = "Sem a condição, qualquer balde do mundo escreveria nesta fila."
  }
  assert {
    condition     = jsondecode(aws_sqs_queue.fotos.redrive_policy).maxReceiveCount == 5
    error_message = "Depois de cinco tentativas, a mensagem precisa ir para as sobras."
  }
}
```

Nenhum destes testes procura saber se o recurso "existe". Eles guardam **decisões**: a resposta parcial, a espera de seis vezes, a permissão sem asterisco.

## Publicar

```bash
npm ci && npm run tipos && npm test
npm run empacotar
cd infra
terraform init && terraform validate && terraform test
terraform plan -out=galeria.plano \
  -var site=https://galeria.example \
  -var "chave_publica=$(cat ../publica.pem)" \
  -var segredo_da_chave=arn:aws:secretsmanager:sa-east-1:123456789012:secret:galeria-vitrine-abc123
terraform apply galeria.plano
```

Executamos tudo até o `terraform test`. O `plan` e o `apply` pedem uma conta e **não foram executados**. Falta também dizer onde mora o estado e quem publica. A [fundação em camadas](/conceitos/fundacao-com-terraform-testes-e-entrega) mostra as duas coisas, com uma esteira que entra na AWS **sem chave fixa**.

## Antes de abrir ao público

- [ ] Numa conta de treino, tentei burlar a licença: arquivo de 30 MB, assinatura trocada e outro nome. Os três falharam.
- [ ] Abri um endereço do S3 direto, sem a vitrine, e recebi "acesso negado".
- [ ] Entrei como uma pessoa e tentei abrir o álbum de outra.
- [ ] Mandei uma foto real de cada celular da equipe e conferi se ficou em pé.
- [ ] Conferi a cota de execuções simultâneas da Lambda: contas novas podem começar com bem menos que 1.000.
- [ ] Alguém assinou o tópico do plantão, e um alarme de teste chegou.
- [ ] Criei um alerta de gasto antes do primeiro `apply`.
- [ ] Olhei a duração e a memória reais nos registros e refiz a conta do mês.

## Para ir além

1. **Apagar de verdade.** A pessoa apaga uma foto, e a original, as cópias e o registro precisam sumir, mesmo que uma etapa falhe. Pense em qual estado novo a foto precisa ter.
2. **Álbum compartilhado.** A avó pode ver, e o primo pode enviar. Onde fica essa regra: no domínio, na API ou na tabela?
3. **Refazer todas as cópias.** Você decidiu criar um terceiro tamanho. Um milhão de fotos antigas precisa dele, sem atrasar as que chegam agora.

## O que ficou de fora

A tela do site, o domínio próprio com certificado, a proteção contra robôs (*WAF*), a busca por rosto ou por lugar e a segunda região. Também não há rastreamento entre a API e a função que reduz: por enquanto, a chave da foto nos registros faz esse papel.

> [!nao] Testar só o caminho feliz
>
> O envio funciona, a foto aparece, e a equipe publica. A primeira semana traz um arquivo cortado, um aviso em dobro e um S3 lento. Neste projeto, a maior parte dos testes trata do que dá **errado**, porque é ali que se perde a foto de alguém.

> [!atencao] Emulador ou conta de treino?
>
> Os dois. O emulador roda em segundos, de graça e sem internet, e por isso serve a cada mudança. A conta de treino é lenta, cobra centavos e diz a verdade. Rode a mesma `testes/nuvem.ts` nela antes de uma versão importante.
