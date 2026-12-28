> [!definicao]
>
> **Reduzir** uma foto é abrir o arquivo, transformá-lo em pontos de cor, juntar pontos vizinhos e gravar de novo. Abrir e gravar custam caro. O segredo do desempenho é **abrir uma vez só**.

> [!analogia] A peça de queijo
>
> O freguês quer uma fatia grande e um cubinho para provar. A atendente não abre **duas** peças de dez quilos. Ela corta a fatia e, **da fatia**, tira o cubinho. O cubinho tem o mesmo gosto, e a peça volta logo para a geladeira.

```animacao
peca-de-queijo-aws
```

## O estúdio

```ts src/infra/estudio-sharp.ts
import sharp from 'sharp'
import type { Estudio } from '../aplicacao/portas.ts'
import { FotoImpossivel, LARGURAS } from '../dominio/foto.ts'

sharp.cache(false) // cada foto é aberta uma vez só: guardar o que já passou é memória perdida

/** Uma foto de 100 megapixels cabe. Um arquivo pequeno que se diz gigante, não. */
const MAIOR_AREA = 100_000_000

export const estudioSharp: Estudio = {
  async reduzir(original) {
    try {
      // Abre a original uma vez, já encolhendo. A cópia menor sai da maior.
      const media = await sharp(original, { limitInputPixels: MAIOR_AREA, failOn: 'error' })
        .autoOrient()
        .resize({ width: LARGURAS.media, withoutEnlargement: true })
        .toColourspace('srgb')
        .raw()
        .toBuffer({ resolveWithObject: true })
      const { width, height, channels } = media.info
      const maior = () => sharp(media.data, { raw: { width, height, channels } })
      const [copiaMini, copiaMedia] = await Promise.all([
        maior().resize({ width: LARGURAS.mini, withoutEnlargement: true }).webp({ quality: 75 }).toBuffer(),
        maior().webp({ quality: 80 }).toBuffer(),
      ])
      return { largura: width, altura: height, copias: { mini: copiaMini, media: copiaMedia } }
    } catch (erro) {
      throw new FotoImpossivel('imagem-invalida', { cause: erro })
    }
  },
}
```

