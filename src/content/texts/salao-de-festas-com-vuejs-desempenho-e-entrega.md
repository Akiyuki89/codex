> [!definicao]
>
> **Medir** é repetir o mesmo roteiro nas duas versões. O nosso robô abre a festa, arrasta uma mesa por quarenta movimentos, dá vinte passos de zoom e aperta “Arrumar lugares”. Sempre igual.

> [!analogia] Dois táxis, o mesmo caminho
>
> Para saber qual trajeto é melhor, dois táxis saem **do mesmo lugar, na mesma hora**, para o mesmo destino. Se um sai às três da manhã e o outro às seis da tarde, você mediu o trânsito, e não o caminho.

```animacao
dois-taxis-vuejs
```

## Quem mede

A versão ingênua está no [artigo da reatividade](/conceitos/salao-de-festas-com-vuejs-reatividade). Faltam a página dela, a entrada e o robô:

```html ingenua.html
<!doctype html>
<html lang="pt-BR">
  <head><meta charset="utf-8" /><title>Salão de festas, versão ingênua</title></head>
  <body>
    <div id="app"></div>
    <script type="module" src="/medir/ingenua.ts"></script>
  </body>
</html>
```

```ts medir/ingenua.ts
import { createApp } from 'vue'
import '../src/ui/salao.css'
import Ingenua from './Ingenua.vue'

createApp(Ingenua).mount('#app')
```

```ts medir/medir.ts
import { chromium } from 'playwright'
import { preview } from 'vite'

const CONVIDADOS = 2_000
const LENTIDAO = 4 // o processador da página fica 4 vezes mais lento, para lembrar um computador simples
const navegador = await chromium.launch({ executablePath: process.env.CHROMIUM })

async function medir(pasta: string, caminho: string) {
  const site = await preview({ build: { outDir: pasta }, preview: { host: '127.0.0.1', port: 4321 }, logLevel: 'silent' })
  const contexto = await navegador.newContext({ viewport: { width: 1280, height: 800 } })
  const pagina = await contexto.newPage()
  const cdp = await contexto.newCDPSession(pagina)
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: LENTIDAO })
  await cdp.send('Performance.enable')
  const ocupado = async () => {
    const { metrics } = await cdp.send('Performance.getMetrics')
    return metrics.find((m) => m.name === 'TaskDuration')!.value * 1000
  }
  const pedidos = async () => parseInt((await pagina.locator('aside h2').first().textContent())!)

  await pagina.goto(`http://127.0.0.1:4321/${caminho}?convidados=${CONVIDADOS}`)
  await pagina.locator('.cadeira').first().waitFor()
  const abrir = await pagina.evaluate(
    () => new Promise<number>((ok) => requestAnimationFrame(() => requestAnimationFrame(() => ok(performance.now())))),
  )
  await pagina.waitForTimeout(1_500)

  const mesa = (await pagina.locator('[data-mesa="m21"] [r="44"]').boundingBox())!
  await pagina.mouse.move(mesa.x + 20, mesa.y + 20)
  await pagina.mouse.down()
  const antes = await ocupado()
  for (let i = 1; i <= 40; i++) await pagina.mouse.move(mesa.x + 20 + i * 5, mesa.y + 20 + (i % 9) * 6)
  const porMovimento = ((await ocupado()) - antes) / 40
  await pagina.mouse.up()
  await pagina.waitForTimeout(500)
  const antesDoZoom = await ocupado()
  for (let i = 0; i < 20; i++) await pagina.mouse.wheel(0, i % 2 ? -60 : 60)
  await pagina.waitForTimeout(500)
  const porZoom = ((await ocupado()) - antesDoZoom) / 20

  await cdp.send('HeapProfiler.collectGarbage')
  const { nodes } = await cdp.send('Memory.getDOMCounters')
  const quebrados = await pedidos()
  // Durante a conta, o maior intervalo entre dois quadros mostra quanto tempo a tela ficou parada.
  const conta = await pagina.evaluate(async () => {
    const quadro = () => new Promise<number>((ok) => requestAnimationFrame(() => ok(performance.now())))
    const titulo = document.querySelector('aside h2')!
    const [inicio, texto] = [performance.now(), titulo.textContent]
    ;[...document.querySelectorAll('button')].find((b) => b.textContent === 'Arrumar lugares')!.click()
    let [ultimo, parada] = [inicio, 0]
    while (titulo.textContent === texto) {
      const agora = await quadro()
      parada = Math.max(parada, agora - ultimo)
      ultimo = agora
    }
    return { parada, total: performance.now() - inicio }
  })
  const depois = await pedidos()
  const trocas = Number(await pagina.locator('header output').textContent()) || 10_000_000
  await contexto.close()
  await site.close()
  return {
    'abrir (ms)': Math.round(abrir),
    'nós na página': nodes,
    'por movimento (ms)': +porMovimento.toFixed(1),
    'por passo de zoom (ms)': +porZoom.toFixed(1),
    'conta (ms)': Math.round(conta.total),
    'trocas testadas': trocas,
    'maior parada na conta (ms)': Math.round(conta.parada),
    'pedidos não atendidos': `${quebrados} → ${depois}`,
  }
}

