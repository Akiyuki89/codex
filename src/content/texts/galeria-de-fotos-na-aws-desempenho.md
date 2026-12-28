> [!definicao]
>
> Medir um sistema na nuvem sem ter a nuvem tem um limite. Aqui, **medimos** o trabalho do nosso código e **contamos** bytes e leituras. O preço é uma **conta** com a lista oficial. Nenhum tempo de resposta da AWS aparece nestas páginas, porque não vimos nenhum.

> [!analogia] A fita de perfume
>
> Na perfumaria, ninguém ganha um frasco para decidir se gosta. A vendedora borrifa uma **fitinha de papel**. Cem clientes cheiram cem fitas, e o frasco continua cheio. Entregar a foto original em cada miniatura é dar um frasco a quem só queria sentir o cheiro.

```animacao
fita-de-perfume-aws
```

## Reduzir: abrir uma vez

A foto de teste tem 12 megapixels, com manchas e grão, e cerca de 1,9 MB:

```ts medir/foto-de-teste.ts
import sharp from 'sharp'

/** Uma "foto" de 12 megapixels inventada: manchas de cor de vários tamanhos e um pouco de grão. */
export async function fotoDeTeste(semente: number) {
  const width = 4000
  const height = 3000
  const camada = async (divisor: number, sigma: number, media: number) =>
    sharp({
      create: {
        width: Math.ceil(width / divisor),
        height: Math.ceil(height / divisor),
        channels: 3,
        background: '#000',
        noise: { type: 'gaussian', mean: media, sigma },
      },
    })
      .resize(width, height, { kernel: 'cubic', fit: 'fill' })
      .png({ compressionLevel: 0 })
      .toBuffer()
  const [grande, media, grao] = await Promise.all([
    camada(400 + semente, 60, 128),
    camada(20, 40, 128),
    camada(1, 9, 128),
  ])
  return sharp(grande!)
    .composite([
      { input: media!, blend: 'soft-light' },
      { input: grao!, blend: 'soft-light' },
    ])
    .jpeg({ quality: 90 })
    .toBuffer()
}
```

```ts medir/reduzir.ts
// Quanto custa, em tempo de processador, transformar uma foto nas duas cópias.
import sharp from 'sharp'
import { LARGURAS } from '../src/dominio/foto.ts'
import { estudioSharp } from '../src/infra/estudio-sharp.ts'
import { fotoDeTeste } from './foto-de-teste.ts'

sharp.concurrency(1) // como na Lambda de um processador

/** O primeiro rascunho: para cada tamanho, abre a original inteira e depois encolhe. */
async function rascunho(original: Buffer) {
  const tamanhos: number[] = []
  for (const width of Object.values(LARGURAS)) {
    const aberta = await sharp(original).autoOrient().raw().toBuffer({ resolveWithObject: true })
    const { width: w, height: h, channels } = aberta.info
    const copia = await sharp(aberta.data, { raw: { width: w, height: h, channels } })
      .resize({ width })
      .webp({ quality: 80 })
      .toBuffer()
    tamanhos.push(copia.length)
  }
  return tamanhos
}

async function porTamanho(original: Buffer) {
  for (const width of Object.values(LARGURAS)) await sharp(original).autoOrient().resize({ width }).webp({ quality: 80 }).toBuffer()
}

const fotos = await Promise.all([1, 2, 3, 4].map(fotoDeTeste))
const meio = (n: number[]) => n.toSorted((a, b) => a - b)[Math.floor(n.length / 2)]!

async function medir(nome: string, fazer: (foto: Buffer) => Promise<unknown>) {
  for (const foto of fotos) await fazer(foto) // aquecimento
  const rodadas: number[] = []
  for (let i = 0; i < 5; i++) {
    const inicio = process.cpuUsage()
    for (const foto of fotos) await fazer(foto)
    const { user, system } = process.cpuUsage(inicio)
    rodadas.push((user + system) / 1000 / fotos.length)
  }
  console.log(`${nome}: ${meio(rodadas).toFixed(0)} ms de processador por foto (de ${Math.min(...rodadas).toFixed(0)} a ${Math.max(...rodadas).toFixed(0)})`)
}

await medir('abre inteira, uma vez por tamanho', rascunho)
await medir('abre encolhendo, uma vez por tamanho', porTamanho)
await medir('abre encolhendo, uma vez só', (foto) => estudioSharp.reduzir(foto))

const kb = (n: number) => `${Math.round(n / 1024)} KB`
const { copias } = await estudioSharp.reduzir(fotos[0]!)
console.log(`original ${kb(fotos[0]!.length)}, média ${kb(copias.media.length)}, miniatura ${kb(copias.mini.length)}`)
console.log(`página com 50 fotos: ${kb(50 * fotos[0]!.length)} com originais, ${kb(50 * copias.mini.length)} com miniaturas`)
```

