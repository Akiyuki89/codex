> [!definicao]
>
> O Tailwind escreve **uma regra por classe diferente**. Usar `flex` em cem lugares custa uma regra. O arquivo cresce com a variedade, e não com a quantidade de telas.

> [!analogia] O mercado inteiro, por garantia
>
> Você vai fazer um bolo. Pode levar a **lista**, ou comprar uma unidade de cada produto do mercado, para não faltar nada. A segunda ideia garante o bolo e exige um caminhão. Pedir ao Tailwind todas as cores “por segurança” é chamar o caminhão.

```animacao
mercado-inteiro-tailwind
```

## Quem mede

```ts medir/medir.ts
import { execFileSync } from 'node:child_process'
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { gzipSync } from 'node:zlib'
import { build } from 'esbuild'
import { chromium } from 'playwright'

mkdirSync('dist/medir', { recursive: true })
const tema = readFileSync('src/estilo.css', 'utf8').replace(/@import.*\n@source.*\n/, '')

/** Gera o CSS só com o que as fontes pedem e diz quantos bytes saíram. */
function gerar(fontes: string[], aparencia = tema) {
  const entrada = [`@import 'tailwindcss' source(none);`, ...fontes.map((f) => `@source '../../${f}';`), aparencia].join('\n')
  writeFileSync('dist/medir/entrada.css', entrada)
  execFileSync('node_modules/.bin/tailwindcss', ['-i', 'dist/medir/entrada.css', '-o', 'dist/medir/saida.css', '--minify'], { stdio: 'ignore' })
  const css = readFileSync('dist/medir/saida.css')
  return { bytes: css.length, gzip: gzipSync(css).length }
}

const fontes = ['pecas/Botao', 'pecas/Cartao', 'graficos/LinhaDeSaldo', 'graficos/Orcamento', 'graficos/BarrasPorMes', 'telas/Lancamentos', 'telas/Painel'].map((nome) => `src/${nome}.tsx`)

console.log('O CSS cresce a cada arquivo?')
let antes = gerar([]).bytes
console.table([{ arquivo: '(base do Tailwind e tema)', bytes: antes, 'a mais': antes }, ...fontes.map((nome, i) => {
  const { bytes } = gerar(fontes.slice(0, i + 1))
  const linha = { arquivo: nome.slice(4), bytes, 'a mais': bytes - antes }
  antes = bytes
  return linha
})])

const cores = '{red,orange,amber,yellow,green,teal,cyan,blue,indigo,purple,pink,slate}'
const garantia = `${tema.replace('--color-*: initial;', '')}
@source inline("{,hover:,md:}{bg,text,border}-${cores}-{50,{100..900..100},950}");`
console.log('E se garantirmos todas as cores "por segurança"?')
console.table({ 'só o que é usado': gerar(fontes), 'com a lista de garantia': gerar(fontes, garantia) })

const { outputFiles } = await build({ entryPoints: ['medir/bancada.tsx'], write: false, bundle: true, minify: true, jsx: 'automatic', define: { 'process.env.NODE_ENV': '"production"' } })
const navegador = await chromium.launch({ executablePath: process.env.CHROMIUM })
async function rodada(janela: boolean) {
  const aba = await navegador.newPage({ viewport: { width: 1000, height: 800 } })
  await aba.setContent(`<!doctype html><style>${readFileSync('dist/estilo.css', 'utf8')}</style><body></body>`)
  await aba.addScriptTag({ content: outputFiles[0]!.text })
  const cdp = await aba.context().newCDPSession(aba)
  await cdp.send('Performance.enable')
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 })
  const ler = async () => (await cdp.send('Performance.getMetrics')).metrics.find((m) => m.name === 'TaskDuration')!.value
  async function custo(acao: () => Promise<unknown>) {
    const antes = await ler()
    await acao()
    await aba.waitForTimeout(500)
    return Math.round((await ler() - antes) * 1000)
  }
  const abrir = await custo(() => aba.evaluate((j) => (window as any).montar(j), janela))
  const elementos = await aba.evaluate(() => document.querySelectorAll('body *').length)
  const buscar = await custo(() => aba.locator('input').pressSequentially('padaria'))
  await aba.close()
  return { elementos, abrir, 'digitar "padaria"': buscar }
}
console.log('Dez mil lançamentos, processador 4 vezes mais lento: ms de trabalho')
const meio = async (janela: boolean) => {
  const rodadas = []
  for (let i = 0; i < 5; i++) rodadas.push(await rodada(janela))
  return rodadas.sort((a, b) => a.abrir + a['digitar "padaria"'] - b.abrir - b['digitar "padaria"'])[2]!
}
console.table({ 'todas as linhas': await meio(false), 'só as visíveis': await meio(true) })
await navegador.close()
```

Para comparar, a tabela que quase todo mundo escreve primeiro:

```tsx medir/tabela-inteira.tsx
import { useState } from 'react'
import { reais } from '../src/dominio/dinheiro.ts'
import type { Lancamento } from '../src/dominio/extrato.ts'
import { procurar } from '../src/dominio/resumo.ts'

/** A primeira ideia: todas as linhas na página, e a busca refaz tudo a cada letra. */
export function TabelaInteira({ lancamentos }: { lancamentos: readonly Lancamento[] }) {
  const [busca, buscar] = useState('')
  const achados = procurar(lancamentos, { busca, coluna: 'dia', crescente: false })
  return (
    <>
      <input type="search" value={busca} onChange={(e) => buscar(e.target.value)} />
      <div className="h-120 overflow-y-auto">
        {achados.map((l) => (
          <div key={l.id} className="grid h-12 grid-cols-[6rem_1fr_8rem] items-center gap-3 border-b border-contorno px-3">
            <span>{l.dia.split('-').reverse().join('/')}</span>
            <span className="truncate">{l.descricao} <small>{l.categoria}</small></span>
            <span className="text-end tabular-nums">{reais(l.valor)}</span>
          </div>
        ))}
      </div>
    </>
  )
}
```

