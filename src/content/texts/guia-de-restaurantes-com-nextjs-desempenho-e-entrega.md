> [!definicao]
>
> Medir um site tem dois lados. No **servidor**, quantas páginas saem e em quanto tempo começam. No **celular**, quando a pessoa enxerga alguma coisa. Um pode melhorar sem o outro.

> [!analogia] Dois entregadores, a mesma rua
>
> Para comparar entregadores, mande os dois à **mesma casa**, no mesmo horário, com o mesmo pacote. Se um sai de manhã e o outro no trânsito das seis, você mediu a rua. E pergunte também a quem recebeu: a que horas a campainha tocou?

```animacao
dois-entregadores-next
```

## A versão ingênua

```tsx app/ingenua/[slug]/page.tsx
import { connection } from 'next/server'
import type { Opiniao } from '../../../src/infra/banco.ts'
import { banco, guia } from '../../../src/montar.ts'
import { quemEstaAqui } from '../../../src/sessao.ts'

export const instant = false // esta página prende a resposta de propósito

/** A ficha como quase todo mundo escreve primeiro: busca tudo, espera tudo e só então responde. */
export default async function Ingenua({ params }: PageProps<'/ingenua/[slug]'>) {
  await connection()
  const { slug } = await params
  const ficha = guia.ficha(slug)!
  const opinioes = banco
    .prepare('SELECT a.*, p.nome AS autor FROM avaliacoes a JOIN pessoas p ON p.id = a.pessoa WHERE a.restaurante = ? ORDER BY a.quando DESC')
    .all(slug) as unknown as Opiniao[]
  const nota = opinioes.reduce((soma, o) => soma + o.nota, 0) / opinioes.length
  const { livres } = await (await fetch(`${process.env.RESERVAS_URL}/${slug}`)).json()
  const pessoa = await quemEstaAqui()
  return (
    <main>
      <h1>{ficha.nome}</h1>
      <img src={ficha.foto} alt="" style={{ width: '100%' }} />
      <p>{ficha.descricao}</p>
      <p><strong>{nota.toFixed(1)}</strong> de 5, em {opinioes.length} avaliações</p>
      <p className="caixa">{livres} mesas livres agora</p>
      <p className="caixa">{pessoa ? 'Avalie' : 'Entre para avaliar.'}</p>
      <h2>Quem foi, contou</h2>
      {opinioes.slice(0, 10).map((o) => (
        <blockquote key={o.quando}>{o.texto} <cite>{o.autor}, nota {o.nota}</cite></blockquote>
      ))}
    </main>
  )
}
```

O banco e o visual são os mesmos. Muda a forma: recalcula a nota, espera o parceiro e só então responde. Apague esta pasta depois de medir.

## Quem mede

Este arquivo liga o site construído e o parceiro de mentira. Os testes também o usam:

```ts ferramentas/ligar.ts
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import type { AddressInfo } from 'node:net'
import { criarReservas } from './reservas.ts'

/** Liga o site já construído e um sistema de reservas de mentira, cada um numa porta livre. */
export async function ligar(banco = 'dados/guia.db', demora = 200) {
  const reservas = criarReservas(demora)
  reservas.servidor.listen(0, '127.0.0.1')
  await once(reservas.servidor, 'listening')
  const porta = 4200 + Math.floor(Math.random() * 700)
  const RESERVAS_URL = `http://127.0.0.1:${(reservas.servidor.address() as AddressInfo).port}/mesas`
  const site = spawn(process.execPath, ['node_modules/next/dist/bin/next', 'start', '-p', String(porta), '-H', '127.0.0.1'], {
    env: { ...process.env, BANCO: banco, RESERVAS_URL },
    stdio: ['ignore', 'pipe', 'inherit'],
  })
  await new Promise<void>((pronto) => site.stdout.on('data', (linha) => String(linha).includes('Ready') && pronto()))
  return {
    url: `http://localhost:${porta}`,
    porta,
    reservas: reservas.estado,
    async desligar() {
      reservas.servidor.closeAllConnections()
      reservas.servidor.close()
      site.kill()
      await once(site, 'exit')
    },
  }
}
```

```ts ferramentas/medir.ts
import { Agent, get } from 'node:http'
import { chromium } from 'playwright'
import { ligar } from './ligar.ts'