O número é **tempo de processador**, e não de relógio, porque a máquina de teste tem outros programas rodando. Cada valor é o do meio de cinco rodadas:

| Jeito | Processador por foto |
| --- | --- |
| Abre a original inteira, uma vez para cada cópia | 234 ms |
| Abre já encolhendo, uma vez para cada cópia | 145 ms |
| Abre já encolhendo, uma vez só | 137 ms |

O grande ganho veio de **abrir encolhendo**. O JPEG guarda a imagem em blocos, e a biblioteca consegue abri-los em tamanho menor. Abrir uma vez em vez de duas rendeu pouco: 6% nesta medição, e entre 6% e 13% nas outras que fizemos. Ficou no código porque não custa nada e deixa a leitura mais simples.

Este tempo não é o da Lambda. O processador de lá é outro, e ainda há a leitura e a gravação no S3.

## A fila: não refazer

Pusemos 200 fotos no emulador. Quatro sumiram do balde, para falhar sempre. Dez avisos foram enviados em dobro:

```ts medir/fila.ts
// Quanto trabalho é jogado fora quando algumas fotos falham. Precisa do emulador ligado.
import { randomUUIDv7 } from 'node:crypto'
import { SendMessageBatchCommand, SQSClient } from '@aws-sdk/client-sqs'
import { esvaziar } from '../local/ponte.ts'
import { processarFoto } from '../src/aplicacao/galeria.ts'
import { armazemEmMemoria, catalogoEmMemoria } from '../src/infra/memoria.ts'
import { chaveOriginal } from '../src/dominio/foto.ts'
import { criarFuncao } from '../src/lambdas/processar.ts'

const FOTOS = 200
const sqs = new SQSClient({})
const fila = process.env.FILA!
console.log = console.error = () => {} // o registro de cada foto só atrapalharia aqui

async function rodar(cuidadosa: boolean) {
  const catalogo = catalogoEmMemoria()
  const armazem = armazemEmMemoria()
  let reducoes = 0
  const estudio = {
    async reduzir() {
      reducoes++
      return { largura: 1, altura: 1, copias: { mini: new Uint8Array(1), media: new Uint8Array(1) } }
    },
  }
  const avisos: string[] = []
  for (let i = 0; i < FOTOS; i++) {
    const foto = { dono: 'ana', album: 'praia', id: randomUUIDv7(), estado: 'esperando' as const }
    await catalogo.criar(foto)
    if (i % 50 !== 7) armazem.arquivos.set(chaveOriginal(foto), new Uint8Array(1)) // 4 fotos somem
    avisos.push(chaveOriginal(foto))
    if (i % 20 === 3) avisos.push(chaveOriginal(foto)) // 10 avisos chegam em dobro
  }
  for (let i = 0; i < avisos.length; i += 10) {
    const Entries = avisos.slice(i, i + 10).map((key, n) => ({
      Id: String(n),
      MessageBody: JSON.stringify({ Records: [{ s3: { object: { key } } }] }),
    }))
    await sqs.send(new SendMessageBatchCommand({ QueueUrl: fila, Entries }))
  }

  // A apressada não confere se a foto já foi feita e, se uma falha, devolve o lote todo.
  const esquecido = { ...catalogo, buscar: async (onde: any) => ({ ...onde, estado: 'esperando' as const }), concluir: async () => true }
  const funcao = criarFuncao((chave) => processarFoto({ catalogo: cuidadosa ? catalogo : esquecido, armazem, estudio }, chave))
  const apressada: typeof funcao = async (lote, contexto) => {
    const { batchItemFailures } = await funcao(lote, contexto)
    return { batchItemFailures: batchItemFailures.length ? lote.Records.map((r) => ({ itemIdentifier: r.messageId })) : [] }
  }
  const entregas = await esvaziar(sqs, fila, cuidadosa ? funcao : apressada)
  process.stdout.write(`${cuidadosa ? 'cuidadosa' : 'apressada'}: ${avisos.length} avisos, ${entregas} entregas, ${reducoes} reduções para ${FOTOS - 4} fotos boas\n`)
}

await rodar(false)
await rodar(true)
```

| Versão | Avisos entregues | Reduções feitas | Necessárias |
| --- | --- | --- | --- |
| Apressada: devolve o lote todo e não confere o estado | 264 | 243 | 196 |
| Cuidadosa: resposta parcial e conferência | 226 | 196 | 196 |

Quatro fotos ruins em duzentas fizeram a versão apressada trabalhar **24% a mais**. O número muda a cada rodada, porque a fila mistura os avisos: numa outra, foram 270 reduções. O da versão cuidadosa foi sempre 196.