console.table({ ingênua: await medir('dist-ingenua', 'ingenua.html'), rápida: await medir('dist', '') })
await navegador.close()
```

A “maior parada” é o maior intervalo entre dois quadros durante a conta. É o tempo em que clicar não faria nada.

```bash
npx playwright install chromium
npm run build
npm run medir
```

Uma das três rodadas, num notebook, com Node.js 26 e Vue 3.5. As outras ficaram próximas.

| Medida | Ingênua | Rápida |
| --- | --- | --- |
| Abrir | 710 ms | 248 ms |
| Nós na página | 9.623 | 4.199 |
| Por movimento do arrasto | 131 ms | 7 ms |
| Por passo de zoom | 134 ms | 16 ms |
| Duração da conta | 3.212 ms | 938 ms |
| Trocas testadas | 15 mil | 10 milhões |
| Maior parada durante a conta | 3.212 ms | 81 ms |
| Pedidos não atendidos | 192 → 171 | 192 → 0 |

## De onde veio cada ganho

| Mudança | Efeito |
| --- | --- |
| Uma mesa por componente, escutando por chave | O Vue gasta cerca de meio milissegundo por movimento |
| Camada própria para a mesa no ar | De cerca de 20 para 8 ms por movimento |
| Só as mesas à vista, e nomes só de perto | Menos da metade dos nós, e abertura mais rápida |
| Efeito da troca em vez da soma inteira | Milhões de trocas no lugar de milhares |
| Web Worker | A tela para menos de um décimo de segundo |

**Leia com cuidado.** A conta ingênua para aos 3 segundos porque nós mandamos; se deixássemos, continuaria. A lentidão do robô vale para a página e não para o worker, o que favorece a versão rápida. E parte do ganho no zoom vem de não desenhar nomes ilegíveis.

**O que melhorou pouco:** os 81 ms de parada que restaram. São o Vue redesenhando todas as mesas à vista quando duas mil pessoas trocam de lugar de uma vez. Nesse caso não há o que recortar: mudou tudo.

## Os testes

```text
✔ outra aba tira a mesa que está no ar, e nada quebra
✔ duas abas: a troca feita numa aparece na outra
✔ cancelar a conta deixa o salão como estava
✔ três abas, notícias fora de ordem e repetidas, o mesmo salão no fim
✔ a conta rápida acerta o mesmo número que a conta inteira
✔ se a conta quebra, o salão fica como estava e o botão volta
```

Estes são seis dos quinze. O primeiro encontra um defeito que ninguém pensa em procurar: você segura uma mesa que **deixou de existir**.

```ts testes/navegador.test.ts
test('outra aba tira a mesa que está no ar, e nada quebra', async () => {
  const contexto = novo()
  const [a, b] = [await abrir(240, contexto), await abrir(240, contexto)]
  const erros: Error[] = []
  a.on('pageerror', (e) => erros.push(e))
  await a.locator('[data-mesa="m1"] text').first().hover({ force: true })
  await a.mouse.down()
  await a.mouse.move(600, 500, { steps: 3 })
  await b.locator('[data-mesa="m1"]').focus()
  await b.keyboard.press('Delete')
  await a.getByText('10 em pé').waitFor()
  await a.mouse.up()
  assert.equal(await a.locator('[data-mesa="m1"]').count(), 0)
  assert.deepEqual(erros, [])
```

## O estilo

```css src/ui/salao.css
:root { color-scheme: light dark; font-family: system-ui, sans-serif; --linha: light-dark(#d6d3e0, #3a3650); --papel: light-dark(#fff, #1f1c2b) }
* { box-sizing: border-box }
body { margin: 0; background: light-dark(#f4f2f9, #14121c) }
#app { height: 100dvh; display: grid; grid-template-rows: auto 1fr }
header { display: flex; flex-wrap: wrap; gap: .5rem; align-items: center; padding: .75rem 1rem }
h1 { font-size: 1.1rem; margin: 0 auto 0 0 }
h2 { font-size: .95rem }
main { display: grid; grid-template-columns: 1fr 18rem; min-height: 0 }
/* touch-action: o gesto é nosso, e o navegador não rola a página no meio do arrasto */
svg { grid-area: 1 / 1; width: 100%; height: 100%; touch-action: none; user-select: none; cursor: grab }
aside { padding: 0 1rem; overflow-y: auto; border-left: 1px solid var(--linha) }
aside form { display: grid; gap: .5rem; padding-top: 1rem }
aside ul { padding: 0; list-style: none; font-size: .85rem }
text { font-size: 13px; text-anchor: middle; fill: currentColor; pointer-events: none }
.nome { font-size: 7.5px; fill: #fff }
.mesa > circle { fill: var(--papel); stroke: var(--linha); stroke-width: 2 }
.cadeira { cursor: pointer }
.no-ar { pointer-events: none; will-change: transform }
.saiu { opacity: .25 }
.no-ar .saiu { opacity: 1 }
.mesa > .na-mao { stroke: light-dark(#6d28d9, #c4b5fd); stroke-width: 5 }
@media (width < 700px) { main { grid-template: 1fr 14rem / 1fr } }
```

## A entrega

O `npm run build` confere os tipos e cria a pasta `dist/`, com cerca de 32 KB de JavaScript comprimido. São arquivos parados: qualquer hospedagem estática serve. Aqui rodamos com o `vite preview`; a publicação num servidor de verdade não foi feita.

- [ ] Cache de um ano para `assets/`, que tem o conteúdo no nome, e nenhum para o `index.html`
- [ ] `worker-src 'self'` na política de segurança, se o site usar uma
- [ ] Ler a lista de convidados de verdade no lugar da `criarFesta`
- [ ] Tratar `localStorage` cheio ou estragado, que hoje impede de guardar ou de abrir
- [ ] Um botão para exportar a festa: limpar os dados do navegador apaga tudo

## Para ir além

1. Trave uma pessoa na cadeira e faça a conta respeitar a trava.
2. Troque o `BroadcastChannel` por um WebSocket sem mexer na pasta `aplicacao`.
3. Mostre o salão melhorando durante a conta, e não só no fim. Quanto isso custa por quadro?

> [!nao] Medir com `npm run dev`
>
> O modo de desenvolvimento confere propriedades e guarda rastros a cada passo. Ele é mais lento por motivos que o visitante nunca verá. Meça sempre o resultado do `build`.

> [!atencao] O que ficou de fora
>
> Mesas retangulares, paredes, impressão da planta e apagar os `null` antigos da cópia. Esses restos crescem devagar, e numa festa não incomodam. Num editor usado por anos, seria preciso uma faxina.
