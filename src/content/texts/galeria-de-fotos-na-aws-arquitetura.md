> [!definicao]
>
> Aqui a **arquitetura limpa** responde a uma pergunta prática: **o que sobra se a AWS sair?** Sobra tudo o que está em `dominio/` e `aplicacao/`. Nenhum arquivo dessas pastas importa o SDK da AWS.

> [!analogia] A cantiga de roda
>
> A mesma cantiga é cantada com piano, com violão ou só com palmas. A letra e a melodia não mudam: muda **quem acompanha**. Se o piano quebrar, a roda continua. A regra é a cantiga. S3 e DynamoDB são os instrumentos do dia.

```animacao
cantiga-de-roda-aws
```

## Quem pode conhecer quem

| Pasta | Conhece | Não pode conhecer |
| --- | --- | --- |
| `dominio/` | Nada além de si | Portas, SDK, Lambda |
| `aplicacao/` | O domínio e as portas | S3, DynamoDB, sharp |
| `infra/` | As portas que ela atende | As funções Lambda |
| `lambdas/` | Tudo, porque é quem monta | |

As setas apontam para dentro. É o mesmo desenho da [arquitetura hexagonal](/conceitos/introducao-a-arquitetura-hexagonal).

## O que é uma foto

```ts src/dominio/foto.ts
export const LARGURAS = { mini: 320, media: 1280 } as const
export type Tamanho = keyof typeof LARGURAS

export const MAIOR_ARQUIVO = 25 * 1024 * 1024
export const TIPOS = ['image/jpeg', 'image/png', 'image/webp'] as const

/** O endereço de uma foto: de quem é, em que álbum está e qual é. */
export interface Endereco {
  dono: string
  album: string
  id: string
}

export type Resultado =
  | { estado: 'pronta'; largura: number; altura: number }
  | { estado: 'recusada'; motivo: string }

export type Foto = Endereco & (Resultado | { estado: 'esperando' })

/** A foto nunca vai dar certo, não importa quantas vezes alguém tente. */
export class FotoImpossivel extends Error {}

const NOME = /^[a-z0-9-]{1,64}$/

export function novaFoto(dono: string, album: string, tipo: string, id: string): Foto {
  if (!NOME.test(dono) || !NOME.test(album)) throw new FotoImpossivel('album-invalido')
  if (!TIPOS.some((t) => t === tipo)) throw new FotoImpossivel('tipo-nao-aceito')
  return { dono, album, id, estado: 'esperando' }
}

export const chaveOriginal = (f: Endereco) => `originais/${f.dono}/${f.album}/${f.id}`
export const chaveCopia = (f: Endereco, t: Tamanho) => `prontas/${f.dono}/${f.album}/${f.id}/${t}.webp`

/** O caminho de volta: do nome do arquivo para o endereço. Nome estranho devolve nada. */
export function lerChaveOriginal(chave: string): Endereco | undefined {
  const [pasta, dono, album, id, ...resto] = chave.split('/')
  if (pasta !== 'originais' || !dono || !album || !id || resto.length) return undefined
  return { dono, album, id }
}
```

Três coisas para notar:

- A foto está `esperando`, `pronta` ou `recusada`. Os dois últimos são finais.
- O nome do arquivo carrega o endereço da foto: dono, álbum e número. Quem lê o aviso do S3 descobre de quem ela é sem consultar mais nada.
- `FotoImpossivel` marca o erro que **não adianta repetir**. Um arquivo de texto não vira foto na quinta tentativa.

## As portas

```ts src/aplicacao/portas.ts
import type { Endereco, Foto, Resultado, Tamanho } from '../dominio/foto.ts'

export interface Envio {
  url: string
  campos: Record<string, string>
}

export interface Armazem {
  /** Um formulário que vale por poucos minutos, para um arquivo só, até um tamanho só. */
  autorizarEnvio(chave: string, tipo: string): Promise<Envio>
  ler(chave: string): Promise<Uint8Array>
  gravar(chave: string, bytes: Uint8Array): Promise<void>
}

export interface Pagina {
  fotos: Foto[]
  proxima?: string
}

export interface Catalogo {
  criar(foto: Foto): Promise<void>
  buscar(onde: Endereco): Promise<Foto | undefined>
  /** Muda a foto só se ela ainda estava esperando. Devolve se foi ESTA chamada que mudou. */
  concluir(onde: Endereco, resultado: Resultado): Promise<boolean>
  listar(dono: string, album: string, limite: number, depoisDe?: string): Promise<Pagina>
}

export interface Reduzida {
  largura: number
  altura: number
  copias: Record<Tamanho, Uint8Array>
}

export interface Estudio {
  /** Lança FotoImpossivel se o arquivo não for uma imagem que se possa abrir. */
  reduzir(original: Uint8Array): Promise<Reduzida>
}

export interface Vitrine {
  /** Prepara uma vez a autorização do álbum e devolve quem monta o endereço de cada cópia. */
  abrirAlbum(dono: string, album: string): (chave: string) => string
}
```