## O álbum: ler e assinar

```ts medir/album.ts
// Quanto a tabela lê para mostrar uma página, e quanto custa assinar os endereços. Precisa do emulador.
import { generateKeyPairSync, randomUUIDv7 } from 'node:crypto'
import { DynamoDBClient } from '@aws-sdk/client-dynamodb'
import { getSignedUrl } from '@aws-sdk/cloudfront-signer'
import { BatchWriteCommand, DynamoDBDocumentClient, QueryCommand, ScanCommand } from '@aws-sdk/lib-dynamodb'
import { vitrineCloudFront } from '../src/infra/vitrine-cloudfront.ts'

const TableName = process.env.TABELA!
const banco = DynamoDBDocumentClient.from(new DynamoDBClient({}))
const dono = `medir-${randomUUIDv7()}`

for (let album = 0; album < 100; album++) {
  for (let i = 0; i < 4; i++) {
    const RequestItems = {
      [TableName]: Array.from({ length: 25 }, () => ({
        PutRequest: { Item: { pk: `${dono}#${album}`, sk: randomUUIDv7(), estado: 'pronta', largura: 1280, altura: 960 } },
      })),
    }
    await banco.send(new BatchWriteCommand({ RequestItems }))
  }
}

let lidos = 0
let ExclusiveStartKey: Record<string, any> | undefined
do {
  const pagina = await banco.send(
    new ScanCommand({ TableName, ExclusiveStartKey, FilterExpression: 'pk = :a', ExpressionAttributeValues: { ':a': `${dono}#7` } }),
  )
  lidos += pagina.ScannedCount!
  ExclusiveStartKey = pagina.LastEvaluatedKey
} while (ExclusiveStartKey)
const pagina = await banco.send(
  new QueryCommand({ TableName, Limit: 50, KeyConditionExpression: 'pk = :a', ExpressionAttributeValues: { ':a': `${dono}#7` } }),
)
console.log(`varrer a tabela: ${lidos} itens lidos; pedir pelo álbum: ${pagina.ScannedCount} itens lidos`)

const { privateKey } = generateKeyPairSync('rsa', { modulusLength: 2048 })
const chavePrivada = privateKey.export({ type: 'pkcs8', format: 'pem' }).toString()
const site = 'https://fotos.example'
const chaves = Array.from({ length: 100 }, (_, i) => `prontas/ana/praia/${i}/mini.webp`) // 50 fotos, 2 cópias cada
const vitrine = vitrineCloudFront({ site, idDaChave: 'K1', chavePrivada })

function medir(nome: string, fazer: () => void) {
  for (let i = 0; i < 20; i++) fazer() // aquecimento
  const inicio = performance.now()
  for (let i = 0; i < 100; i++) fazer()
  console.log(`${nome}: ${((performance.now() - inicio) / 100).toFixed(2)} ms por página`)
}
medir('uma assinatura por endereço', () => {
  for (const chave of chaves) {
    getSignedUrl({ url: `${site}/${chave}`, keyPairId: 'K1', privateKey: chavePrivada, dateLessThan: '2030-01-01', algorithm: 'SHA256' })
  }
})
medir('uma assinatura por álbum', () => {
  const endereco = vitrine.abrirAlbum('ana', 'praia')
  for (const chave of chaves) endereco(chave)
})
```

| Pergunta | Jeito apressado | Jeito final |
| --- | --- | --- |
| Itens lidos, com 10.000 na tabela | 10.000 (`Scan`) | 50 (`Query`) |
| Assinar os 100 endereços da página | 85 ms | 0,7 ms |
| Peso das 50 imagens da página | 94.340 KB | 683 KB |

Com o dobro de itens na tabela, o `Scan` leu 20 mil, e o `Query` continuou em 50. Essa é a diferença que importa: um cresce com a **empresa**, e o outro, com a **página**.

## A conta do mês

```ts medir/custo.ts
// A conta de um mês. Preços da lista oficial da AWS para São Paulo, em dólar, lidos em 28/12/2026.
const PRECO = {
  lambdaGBs: 0.0000133334, // máquina ARM
  lambdaPedido: 0.0000002,
  filaPedido: 0.0000004,
  tabelaEscrita: 0.0000009375,
  tabelaLeitura: 0.0000001875,
  s3Gravar: 0.000007,
  s3Ler: 0.00000056,
  s3Mover: 0.00002,
  s3GB: 0.0405,
  s3GBArquivo: 0.0083, // Glacier Instant Retrieval
  apiPedido: 0.00000159,
  cdnGB: 0.11,
  cdnPedido: 0.0000022,
}