const PESSOAS = 50
const site = await ligar()
const agent = new Agent({ keepAlive: true, maxSockets: PESSOAS })
const meio = (n: number[], fracao: number) => +n.sort((a, b) => a - b)[Math.floor(n.length * fracao)].toFixed(1)

function pedir(caminho: string) {
  const inicio = performance.now()
  return new Promise<{ primeiro: number; tudo: number }>((resolve, reject) => {
    get({ host: '127.0.0.1', port: site.porta, path: caminho, agent }, (res) => {
      let primeiro = 0
      res.on('data', () => (primeiro ||= performance.now() - inicio))
      res.on('end', () => resolve({ primeiro, tudo: performance.now() - inicio }))
    }).on('error', reject)
  })
}

/** Cinquenta pessoas ao mesmo tempo, cada uma pede de novo assim que recebe. */
async function carga(rota: string, total: number) {
  const tempos: Awaited<ReturnType<typeof pedir>>[] = []
  const antes = site.reservas.consultas
  let n = 0
  const inicio = performance.now()
  const pessoa = async () => {
    while (n < total) tempos.push(await pedir(`/${rota}/r${1 + (n++ % 40)}`))
  }
  await Promise.all(Array.from({ length: PESSOAS }, pessoa))
  return {
    'páginas/s': Math.round(total / ((performance.now() - inicio) / 1000)),
    '1º byte p50 (ms)': meio(tempos.map((t) => t.primeiro), 0.5),
    '1º byte p99 (ms)': meio(tempos.map((t) => t.primeiro), 0.99),
    'inteira p50 (ms)': meio(tempos.map((t) => t.tudo), 0.5),
    'idas ao parceiro': site.reservas.consultas - antes,
  }
}

type Medida = { lcp: number; cls: number }

/** Um celular comum: tela pequena, processador 4 vezes mais lento e rede de 1,6 Mb/s. */
async function celular(caminho: string) {
  const pagina = await navegador.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 })
  const cdp = await pagina.context().newCDPSession(pagina)
  await cdp.send('Network.enable')
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 })
  await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: 200_000, uploadThroughput: 90_000 })
  let bytes = 0
  cdp.on('Network.loadingFinished', (e) => (bytes += e.encodedDataLength))
  await pagina.addInitScript(() => {
    const medida: Medida = Object.assign(window, { medida: { lcp: 0, cls: 0 } }).medida
    new PerformanceObserver((l) => (medida.lcp = l.getEntries().at(-1)!.startTime)).observe({ type: 'largest-contentful-paint', buffered: true })
    new PerformanceObserver((l) => l.getEntries().forEach((e) => (medida.cls += (e as unknown as { value: number }).value)))
      .observe({ type: 'layout-shift', buffered: true })
  })
  await pagina.goto(site.url + caminho, { waitUntil: 'load' })
  await pagina.waitForTimeout(1_500)
  const { lcp, cls } = await pagina.evaluate(() => (window as unknown as { medida: Medida }).medida)
  await pagina.close()
  return { 'LCP (ms)': Math.round(lcp), 'CLS (salto)': +cls.toFixed(3), 'baixado (KB)': Math.round(bytes / 1024) }
}