Repare que a porta `concluir` promete um comportamento, e não só um formato: ela diz **se foi esta chamada** que mudou a foto. É essa promessa que protege do aviso repetido. Todo adaptador precisa cumpri-la, inclusive o de memória.

## Os três casos de uso

```ts src/aplicacao/galeria.ts
import {
  chaveCopia,
  chaveOriginal,
  FotoImpossivel,
  lerChaveOriginal,
  novaFoto,
  type Resultado,
} from '../dominio/foto.ts'
import type { Armazem, Catalogo, Estudio, Vitrine } from './portas.ts'

export async function pedirEnvio(
  p: { catalogo: Catalogo; armazem: Armazem; sortearId: () => string },
  pedido: { dono: string; album: string; tipo: string },
) {
  const foto = novaFoto(pedido.dono, pedido.album, pedido.tipo, p.sortearId())
  await p.catalogo.criar(foto)
  return { id: foto.id, envio: await p.armazem.autorizarEnvio(chaveOriginal(foto), pedido.tipo) }
}

export type Desfecho = 'pronta' | 'recusada' | 'repetida' | 'ignorada'

export async function processarFoto(
  p: { catalogo: Catalogo; armazem: Armazem; estudio: Estudio },
  chave: string,
): Promise<Desfecho> {
  const onde = lerChaveOriginal(chave)
  const foto = onde && (await p.catalogo.buscar(onde))
  if (!foto) return 'ignorada'
  if (foto.estado !== 'esperando') return 'repetida'

  let resultado: Resultado
  try {
    const { largura, altura, copias } = await p.estudio.reduzir(await p.armazem.ler(chave))
    // Primeiro as cópias, depois o aviso. Ao contrário, alguém abriria uma foto que ainda não existe.
    await Promise.all([
      p.armazem.gravar(chaveCopia(foto, 'mini'), copias.mini),
      p.armazem.gravar(chaveCopia(foto, 'media'), copias.media),
    ])
    resultado = { estado: 'pronta', largura, altura }
  } catch (erro) {
    if (!(erro instanceof FotoImpossivel)) throw erro // pode dar certo depois: a fila tenta de novo
    resultado = { estado: 'recusada', motivo: erro.message }
  }
  return (await p.catalogo.concluir(foto, resultado)) ? resultado.estado : 'repetida'
}

export async function listarAlbum(
  p: { catalogo: Catalogo; vitrine: Vitrine },
  pedido: { dono: string; album: string; limite: number; depoisDe?: string },
) {
  const { fotos, proxima } = await p.catalogo.listar(
    pedido.dono,
    pedido.album,
    Math.min(Math.max(pedido.limite, 1), 100),
    pedido.depoisDe,
  )
  const endereco = p.vitrine.abrirAlbum(pedido.dono, pedido.album)
  return {
    fotos: fotos.map((f) => ({
      ...f,
      ...(f.estado === 'pronta' && {
        mini: endereco(chaveCopia(f, 'mini')),
        media: endereco(chaveCopia(f, 'media')),
      }),
    })),
    proxima,
  }
}
```

O `processarFoto` é o coração. Leia os quatro desfechos:

| Desfecho | Quando | A fila faz o quê |
| --- | --- | --- |
| `pronta` | Deu certo | Apaga o aviso |
| `recusada` | O arquivo não é uma foto que se possa abrir | Apaga o aviso |
| `repetida` | Alguém já cuidou desta foto | Apaga o aviso |
| `ignorada` | Ninguém pediu para enviar este arquivo | Apaga o aviso |

Qualquer outro erro **sobe**. O S3 pode estar fora do ar por um minuto, e então repetir é exatamente o que queremos.

A ordem das gravações também importa. As cópias vêm antes do aviso de pronta. Se a função morrer no meio, a foto continua `esperando`, e a próxima tentativa refaz as cópias por cima. Ninguém vê um endereço quebrado.

## As mesmas portas, em memória

