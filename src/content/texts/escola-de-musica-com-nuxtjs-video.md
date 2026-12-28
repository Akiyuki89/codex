> [!definicao]
>
> Um **link assinado** carrega a própria permissão. Ele diz “aula 1, da Ana, até 15h02” e traz no fim uma assinatura calculada com um segredo. Mudar uma letra **estraga a assinatura**. Conferir não exige banco nem login.

> [!analogia] O ingresso com carimbo
>
> A bilheteria carimba no ingresso o dia e a hora. Na porta, o fiscal **olha o carimbo**. Ele não telefona para a bilheteria a cada pessoa. Riscar a hora com caneta não adianta, porque o carimbo não bate mais. E, passada a hora, o ingresso verdadeiro também não entra.

```animacao
ingresso-com-carimbo-nuxtjs
```

## Assinar e conferir

```ts server/infra/segredos.ts
import { createHash, createHmac, randomBytes, scrypt, timingSafeEqual } from 'node:crypto'
import { promisify } from 'node:util'
import type { Segredos } from '../aplicacao/portas.ts'

const derivar = promisify(scrypt) as (senha: string, sal: string, tamanho: number) => Promise<Buffer>
const iguais = (a: Buffer, b: Buffer) => a.length === b.length && timingSafeEqual(a, b)

export async function guardarSenha(senha: string) {
  const sal = randomBytes(16).toString('hex')
  return `${sal}:${(await derivar(senha, sal, 32)).toString('hex')}`
}

export function criarSegredos(segredo: string): Segredos {
  const assinar = (texto: string) => createHmac('sha256', segredo).update(texto).digest('base64url')
  return {
    async conferirSenha(senha, guardada) {
      const [sal, hash] = (guardada ?? `ninguem:${'0'.repeat(64)}`).split(':')
      return iguais(await derivar(senha, sal!, 32), Buffer.from(hash!, 'hex'))
    },
    novaChave: () => randomBytes(32).toString('base64url'),
    // No banco fica só o resumo. Quem copiar o banco não consegue entrar com ele.
    resumir: (chave) => createHash('sha256').update(chave).digest('base64url'),
    assinar,
    assinaturaConfere: (texto, assinatura) => iguais(Buffer.from(assinar(texto)), Buffer.from(assinatura)),
  }
}
```

| Peça | O que garante |
| --- | --- |
| `createHmac` com o segredo | Só quem tem o segredo faz a assinatura |
| `timingSafeEqual` | A demora não conta quantas letras estavam certas |
| `scrypt` com sal | Senhas iguais viram textos diferentes, e testar uma custa caro |

## Enviar em pedaços

O navegador não baixa o vídeo inteiro para mostrar o minuto dois. Ele pede “do byte 5 milhões em diante”, no cabeçalho `Range`, e o servidor responde **206**, conteúdo parcial.

```ts server/infra/arquivo.ts
import { createReadStream } from 'node:fs'
import { stat } from 'node:fs/promises'
import type { ServerResponse } from 'node:http'
import { pipeline } from 'node:stream/promises'

/** `bytes=100-` pede do byte 100 em diante; `bytes=-500`, os últimos 500. Devolve nulo se o pedido não faz sentido. */
export function faixa(pedido: string | undefined, tamanho: number): { inicio: number; fim: number } | null {
  const [, de, ate] = /^bytes=(\d*)-(\d*)$/.exec(pedido ?? 'bytes=0-') ?? []
  if (de === undefined || (de === '' && ate === '')) return null
  const inicio = de === '' ? Math.max(0, tamanho - Number(ate)) : Number(de)
  const fim = de === '' || ate === '' ? tamanho - 1 : Math.min(Number(ate), tamanho - 1)
  return inicio <= fim ? { inicio, fim } : null
}

/** Envia um pedaço por vez. O tocador pede o trecho em que está, e não o arquivo inteiro. */
export async function enviarArquivo(res: ServerResponse, caminho: string, tipo: string, pedido?: string) {
  const { size } = await stat(caminho)
  const parte = faixa(pedido, size)
  if (!parte) return void res.writeHead(416, { 'content-range': `bytes */${size}` }).end()
  res.writeHead(pedido ? 206 : 200, {
    'content-type': tipo,
    'content-length': parte.fim - parte.inicio + 1,
    'accept-ranges': 'bytes',
    'cache-control': 'private, no-store',
    ...(pedido && { 'content-range': `bytes ${parte.inicio}-${parte.fim}/${size}` }),
  })
  // O pipeline fecha o arquivo mesmo quando a pessoa sai no meio, o que é a regra, e não a exceção.
  await pipeline(createReadStream(caminho, { start: parte.inicio, end: parte.fim }), res).catch((erro: NodeJS.ErrnoException) => {
    if (erro.code !== 'ERR_STREAM_PREMATURE_CLOSE') throw erro
  })
}
```

O `pipeline` merece atenção. O jeito antigo, `arquivo.pipe(res)`, funciona até a pessoa fechar a aba. Aí a resposta morre, e **o arquivo fica aberto para sempre**. Fizemos trinta alunos desistirem no meio:

| Como envia | Arquivos esquecidos depois de 30 desistências |
| --- | --- |
| `.pipe(res)` | 28 |
| `pipeline(...)` | menos de 5, o que o teste exige |

Com alguns milhares, o sistema operacional se recusa a abrir mais qualquer coisa, e a escola cai sem ninguém entender por quê.

## A rota do vídeo

```ts server/routes/video/[id].get.ts
import { join } from 'node:path'
import { enviarArquivo } from '../../infra/arquivo.ts'

export default atender(async (event) => {
  const arquivo = usarEscola().video(getRouterParam(event, 'id')!, getQuery(event))
  const caminho = join(useRuntimeConfig().pasta, 'videos', arquivo)
  await enviarArquivo(event.node.res, caminho, arquivo.endsWith('.wav') ? 'audio/wav' : 'video/mp4', getHeader(event, 'range'))
})
```

