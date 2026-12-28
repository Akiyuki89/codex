> [!definicao]
>
> Medir um site tem duas perguntas. **Quantas visitas ele aguenta juntas?** E **quanto espera uma pessoa sozinha?** As respostas podem ser bem diferentes, e aqui são.

> [!analogia] A bilheteria do show
>
> Num guichê, o ingresso é impresso na hora, um por um. No outro, uma pilha já impressa: é só entregar. Com **uma pessoa** na fila, tanto faz. Com duas mil, um guichê vira a esquina e o outro não tem fila.

```animacao
bilheteria-do-show-nuxtjs
```

## A versão ingênua

O Nuxt permite *camadas*: um projeto que herda de outro e troca alguns arquivos.

```ts medir/ingenua/nuxt.config.ts
// Uma camada por cima do projeto: herda tudo e troca só o que a primeira versão costuma fazer diferente.
export default defineNuxtConfig({
  extends: ['../..'],
  compatibilityDate: '2026-12-01',
  routeRules: { '/': { prerender: false }, '/cursos/**': { prerender: false } },
  nitro: { compressPublicAssets: false, prerender: { crawlLinks: false } },
})
```

```ts medir/ingenua/server/api/completos.get.ts
export default atender(() => {
  const escola = usarEscola()
  return escola.catalogo().map((c) => escola.curso(c.slug))
})
```

```vue medir/ingenua/app/components/Tocador.vue
<script setup lang="ts">
const { aula } = defineProps<{ aula: { id: string; duracao: number; video: { url: string } } }>()
const tela = useTemplateRef('tela')
// Avisa a posição toda vez que ela muda, quatro vezes por segundo.
const avisar = () => $fetch(`/api/aluno/aulas/${aula.id}`, { method: 'POST', body: [[0, tela.value!.currentTime]] }).catch(() => {})
</script>

<template>
  <video ref="tela" :src="aula.video.url" controls @timeupdate="avisar" />
</template>
```

Falta a página inicial. Copie `app/pages/index.vue` para `medir/ingenua/app/pages/` e mude duas coisas: o endereço vira `/api/completos`, e o cartão vira `<CartaoCurso :curso="c" />`.

São quatro descuidos comuns: montar a página a cada visita, fazer uma consulta por curso, mandar descrições que a tela não usa e avisar o progresso sem parar.

## Quem mede

```ts medir/medir.ts
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { Agent, get } from 'node:http'
import { chromium } from 'playwright'

const PORTA = 4401
const SITE = `http://localhost:${PORTA}`
const agente = new Agent({ keepAlive: true, maxSockets: 20 })
/** Cada pedido finge vir de um visitante diferente, senão o limite de pedidos barraria a medição. */
const pedir = (caminho: string) =>
  new Promise<number>((ok, falhou) => {
    const inicio = performance.now()
    const headers = { 'x-forwarded-for': `visita-${Math.random()}` }
    get(SITE + caminho, { agent: agente, headers }, (res) => {
      if (res.statusCode !== 200) falhou(new Error(`${caminho}: ${res.statusCode}`))
      res.resume().on('end', () => ok(performance.now() - inicio))
    }).on('error', falhou)
  })

/** Vinte visitantes em fila contínua, por cinco segundos. */
async function vazao(caminho: string) {
  const tempos: number[] = []
  const fim = performance.now() + 5_000
  const visitante = async () => {
    while (performance.now() < fim) tempos.push(await pedir(caminho))
  }
  await Promise.all(Array.from({ length: 20 }, visitante))
  tempos.sort((a, b) => a - b)
  return { porSegundo: Math.round(tempos.length / 5), p99: +tempos[Math.floor(tempos.length * 0.99)]!.toFixed(1) }
}

async function navegar() {
  const navegador = await chromium.launch({ executablePath: process.env.CHROMIUM, args: ['--autoplay-policy=no-user-gesture-required'] })
  const pagina = await navegador.newPage()
  const cdp = await pagina.context().newCDPSession(pagina)
  await cdp.send('Performance.enable')
  await cdp.send('Network.enable')
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 })
  await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 100, downloadThroughput: 1_250_000, uploadThroughput: 625_000 })
  let bytes = 0
  cdp.on('Network.loadingFinished', (e) => (bytes += e.encodedDataLength))
  await pagina.goto(SITE, { waitUntil: 'networkidle' })
  const lcp = await pagina.evaluate(() => new Promise<number>((ok) => new PerformanceObserver((l) => ok(l.getEntries().at(-1)!.startTime)).observe({ type: 'largest-contentful-paint', buffered: true })))
  const { metrics } = await cdp.send('Performance.getMetrics')
  const trabalho = metrics.find((m) => m.name === 'TaskDuration')!.value * 1000
  const kb = bytes / 1000

  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 })
  await pagina.goto(`${SITE}/entrar`, { waitUntil: 'networkidle' })
  await pagina.getByLabel('E-mail').fill('ana@escola.test')
  await pagina.getByLabel('Senha').fill('musica123')
  await pagina.getByRole('button', { name: 'Entrar' }).click()
  await pagina.waitForURL('**/aluno')
  await pagina.goto(`${SITE}/aluno/aulas/violao-samba-1`)
  let avisos = 0
  pagina.on('request', (r) => r.method() === 'POST' && avisos++)
  await pagina.locator('video').evaluate((v: HTMLVideoElement) => v.play())
  await pagina.waitForTimeout(20_500)
  await navegador.close()
  return { lcp: Math.round(lcp), trabalho: Math.round(trabalho), kb: Math.round(kb), avisos }
}