// Troque pelos seus números. Os tamanhos vêm de medir/reduzir.ts; o resto é suposição.
const KB = { original: 1887, media: 106, mini: 14 }
const FOTOS = 100_000 // enviadas por mês
const VISTAS = 50 // vezes que cada foto aparece numa página de álbum
const ABERTAS = 5 // vezes que alguém toca na foto para ver maior
const MESES = 12 // de fotos guardadas
const SEGUNDOS = 1 // duração suposta da função por foto

const gb = (kb: number) => kb / 1024 / 1024
const paginas = (FOTOS * VISTAS) / 50

function conta(comCopias: boolean) {
  const guardado = gb(FOTOS * MESES * KB.original)
  const recente = guardado / MESES
  const trafego = comCopias ? VISTAS * KB.mini + ABERTAS * KB.media : (VISTAS + ABERTAS) * KB.original
  return {
    'entrega (CloudFront)': gb(FOTOS * trafego) * PRECO.cdnGB + FOTOS * (VISTAS + ABERTAS) * PRECO.cdnPedido,
    'originais guardadas': comCopias
      ? recente * PRECO.s3GB + (guardado - recente) * PRECO.s3GBArquivo + FOTOS * PRECO.s3Mover
      : guardado * PRECO.s3GB,
    'cópias guardadas': comCopias ? gb(FOTOS * MESES * (KB.media + KB.mini)) * PRECO.s3GB : 0,
    'função que reduz': comCopias ? FOTOS * (SEGUNDOS * (1769 / 1024) * PRECO.lambdaGBs + PRECO.lambdaPedido) : 0,
    'pedidos ao S3 e à fila': FOTOS * PRECO.s3Gravar + (comCopias ? FOTOS * (2 * PRECO.s3Gravar + PRECO.s3Ler + 4 * PRECO.filaPedido) : 0),
    'tabela e API':
      FOTOS * (2 * PRECO.tabelaEscrita + PRECO.tabelaLeitura) + paginas * 2 * PRECO.tabelaLeitura + (FOTOS + paginas) * PRECO.apiPedido,
  }
}

const [antes, depois] = [conta(false), conta(true)]
const dolar = (n: number) => n.toFixed(2).padStart(10)
for (const linha of Object.keys(antes) as (keyof typeof antes)[]) {
  console.log(`${linha.padEnd(24)}${dolar(antes[linha])}${dolar(depois[linha])}`)
}
const soma = (c: typeof antes) => Object.values(c).reduce((a, b) => a + b)
console.log(`${'total em dólar'.padEnd(24)}${dolar(soma(antes))}${dolar(soma(depois))}`)
```

```bash
node medir/custo.ts
```

| Em dólar, por mês | Entregando as originais | Com as cópias |
| --- | --- | --- |
| Entrega (CloudFront) | 1.100,85 | 25,00 |
| Originais guardadas | 87,46 | 25,72 |
| Cópias guardadas | 0,00 | 5,56 |
| Função que reduz | 0,00 | 2,32 |
| Pedidos ao S3 e à fila | 0,70 | 2,32 |
| Tabela e API | 0,56 | 0,56 |
| **Total** | **1.189,57** | **61,48** |

Os preços são os da lista pública da AWS para São Paulo, lidos em 28 de dezembro de 2026. O resto é **suposição**: 100 mil fotos por mês, cada uma vista 50 vezes em miniatura e 5 vezes maior, com 12 meses de fotos guardadas.

A linha mais incerta é a função, porque um segundo por foto é um palpite. Veja como ela pesa pouco: com **três** segundos, custaria US$ 6,93, e o total iria a US$ 66. O que manda na conta é a **entrega**. É para lá que o esforço deve ir.

Ficaram fora: impostos, câmbio, registros (*logs*), login, cópia de segurança da tabela, o cofre da chave e o nível gratuito, que baixaria um pouco os dois lados.

## O arquivo barato

Depois de 30 dias, a original vai para o *Glacier Instant Retrieval*. Guardar ali custa um quinto, e abrir continua imediato. Em troca, cada leitura é cobrada, e há um mínimo de 90 dias. Serve para o que se guarda muito e se abre pouco. As **cópias** ficam no S3 comum, porque são abertas o tempo todo.

> [!nao] Otimizar a função primeiro
>
> A função que reduz é o código mais interessante, e dá vontade de passar a semana nela. Ela é 4% da conta final. Antes de otimizar, faça a tabela acima com os seus números e ataque a linha maior.

> [!atencao] O ganho depende da vista
>
> Se quase ninguém abre os álbuns, a entrega encolhe e o que sobra é guardar. Um serviço de cópia de segurança, por exemplo, teria outra tabela e outro desenho. Troque `VISTAS` no programa e veja a linha maior mudar de lugar.