```ts src/infra/memoria.ts
import type { Armazem, Catalogo, Vitrine } from '../aplicacao/portas.ts'
import type { Endereco, Foto } from '../dominio/foto.ts'

/** As mesmas portas, em memória: servem aos testes da regra, que rodam sem nuvem nenhuma. */
export function catalogoEmMemoria(): Catalogo & { fotos: Map<string, Foto> } {
  const fotos = new Map<string, Foto>()
  const nome = (e: Endereco) => `${e.dono}/${e.album}/${e.id}`
  return {
    fotos,
    async criar(foto) {
      fotos.set(nome(foto), foto)
    },
    async buscar(onde) {
      return fotos.get(nome(onde))
    },
    async concluir({ dono, album, id }, resultado) {
      const atual = fotos.get(nome({ dono, album, id }))
      if (atual?.estado !== 'esperando') return false
      fotos.set(nome(atual), { dono, album, id, ...resultado })
      return true
    },
    async listar(dono, album, limite, depoisDe) {
      const todas = [...fotos.values()]
        .filter((f) => f.dono === dono && f.album === album && (!depoisDe || f.id < depoisDe))
        .sort((a, b) => (a.id < b.id ? 1 : -1))
      const pagina = todas.slice(0, limite)
      return { fotos: pagina, proxima: todas.length > limite ? pagina.at(-1)?.id : undefined }
    },
  }
}

export function armazemEmMemoria(): Armazem & { arquivos: Map<string, Uint8Array> } {
  const arquivos = new Map<string, Uint8Array>()
  return {
    arquivos,
    async autorizarEnvio(chave, tipo) {
      return { url: 'memoria://envio', campos: { key: chave, 'Content-Type': tipo } }
    },
    async ler(chave) {
      const bytes = arquivos.get(chave)
      if (!bytes) throw new Error(`não achei ${chave}`)
      return bytes
    },
    async gravar(chave, bytes) {
      arquivos.set(chave, bytes)
    },
  }
}

export const vitrineSimples: Vitrine = { abrirAlbum: () => (chave) => `https://vitrine.example/${chave}` }
```

Com estas cinquenta linhas, a regra inteira é testada em milissegundos e sem emulador. O teste da repetição, por exemplo, conta quantas vezes o estúdio abriu a foto:

```ts testes/galeria.test.ts
test('o mesmo aviso duas vezes faz o trabalho uma vez', async () => {
  const { p, enviar, aberturas } = montar()
  const chave = await enviar()
  assert.deepEqual([await processarFoto(p, chave), await processarFoto(p, chave)], ['pronta', 'repetida'])
  assert.equal(aberturas(), 1)
})
```

## O que o projeto instala

```json package.json
{
  "name": "galeria",
  "private": true,
  "type": "module",
  "engines": { "node": ">=26" },
  "scripts": {
    "tipos": "tsc",
    "test": "node --test testes/*.test.ts",
    "nuvem": "node --test testes/nuvem.ts",
    "medir": "node medir/reduzir.ts && node medir/fila.ts && node medir/album.ts",
    "empacotar": "node empacotar.ts"
  },
  "dependencies": {
    "@aws-sdk/client-dynamodb": "3.1197.0",
    "@aws-sdk/client-s3": "3.1197.0",
    "@aws-sdk/client-secrets-manager": "3.1197.0",
    "@aws-sdk/cloudfront-signer": "3.1193.0",
    "@aws-sdk/lib-dynamodb": "3.1197.0",
    "@aws-sdk/s3-presigned-post": "3.1197.0",
    "sharp": "0.35.6"
  },
  "devDependencies": {
    "@aws-sdk/client-sqs": "3.1197.0",
    "@types/aws-lambda": "8.10.166",
    "@types/node": "26.6.12",
    "esbuild": "0.28.2",
    "typescript": "7.1.2"
  }
}
```

```json tsconfig.json
{
  "compilerOptions": {
    "target": "es2025",
    "module": "nodenext",
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "allowImportingTsExtensions": true,
    "erasableSyntaxOnly": true,
    "verbatimModuleSyntax": true,
    "noEmit": true,
    "skipLibCheck": true
  },
  "include": ["src", "testes", "medir", "local", "empacotar.ts"]
}
```

O Node 26 roda TypeScript direto, sem etapa de tradução. O `tsc` serve só para conferir os tipos, e o `esbuild` entra no fim, para montar o pacote da Lambda.

> [!nao] A regra dentro do `handler`
>
> O exemplo mais comum da internet lê o evento, chama o S3, reduz a imagem e grava no banco, tudo na mesma função. Funciona na demonstração. Depois, para testar o que acontece com um aviso repetido, você precisa de uma conta na AWS.

> [!atencao] Quatro portas para duas funções
>
> Em uma Lambda de vinte linhas que só repassa um aviso, separar em camadas é enfeite. Aqui há uma regra que vale proteger: estados, repetição e dois tipos de erro. Se a sua função não tem **decisão**, deixe tudo num arquivo só.