async function medir(pasta: string) {
  const servidor = spawn(process.execPath, [`${pasta}/.output/server/index.mjs`], {
    env: { ...process.env, PORT: String(PORTA), HOST: '127.0.0.1', NUXT_SEGREDO: 'x'.repeat(32), NUXT_ATRAS_DE_PROXY: 'true' },
    stdio: ['ignore', 'pipe', 'inherit'],
  })
  process.on('exit', () => servidor.kill())
  await once(servidor.stdout, 'data')
  await vazao('/') // aquece
  const [inicio, curso] = [await vazao('/'), await vazao('/cursos/violao-samba')]
  const { lcp, trabalho, kb, avisos } = await navegar()
  servidor.kill()
  await once(servidor, 'exit')
  return {
    'início/s': inicio.porSegundo, 'p99 (ms)': inicio.p99,
    'curso/s': curso.porSegundo, 'p99 curso (ms)': curso.p99,
    'LCP (ms)': lcp, 'trabalho na tela (ms)': trabalho, 'baixado (KB)': kb, 'avisos em 20 s': avisos,
  }
}

console.table({ ingênua: await medir('medir/ingenua'), rápida: await medir('.') })
process.exit()
```

```bash
npx playwright install chromium
npm run medir
```

Uma das três rodadas, num notebook, com Node.js 26 e Nuxt 4.7, com o robô e o servidor na mesma máquina.

| Medida | Ingênua | Rápida |
| --- | --- | --- |
| Página inicial, por segundo | 124 | 11.330 |
| Página inicial, os 1% mais lentos | 198 ms | 6 ms |
| Página de curso, por segundo | 1.035 | 16.477 |
| Baixado na primeira visita | 445 KB | 84 KB |
| Trabalho na tela, processador 4 vezes mais lento | 182 ms | 156 ms |
| Maior elemento visível, visitante sozinho | 192 ms | 168 ms |
| Avisos de progresso em 20 s | 77 | 2 |

Nas outras rodadas, a página inicial rápida passou de 14 mil. Nesse ritmo, o robô também cansa, então leia como “**mais de 11 mil**”.

| De onde veio o ganho | Efeito |
| --- | --- |
| Página pronta no build | De 124 para mais de 11 mil por segundo |
| `compressPublicAssets` | De 275 para 84 KB, sem gastar processador na visita |
| Cartões sem hidratação | Cerca de 30 ms de trabalho a menos |
| Progresso em lotes de dez segundos | Quase quarenta vezes menos pedidos |

**O que quase não mudou:** a espera de quem está sozinho. Os textos aparecem em menos de 0,2 s nas duas versões. Se a sua escola tem dez visitas por hora, o build pronto é economia e tranquilidade, e não velocidade percebida.

## Os testes

```text
✔ o catálogo é igual para todos, e a página da Ana nunca aparece para a Bia
✔ a agenda não foi congelada no build
✔ trocar de cookie ou inventar endereço não escapa do limite de login
✔ quem abandona o vídeo no meio não deixa arquivo aberto no servidor
✔ o link vence com a aula aberta, e o vídeo continua do mesmo ponto
```

São catorze, com `npm test`, depois de um `npm run build`. Sete olham só as regras e rodam em milésimos de segundo. Os outros sobem o servidor de produção com um banco novo.

```ts testes/servidor.test.ts
test('trocar de cookie ou inventar endereço não escapa do limite de login', async () => {
  const tentar = async (i: number) =>
    (
      await fetch(`${site}/api/entrar`, {
        method: 'POST',
        headers: { 'content-type': 'application/json', cookie: `sessao=${i}`, 'x-forwarded-for': `10.0.0.${i}` },
        body: '{"email":"ana@escola.test","senha":"errada"}',
      })
    ).status
  const respostas: number[] = []
  for (let i = 0; i < 8; i++) respostas.push(await tentar(i))
  assert.ok(respostas.includes(401))
  assert.deepEqual(respostas.slice(-3), [429, 429, 429])
```

## A entrega

A pasta `.output` tem tudo, inclusive as dependências. Copiamos só ela e a pasta `dados` para um lugar vazio, e a escola funcionou:

```bash
NUXT_SEGREDO=... node .output/server/index.mjs
```

Não publicamos num servidor de verdade nem montamos uma imagem de contêiner.

- [ ] HTTPS, sem o qual o navegador recusa o cookie fora do `localhost`
- [ ] `NUXT_SEGREDO` sorteado e guardado fora do código
- [ ] `NUXT_ATRAS_DE_PROXY=true` se houver um proxy, e só nesse caso
- [ ] Cópia de segurança do `escola.db`, com o comando `VACUUM INTO`
- [ ] Uma tarefa diária para apagar sessões vencidas
- [ ] Vídeos num armazenamento próprio, com links assinados por ele

## Para ir além

1. Troque o segredo sem derrubar quem está assistindo: aceite o novo e o antigo por dez minutos.
2. Leve os baldes para um Redis e suba dois processos.
3. Mostre as vagas da agenda ao vivo, sem perder a regra de um minuto para o resto da página.

> [!nao] Medir com um visitante só
>
> Abrir a página, achar rápido e publicar é medir a fila vazia. O problema da versão ingênua só aparece quando **vinte pessoas chegam juntas**. Meça os dois casos, e desconfie de quem mostra um só.

> [!atencao] O que ficou de fora
>
> Pagamento, recuperação de senha, legendas e um painel para os professores. O pagamento é o mais delicado: precisa de aviso do banco conferido e de repetição sem cobrar duas vezes.