for (const rota of ['ingenua', 'r']) for (let i = 1; i <= 40; i++) await pedir(`/${rota}/r${i}`) // aquecimento
console.table({ ingênua: await carga('ingenua', 2_000), rápida: await carga('r', 4_000) })
const navegador = await chromium.launch({ executablePath: process.env.CHROMIUM })
await celular('/r/r1') // a primeira visita prepara a foto no tamanho do celular
console.table({ ingênua: await celular('/ingenua/r1'), rápida: await celular('/r/r1') })
await navegador.close()
agent.destroy()
await site.desligar()
```

```bash
npm run build
npx playwright install chromium
npm run medir
```

Uma das três rodadas, num notebook, com Node.js 26 e Next.js 16.5:

```text
┌─────────┬───────────┬──────────────────┬──────────────────┬──────────────────┬──────────────────┐
│ (index) │ páginas/s │ 1º byte p50 (ms) │ 1º byte p99 (ms) │ inteira p50 (ms) │ idas ao parceiro │
├─────────┼───────────┼──────────────────┼──────────────────┼──────────────────┼──────────────────┤
│ ingênua │ 200       │ 230              │ 384              │ 236.8            │ 2000             │
│ rápida  │ 264       │ 28.6             │ 58.5             │ 183.5            │ 17               │
└─────────┴───────────┴──────────────────┴──────────────────┴──────────────────┴──────────────────┘
┌─────────┬──────────┬─────────────┬──────────────┐
│ (index) │ LCP (ms) │ CLS (salto) │ baixado (KB) │
├─────────┼──────────┼─────────────┼──────────────┤
│ ingênua │ 4060     │ 0.004       │ 724          │
│ rápida  │ 1140     │ 0.004       │ 239          │
└─────────┴──────────┴─────────────┴──────────────┘
```

`p50` é a pessoa do meio da fila. `p99` é quase a mais azarada. `LCP` é quando a maior peça visível aparece, aqui a foto.

| O que mudou | Efeito |
| --- | --- |
| Parte pronta antes do parceiro | Primeiro byte de 230 para 29 ms |
| Resposta do parceiro dividida por 30 s | 17 perguntas para 4.000 páginas; na ingênua, uma por página |
| `next/image` com AVIF | De 724 para 239 KB, e a foto 3 segundos antes |

## O que não melhorou

**Páginas por segundo.** Com cinquenta pessoas sem parar, a versão rápida ocupa um núcleo inteiro montando os dois buracos de cada página. Uma página sem buraco nenhum, a de entrar, passou de 2.500 por segundo na mesma máquina. Se um dia faltar vazão, o caminho é mover “há mesa?” para o navegador ou usar mais processos.

**O salto de layout.** Deu quase zero nas duas. No nosso roteiro, o começo da foto, que traz as medidas dela, chegou antes da primeira pintura. O espaço reservado protege os dias em que isso não acontece.

## O alarme tocando

```ts testes/navegador.test.ts
site.reservas.mudo = true
const pagina = await navegador.newPage({ baseURL: site.url })
await pagina.goto('/r/r3', { waitUntil: 'commit' })
await pagina.getByRole('heading', { name: 'Fogão 3' }).waitFor({ timeout: 1_000 })
await pagina.getByText('Ligue para confirmar').waitFor({ timeout: 4_000 })
site.reservas.mudo = false
await pagina.reload()
await pagina.getByText('4 mesas livres agora').waitFor() // a falha não ficou guardada
```

São dez testes com `npm test`: seis de regra, em milissegundos, e quatro com navegador. Ao longo dos artigos você viu o miolo de cinco deles, e os outros seguem o mesmo molde. O registro mostra um `TimeoutError` durante o primeiro deles. É o esperado.

## A ordem de publicar

```bash
npm ci
npm run build   # lê o banco para preparar as cem fichas
npm test
npm start
```

- [ ] `SEGREDO` sorteado, com 32 letras ou mais, fora do repositório
- [ ] Banco num disco que sobrevive à publicação, com cópia de segurança
- [ ] HTTPS e um limite de pedidos por endereço num servidor na frente
- [ ] Pasta `app/ingenua` apagada
- [ ] Alerta para erros do parceiro e para o LCP de visitas reais

## Para ir além

1. Deixe o dono **responder** a uma avaliação, com aviso por e-mail pela função [`after`](/conceitos/after-no-nextjs).
2. Aceite envio de fotos, conferindo tipo e tamanho no servidor.
3. Rode dois processos e faça uma etiqueta derrubada em um valer no outro.

> [!atencao] O que ficou de fora
>
> Cadastro, troca de senha e moderação de avaliações. O limite por minuto também mora na memória de um processo: com dois servidores, ele dobra sem avisar.