Ela não olha o login. Só a assinatura. Isso permite entregar o vídeo de outro lugar, como uma rede de distribuição que saiba conferir links assinados, sem perguntar nada à escola.

## O tocador

```vue app/components/Tocador.vue
<script setup lang="ts">
import type { Trecho } from '../../shared/dominio/progresso'

const { aula } = defineProps<{ aula: { id: string; duracao: number; trechos: Trecho[]; video: { url: string; ate: number } } }>()
const tela = useTemplateRef('tela')
const video = shallowRef(aula.video)
const falhou = ref(false)
let tocando = false
const { passouPor, enviar, parte, pronta } = useProgresso(aula.id, aula.duracao, aula.trechos)

function pausou() {
  if (!tela.value!.error) tocando = false // na falha o navegador também pausa, mas a pessoa queria continuar
  void enviar()
}

/** O link vence no meio da aula. Buscamos outro e continuamos do mesmo segundo. */
async function renovar() {
  if (Date.now() < video.value.ate) return void (falhou.value = true) // o link ainda valia: o problema é outro
  const { currentTime } = tela.value!
  try {
    video.value = (await $fetch(`/api/aluno/aulas/${aula.id}`)).video
  } catch {
    return void (falhou.value = true)
  }
  await nextTick()
  tela.value!.currentTime = currentTime
  if (tocando) await tela.value!.play()
}
</script>

<template>
  <video
    ref="tela"
    :src="video.url"
    controls
    preload="metadata"
    @timeupdate="passouPor(tela!.currentTime)"
    @play="tocando = true"
    @pause="pausou"
    @error="renovar"
  />
  <p v-if="falhou" role="alert">O vídeo não abriu. <button type="button" @click="reloadNuxtApp()">Tentar de novo</button></p>
  <p>
    <progress :value="parte" aria-label="Quanto você viu desta aula" />
    {{ pronta ? 'Aula concluída' : `${Math.round(parte * 100)}% visto` }}
  </p>
</template>
```

O caso difícil é este: a aula tem uma hora, e o link vale dois minutos.

**O link venceu no meio**

```fluxo
A Ana pula para o minuto quarenta
O navegador pede aquele trecho com o link antigo
O servidor recusa com 403, e o vídeo dá erro
O tocador vê que o link venceu e pede outro
O vídeo volta no minuto quarenta, tocando
```

Na primeira versão, ele voltava **parado**: o navegador pausa sozinho quando falha, e nós líamos “estava pausado”. Por isso `pausou` ignora a pausa que veio de um erro.

Se o link ainda valia e mesmo assim falhou, o problema é outro. Insistir viraria uma repetição sem fim, então mostramos um botão.

## O teste que provoca

Cada arquivo de teste sobe a escola de produção com um banco só dele:

```ts testes/apoio.ts
import { execFileSync, spawn } from 'node:child_process'
import { once } from 'node:events'
import { rmSync } from 'node:fs'

/** Sobe o servidor de produção com uma escola nova e uma pasta só dele. */
export async function subir(porta: number, ambiente: Record<string, string> = {}) {
  const env = { ...process.env, NUXT_PASTA: `dados-teste-${porta}`, NUXT_SEGREDO: 's'.repeat(32), HOST: '127.0.0.1', PORT: String(porta), ...ambiente }
  execFileSync(process.execPath, ['semear.ts'], { env })
  const servidor = spawn(process.execPath, ['.output/server/index.mjs'], { env, stdio: ['ignore', 'pipe', 'inherit'] })
  await once(servidor.stdout, 'data')
  const site = `http://localhost:${porta}`

  async function entrar(nome: string) {
    const res = await fetch(`${site}/api/entrar`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ email: `${nome}@escola.test`, senha: 'musica123' }),
    })
    return { cookie: res.headers.get('set-cookie')!.split(';')[0]! }
  }
  function descer() {
    servidor.kill()
    rmSync(env.NUXT_PASTA, { recursive: true, force: true })
  }
  return { site, entrar, pid: servidor.pid!, descer }
}
```

Aqui o link vale três segundos. Esperamos quatro e pulamos para um trecho que ainda não foi baixado:

```ts testes/navegador.test.ts
test('o link vence com a aula aberta, e o vídeo continua do mesmo ponto', async () => {
  const pagina = await navegador.newPage()
  await entrar(pagina)
  await pagina.goto(`${site}/aluno/aulas/canto-ritmo-1`)
  await pagina.waitForTimeout(4_000)
  const recusas: number[] = []
  pagina.on('response', (r) => r.url().includes('/video/') && recusas.push(r.status()))
  await pagina.locator('video').evaluate((v: HTMLVideoElement) => (v.currentTime = 120))
  await tocar(pagina).catch(() => {})
  await pagina.waitForFunction(() => document.querySelector('video')!.currentTime > 121, null, { timeout: 10_000 })
  assert.ok(recusas.includes(403) && recusas.includes(206), String(recusas))
  assert.ok((await segundo(pagina)) < 130)
```

> [!nao] Esconder o endereço
>
> Trocar o nome do arquivo por letras sorteadas não protege nada. O endereço aparece nas ferramentas do navegador, e quem copiar uma vez tem para sempre. O que protege é ele **deixar de valer**.

> [!atencao] O que ela não impede
>
> Dentro dos dois minutos, o link funciona para qualquer um. E ninguém impede uma pessoa de gravar a própria tela. O objetivo é que copiar dê mais trabalho do que pagar. Proteção mais forte pede DRM, com custo e serviço próprios.