```tsx medir/bancada.tsx
import { flushSync } from 'react-dom'
import { createRoot } from 'react-dom/client'
import { extratoDeExemplo } from '../src/dados/exemplo.ts'
import { lerExtrato } from '../src/dominio/extrato.ts'
import { Lancamentos } from '../src/telas/Lancamentos.tsx'
import { TabelaInteira } from './tabela-inteira.tsx'

const { lancamentos } = lerExtrato(extratoDeExemplo(10_000))
const raiz = createRoot(document.body.appendChild(document.createElement('div')))
Object.assign(window, {
  montar: (janela: boolean) => flushSync(() => raiz.render(janela ? <Lancamentos lancamentos={lancamentos} /> : <TabelaInteira lancamentos={lancamentos} />)),
})
```

```bash
npm run medir
```

## O CSS cresce a cada arquivo?

```text
┌─────────┬─────────────────────────────┬───────┬────────┐
│ (index) │ arquivo                     │ bytes │ a mais │
├─────────┼─────────────────────────────┼───────┼────────┤
│ 0       │ '(base do Tailwind e tema)' │ 4582  │ 4582   │
│ 1       │ 'pecas/Botao.tsx'           │ 7322  │ 2740   │
│ 2       │ 'pecas/Cartao.tsx'          │ 7703  │ 381    │
│ 3       │ 'graficos/LinhaDeSaldo.tsx' │ 8521  │ 818    │
│ 4       │ 'graficos/Orcamento.tsx'    │ 9895  │ 1374   │
│ 5       │ 'graficos/BarrasPorMes.tsx' │ 11564 │ 1669   │
│ 6       │ 'telas/Lancamentos.tsx'     │ 12625 │ 1061   │
│ 7       │ 'telas/Painel.tsx'          │ 13015 │ 390    │
└─────────┴─────────────────────────────┴───────┴────────┘
```

O botão, um arquivo curto, acrescentou 2.740 bytes. O painel inteiro, quatro vezes maior, acrescentou 390. O botão veio **primeiro** e pagou por `flex`, `gap`, `rounded` e pelos estados. Os outros já os encontraram prontos.

Num CSS comum, a tela nova traz as próprias regras. Aqui a curva deita. É a vantagem que mais aparece em projeto grande.

## O preço da garantia

`bg-${cor}-500` não funciona, porque o nome nunca está inteiro no arquivo. Muita gente resolve assim:

```css
@source inline("{,hover:,md:}{bg,text,border}-{red,blue,green}-{50,{100..900..100},950}");
```

Com doze cores, foi isto que saiu:

```text
┌─────────────────────────┬───────┬───────┐
│ (index)                 │ bytes │ gzip  │
├─────────────────────────┼───────┼───────┤
│ só o que é usado        │ 13015 │ 3703  │
│ com a lista de garantia │ 85434 │ 13199 │
└─────────────────────────┴───────┴───────┘
```

São seis vezes e meia mais bytes, três vezes e meia mais rede, e nada disso aparece na tela. O objeto com nomes inteiros, como `tipos` no botão, resolve sem gastar nada.

A lista tem um uso honesto: quando os nomes vêm **de fora**, como cores escolhidas num painel de administração. Aí liste só as opções que o painel oferece.

## A tabela

Dez mil lançamentos, processador freado para um quarto da velocidade, milissegundos de trabalho do navegador:

```text
┌─────────────────┬───────────┬───────┬───────────────────┐
│ (index)         │ elementos │ abrir │ digitar "padaria" │
├─────────────────┼───────────┼───────┼───────────────────┤
│ todas as linhas │ 49983     │ 1719  │ 1007              │
│ só as visíveis  │ 119       │ 63    │ 153               │
└─────────────────┴───────────┴───────┴───────────────────┘
```

É a do meio de cinco repetições, no Chromium 161, num computador de 16 processadores lógicos. Nas outras execuções, os números variaram uns 20%.

**Abrir** ganhou 27 vezes, porque o trabalho é quase todo criar e posicionar elementos.

**Digitar** ganhou menos, perto de sete vezes. A busca em si continua percorrendo dez mil lançamentos a cada letra, e isso a janela não economiza. É a parte que sobrou para melhorar.

## Onde está o peso de verdade

| Arquivo | Comprimido |
| --- | --- |
| `estilo.css` | 3,7 KB |
| `painel.js` | 74,6 KB |

Se este painel demorar a abrir no celular, o CSS não é o culpado. Quase todo o JavaScript é o próprio React. Discutir vinte bytes de classe enquanto o outro arquivo tem setenta mil é varrer a calçada com a casa pegando fogo.

> [!nao] Contar bytes de HTML por causa das classes
>
> “O HTML fica enorme” é a crítica mais comum. As listas se repetem linha após linha, e a compressão adora repetição. Meça o arquivo **comprimido** antes de decidir que é um problema.

> [!atencao] Refaça a conta no seu projeto
>
> Os números são deste painel. A função `gerar` funciona com qualquer lista de arquivos: aponte-a para as suas telas e veja qual acrescenta mais. Costuma ser a que ignorou os tokens e inventou valores entre colchetes.
