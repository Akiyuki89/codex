> [!definicao]
>
> Para enviar um arquivo, o navegador usa o formato **multipart/form-data**: um corpo dividido em partes, algumas com texto e outras com arquivos. O **@fastify/multipart** lê essas partes e entrega cada arquivo como um [stream](/conceitos/streams), ou seja, aos poucos.

> [!analogia] O caminhão de mudança
>
> Ninguém descarrega a mudança inteira na calçada para depois levar para dentro. Os carregadores fazem uma **fila do caminhão até o quarto**, e cada caixa passa direto. O caminhão pode ser enorme: a calçada continua livre. Aqui, a calçada é a memória do servidor.

```animacao
caminhao-de-mudanca-fastify
```

## Da rede para o disco

```bash
npm install @fastify/multipart
```

```ts servidor.ts
import { randomUUID } from 'node:crypto'
import { createWriteStream } from 'node:fs'
import { mkdir, unlink } from 'node:fs/promises'
import { join } from 'node:path'
import { pipeline } from 'node:stream/promises'
import multipart from '@fastify/multipart'
import Fastify from 'fastify'

const pasta = join(import.meta.dirname, 'fotos')
const extensoes = new Map([['image/png', '.png'], ['image/jpeg', '.jpg']])
await mkdir(pasta, { recursive: true })

const app = Fastify()
app.register(multipart, { limits: { files: 1, fileSize: 2 * 1024 * 1024 } })

app.post('/fotos', async (request, reply) => {
  const parte = await request.file()
  if (!parte) return reply.code(400).send({ erro: 'Envie uma foto' })

  const extensao = extensoes.get(parte.mimetype)
  if (!extensao) return reply.code(415).send({ erro: 'Só PNG ou JPEG' })

  const nome = randomUUID() + extensao
  await pipeline(parte.file, createWriteStream(join(pasta, nome)))

  if (parte.file.truncated) {
    await unlink(join(pasta, nome))
    return reply.code(413).send({ erro: 'Foto maior que 2 MB' })
  }
  return reply.code(201).send({ nome })
})

await app.listen({ port: 3000 })
```

```bash
curl -F foto=@pao.png http://localhost:3000/fotos
curl -F foto=@grande.png http://localhost:3000/fotos
curl -F foto=@nota.txt http://localhost:3000/fotos
```

```json
{"nome":"0d0b3e58-7131-4a03-acb6-ab6ad229483d.png"}
{"erro":"Foto maior que 2 MB"}
{"erro":"Só PNG ou JPEG"}
```

O `pipeline` é a fila de carregadores: lê um pedaço, grava, lê o próximo. E o `truncated` é indispensável. Ao bater no limite, a leitura **para sem erro**, e no disco fica meio arquivo.

## Três desconfianças

| O que o cliente manda | Por que não confiar | O que fazer |
| --- | --- | --- |
| `filename` | Pode ser `../../servidor.ts` | Crie o nome você, com `randomUUID` |
| `mimetype` | É só o que ele declarou | Lista curta de tipos e, no fim, confira o conteúdo |
| Tamanho | Pode não ter fim | `limits`, sempre |

Um PNG de verdade começa sempre com os mesmos oito bytes. Bibliotecas como `sharp` abrem a imagem e recusam o que não é imagem. Reabrir e regravar a foto ainda remove dados escondidos nela, como o local onde foi tirada.

> [!nao] Não sirva o que recebeu ao lado do site
>
> Um arquivo HTML enviado por um estranho, aberto no seu endereço, roda código com os cookies de quem visita. Entregue uploads de outro domínio ou force o download.

## Texto junto com arquivo

```ts partes.ts
for await (const parte of request.parts()) {
  if (parte.type === 'file') await guardar(parte.file)
  else console.log(parte.fieldname, parte.value)
}
```

As partes chegam **na ordem do formulário**. Ponha os campos de texto antes do arquivo, para já conhecê-los quando ele começar. E consuma todo arquivo que receber: um que ficou sem leitura trava o pedido.

## Tudo no body

Para arquivo pequeno, há um atalho que permite usar schema:

```ts body.ts
import multipart from '@fastify/multipart'
import Fastify from 'fastify'

const app = Fastify()
app.register(multipart, { attachFieldsToBody: 'keyValues', limits: { fileSize: 100_000 } })

app.post<{ Body: { produto: string; foto: Buffer } }>('/fotos', {
  schema: {
    body: { type: 'object', required: ['produto', 'foto'], properties: { produto: { type: 'string' }, foto: {} } },
  },
}, async ({ body }) => ({ produto: body.produto, bytes: body.foto.length }))

const dados = new FormData()
dados.set('produto', 'sonho')
dados.set('foto', new File(['conteúdo'], 'sonho.png'))
const resposta = await app.inject({ method: 'POST', url: '/fotos', payload: dados })
console.log(resposta.body)
```

```bash
node body.ts
```

```json
{"produto":"sonho","bytes":9}
```

O arquivo vira um `Buffer`: fica **inteiro na memória**. Dez pessoas com 50 MB cada são 500 MB.

> [!sim] O limite do pedido inteiro
>
> O `bodyLimit` **não** soma as partes de um multipart. Quem limita o total são `files`, `fields`, `fieldSize` e `fileSize` juntos, ou o [proxy](/conceitos/proxy-reverso-no-fastify) na frente.

> [!atencao] Direto para o armazenamento
>
> Com vários servidores, a foto gravada no disco de um não existe nos outros. O usual é guardar num serviço como o S3. Melhor ainda: o servidor só gera um endereço assinado, e o navegador envia o arquivo direto para lá.