Quem faz o trabalho é o [sharp](https://sharp.pixelplumbing.com/), uma biblioteca que usa código nativo muito rápido. Os passos têm motivo:

| Passo | Motivo |
| --- | --- |
| `limitInputPixels` | Recusar o arquivo que promete uma imagem gigante |
| `autoOrient` | O celular grava deitado e anota "gire". Sem isto, a avó aparece de lado |
| `resize` já na leitura | O JPEG permite abrir em tamanho menor, sem montar todos os pontos |
| `toColourspace('srgb')` | Uma cor só para todas as telas |
| `webp` | Arquivo pequeno, aceito pelos navegadores atuais |

## A bomba de descompressão

Um arquivo de menos de 1 MB pode dizer: "sou uma imagem de 12.000 por 12.000". Se a função acreditar, ela reserva centenas de megabytes e cai. Repetida cinco vezes, cai cinco vezes. Isso tem nome, *bomba de descompressão*, e está nos testes:

```ts testes/estudio.test.ts
import assert from 'node:assert/strict'
import { test } from 'node:test'
import sharp from 'sharp'
import { FotoImpossivel } from '../src/dominio/foto.ts'
import { estudioSharp } from '../src/infra/estudio-sharp.ts'

const lisa = (width: number, height: number) => sharp({ create: { width, height, channels: 3, background: '#c96' } })

test('a foto encolhe, e a proporção fica', async () => {
  const { largura, altura, copias } = await estudioSharp.reduzir(await lisa(3000, 2000).jpeg().toBuffer())
  assert.deepEqual([largura, altura], [1280, 853])
  assert.equal((await sharp(copias.mini).metadata()).width, 320)
})

test('foto tirada com o celular em pé sai em pé', async () => {
  const deitada = await lisa(3000, 2000).withMetadata({ orientation: 6 }).jpeg().toBuffer()
  const { largura, altura } = await estudioSharp.reduzir(deitada)
  assert.ok(altura > largura)
})

test('o lugar onde a foto foi tirada não vai para a internet', async () => {
  const comLugar = await lisa(2000, 1000)
    .withExif({ IFD3: { GPSLatitudeRef: 'S', GPSLatitude: '22/1 54/1 0/1' } })
    .jpeg()
    .toBuffer()
  assert.ok((await sharp(comLugar).metadata()).exif)
  const { copias } = await estudioSharp.reduzir(comLugar)
  for (const copia of Object.values(copias)) assert.equal((await sharp(copia).metadata()).exif, undefined)
})

test('foto pequena não é esticada', async () => {
  const { largura } = await estudioSharp.reduzir(await lisa(200, 100).png().toBuffer())
  assert.equal(largura, 200)
})

test('texto com nome de foto, foto cortada e imagem gigante são impossíveis', async () => {
  const inteira = await lisa(2000, 1500).jpeg().toBuffer()
  const gigante = await lisa(12_000, 12_000).png({ palette: true }).toBuffer()
  assert.ok(gigante.length < 1_000_000, 'o arquivo é pequeno: o tamanho está na promessa')
  for (const ruim of [Buffer.from('oi, sou uma foto'), inteira.subarray(0, inteira.length / 2), gigante]) {
    await assert.rejects(estudioSharp.reduzir(ruim), FotoImpossivel)
  }
})
```

O teste do lugar merece atenção. Fotos de celular guardam latitude e longitude num bloco chamado **EXIF**. Publicar isso é publicar o endereço da casa. O sharp descarta o bloco por padrão, e o teste garante que ninguém mude isso sem notar. A **original** continua com ele, e por isso nunca sai do balde fechado.

## O pacote

A Lambda recebe um arquivo zip. O nosso código vira um arquivo só, com o esbuild. O sharp não pode, porque traz um programa compilado para cada tipo de máquina:

```ts empacotar.ts
// Monta os dois pacotes da Lambda. O sharp vai com o binário da máquina da AWS, e não o da sua.
import { execFileSync } from 'node:child_process'
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { build } from 'esbuild'

const versao = JSON.parse(readFileSync('package.json', 'utf8')).dependencies.sharp

for (const nome of ['processar', 'api']) {
  const pasta = `dist/${nome}`
  rmSync(pasta, { recursive: true, force: true })
  mkdirSync(pasta, { recursive: true })
  await build({
    entryPoints: [`src/lambdas/${nome}.ts`],
    outfile: `${pasta}/index.mjs`,
    bundle: true,
    platform: 'node',
    target: 'node26',
    format: 'esm',
    minify: true,
    external: ['sharp'],
    // Algumas dependências ainda chamam require, que não existe em módulos modernos.
    banner: { js: "import{createRequire}from'node:module';const require=createRequire(import.meta.url);" },
  })
  if (nome === 'processar') {
    writeFileSync(`${pasta}/package.json`, JSON.stringify({ dependencies: { sharp: versao } }))
    const maquina = ['--os=linux', '--cpu=arm64', '--libc=glibc']
    execFileSync('npm', ['install', '--ignore-scripts', '--no-audit', '--no-fund', ...maquina], { cwd: pasta, stdio: 'inherit' })
  }
  rmSync(`${pasta}.zip`, { force: true })
  execFileSync('zip', ['-qrX', `../${nome}.zip`, '.'], { cwd: pasta })
}
```

Trocar `--cpu=arm64` pela máquina de quem empacota é o erro clássico: funciona no seu computador e falha na nuvem. O pacote que reduz ficou com 9,0 MB, e o da API, com 0,2 MB. Conferimos que o binário dentro do zip é o de ARM, mas **não o executamos**, porque não tínhamos uma máquina dessas.

## As duas funções e o que cada uma pode

```hcl infra/funcoes.tf
locals {
  segundos = 60
  funcoes = {
    processar = {
      memoria  = 1769 # com 1.769 MB, a função tem um processador inteiro
      segundos = local.segundos
      ambiente = {}
    }
    api = {
      memoria  = 512
      segundos = 10
      ambiente = {
        SITE          = "https://${aws_cloudfront_distribution.vitrine.domain_name}"
        CHAVE_ID      = aws_cloudfront_public_key.vitrine.id
        CHAVE_SEGREDO = var.segredo_da_chave
      }
    }
  }
}

data "aws_iam_policy_document" "lambda_assume" {
  statement {
    actions = ["sts:AssumeRole"]
    principals {
      type        = "Service"
      identifiers = ["lambda.amazonaws.com"]
    }
  }
}

data "aws_iam_policy_document" "pode" {
  for_each = local.funcoes
  statement {
    actions   = ["logs:CreateLogStream", "logs:PutLogEvents"]
    resources = ["${aws_cloudwatch_log_group.funcao[each.key].arn}:*"]
  }
}

data "aws_iam_policy_document" "processar" {
  source_policy_documents = [data.aws_iam_policy_document.pode["processar"].json]
  statement {
    actions   = ["sqs:ReceiveMessage", "sqs:DeleteMessage", "sqs:GetQueueAttributes"]
    resources = [module.nucleo.pecas.fila_arn]
  }
  statement {
    actions   = ["s3:GetObject"]
    resources = ["${module.nucleo.pecas.originais_arn}/originais/*"]
  }
  statement {
    actions   = ["s3:PutObject"]
    resources = ["${module.nucleo.pecas.prontas_arn}/prontas/*"]
  }
  statement {
    actions   = ["dynamodb:GetItem", "dynamodb:UpdateItem"]
    resources = [module.nucleo.pecas.tabela_arn]
  }
}

data "aws_iam_policy_document" "api" {
  source_policy_documents = [data.aws_iam_policy_document.pode["api"].json]
  statement {
    actions   = ["s3:PutObject"] # quem assina o envio só autoriza o que ele mesmo pode fazer
    resources = ["${module.nucleo.pecas.originais_arn}/originais/*"]
  }
  statement {
    actions   = ["dynamodb:PutItem", "dynamodb:Query"]
    resources = [module.nucleo.pecas.tabela_arn]
  }
  statement {
    actions   = ["secretsmanager:GetSecretValue"]
    resources = [var.segredo_da_chave]
  }
}

resource "aws_iam_role" "funcao" {
  for_each           = local.funcoes
  name               = "${var.nome}-${each.key}"
  assume_role_policy = data.aws_iam_policy_document.lambda_assume.json
}

resource "aws_iam_role_policy" "funcao" {
  for_each = {
    processar = data.aws_iam_policy_document.processar.json
    api       = data.aws_iam_policy_document.api.json
  }
  name   = "so-o-que-usa"
  role   = aws_iam_role.funcao[each.key].id
  policy = each.value
}

resource "aws_cloudwatch_log_group" "funcao" {
  for_each          = local.funcoes
  name              = "/aws/lambda/${var.nome}-${each.key}"
  retention_in_days = 14
}

resource "aws_lambda_function" "funcao" {
  for_each         = local.funcoes
  function_name    = "${var.nome}-${each.key}"
  role             = aws_iam_role.funcao[each.key].arn
  runtime          = "nodejs26.x"
  architectures    = ["arm64"]
  handler          = "index.handler"
  filename         = "${var.pacotes}/${each.key}.zip"
  source_code_hash = filebase64sha256("${var.pacotes}/${each.key}.zip")
  memory_size      = each.value.memoria
  timeout          = each.value.segundos
  environment {
    variables = merge(each.value.ambiente, {
      TABELA          = module.nucleo.pecas.tabela
      BALDE_ORIGINAIS = module.nucleo.pecas.originais
      BALDE_PRONTAS   = module.nucleo.pecas.prontas
    })
  }
  depends_on = [aws_cloudwatch_log_group.funcao, aws_iam_role_policy.funcao]
}

resource "aws_lambda_event_source_mapping" "fotos" {
  event_source_arn        = module.nucleo.pecas.fila_arn
  function_name           = aws_lambda_function.funcao["processar"].arn
  batch_size              = 5
  function_response_types = ["ReportBatchItemFailures"] # sem isto, uma foto ruim repete o lote inteiro
  scaling_config {
    maximum_concurrency = var.funcoes_ao_mesmo_tempo
  }
}
```

Compare os dois papéis. A função que reduz **lê** originais e **grava** cópias. A API não lê foto nenhuma: ela pode gravar originais, porque a licença de envio nunca vale mais do que as permissões de quem a assinou. Nenhuma das duas consegue apagar uma foto.

Dois números merecem explicação:

- **1.769 MB de memória.** Na Lambda, processador e memória vêm juntos, e nesse ponto a função ganha um processador inteiro. Reduzir foto é conta, então menos memória só faria demorar mais.
- **20 cópias ao mesmo tempo.** É um teto. Sem ele, uma enxurrada de fotos ocuparia a cota de execuções da conta inteira, e a API ficaria sem vez.

> [!nao] Confiar na extensão do arquivo
>
> `foto.jpg` é um nome, e qualquer um escreve um nome. O tipo que o navegador declara também. Só existe um jeito de saber se é uma foto: tentar abrir, com limite de tamanho, num lugar que possa falhar sem derrubar o resto.

> [!atencao] A foto do iPhone
>
> Muitos iPhones gravam em HEIC, um formato com patentes. O sharp que se instala pronto não o abre, e por isso a galeria só aceita JPEG, PNG e WebP. Para aceitar HEIC, é preciso compilar o sharp com outras bibliotecas ou converter no celular antes de enviar.
