> [!definicao]
>
> O **custo em execução** é o trabalho que a biblioteca faz na máquina da pessoa ou no seu servidor: descobrir o estilo, dar um nome a ele e colocá-lo na página. O CSS de um arquivo comum não tem esse custo.

> [!analogia] A etiqueta do cacho
>
> O feirante põe **uma** etiqueta no cacho de uva. Se etiquetasse cada bolinha, a fila daria a volta na praça, e ninguém compraria mais uva por isso. Mil linhas com três etiquetas cada uma são as bolinhas. A lista com uma etiqueta é o cacho.

```animacao
etiqueta-no-cacho-styled
```

## A primeira ideia

A mesma tela como quase todo mundo escreveria: ponteiro no estado, largura por prop, cores pelo `ThemeProvider`.

```tsx medir/ingenua.tsx
import { useEffect, useState } from 'react'
import { styled, ThemeProvider } from 'styled-components'
import { paletas } from '../src/estilo/temas.ts'
import { relogio } from '../src/nucleo/fila.ts'
import type { Tocador } from '../src/nucleo/tocador.ts'

type Cores = { theme: typeof paletas.claro }

const Pagina = styled.main<Cores>`background: ${(p) => p.theme.fundo}; color: ${(p) => p.theme.texto}; font: 1rem/1.5 system-ui, sans-serif;`
const Trilho = styled.div<Cores>`height: 0.375rem; background: ${(p) => p.theme.linha};`
const Andou = styled.div<Cores & { $porcento: number }>`width: ${(p) => p.$porcento}%; height: 100%; background: ${(p) => p.theme.marca};`
const Lista = styled.ol`margin: 0; padding: 0; list-style: none;`
const Linha = styled.button<Cores & { $atual: boolean }>`
  display: grid; grid-template-columns: 1fr auto auto; align-items: center; gap: 0.75rem;
  width: 100%; min-height: 3.5rem; padding: 0.25rem 0.75rem; border: 0; border-radius: 0.75rem; font: inherit; text-align: start;
  background: ${(p) => (p.$atual ? p.theme.placa : 'transparent')};
  color: ${(p) => (p.$atual ? p.theme.marca : 'inherit')};
`
const Artista = styled.small<Cores>`display: block; color: ${(p) => p.theme.suave};`

export let escurecerIngenua: () => void

/** A primeira ideia: tudo é estado do React, e todo valor passa pelo estilo. */
export function TelaIngenua({ tocador }: { tocador: Tocador }) {
  const [tema, setTema] = useState<'claro' | 'escuro'>('claro')
  const [ouvidos, setOuvidos] = useState(0)
  const { fila, atual } = tocador.ler()
  escurecerIngenua = () => setTema('escuro')
  useEffect(() => tocador.seguirPonteiro(setOuvidos), [tocador])
  return (
    <ThemeProvider theme={paletas[tema]}>
      <Pagina>
        <Trilho><Andou $porcento={(ouvidos / fila[atual]!.segundos) * 100} /></Trilho>
        <span>{relogio(ouvidos)}</span>
        <Lista>
          {fila.map((faixa, i) => (
            <li key={faixa.id}>
              <Linha $atual={i === atual} onClick={() => tocador.escolher(i)}>
                <span>{faixa.titulo} <Artista>{faixa.artista}</Artista></span><span /><span>{relogio(faixa.segundos)}</span>
              </Linha>
            </li>
          ))}
        </Lista>
      </Pagina>
    </ThemeProvider>
  )
}
```

Para isolar a biblioteca, três listas com o mesmo visual: a que tínhamos, a que ficou e uma sem Styled Components.

```tsx medir/listas.tsx
import type { ElementType } from 'react'
import { styled } from 'styled-components'
import { relogio, type Faixa } from '../src/nucleo/fila.ts'

const lista = 'margin: 0; padding: 0; list-style: none;'
const item = 'content-visibility: auto; contain-intrinsic-block-size: auto 3.5rem;'
const linha = `display: grid; grid-template-columns: 1fr auto auto; align-items: center; gap: 0.75rem; width: 100%; min-height: 3.5rem;
  padding: 0.25rem 0.75rem; border: 0; border-radius: 0.75rem; background: transparent; color: inherit; font: inherit; text-align: start; cursor: pointer;`
const artista = 'display: block; color: #5f5868;'

const montar = (Lista: ElementType, Item: ElementType, Linha: ElementType, Artista: ElementType) =>
  ({ faixas }: { faixas: readonly Faixa[] }) => (
    <Lista className="mil">
      {faixas.map((faixa) => (
        <Item key={faixa.id}>
          <Linha><span>{faixa.titulo} <Artista>{faixa.artista}</Artista></span><span /><span>{relogio(faixa.segundos)}</span></Linha>
        </Item>
      ))}
    </Lista>
  )

/** Como a nossa fila nasceu: cada pedaço da linha é um componente estilizado. */
export const TresPorLinha = montar(styled.ol`${lista}`, styled.li`${item}`, styled.button`${linha}`, styled.small`${artista}`)

/** Sem biblioteca nenhuma: o piso do que dá para alcançar. */
export const SoCss = montar('ol', 'li', 'button', 'small')
export const folha = `.mil { ${lista} } .mil li { ${item} } .mil button { ${linha} } .mil small { ${artista} }`
```

## Quem mede

```tsx medir/bancada.tsx
import { flushSync } from 'react-dom'
import { createRoot } from 'react-dom/client'
import { faixas } from '../servidor/faixas.ts'
import { criarTocador, type Som } from '../src/nucleo/tocador.ts'
import { Fila } from '../src/telas/Fila.tsx'
import { Tela } from '../src/telas/Tela.tsx'
import { escurecerIngenua, TelaIngenua } from './ingenua.tsx'
import { folha, SoCss, TresPorLinha } from './listas.tsx'

const fila = faixas(1000)
let andar: (segundos: number) => void = () => {}
const som: Som = { tocar: async () => {}, pausar() {}, irPara() {}, quandoAndar: (avisar) => (andar = avisar), quandoAcabar() {} }
const tocador = criarTocador(som, fila)
const raiz = createRoot(document.body.appendChild(document.createElement('div')))

const telas = {
  ingenua: () => <TelaIngenua tocador={tocador} />,
  projeto: () => <Tela tocador={tocador} temaInicial="claro" />,
  'lista, três por linha': () => <TresPorLinha faixas={fila} />,
  'lista, uma peça': () => <Fila faixas={fila} atual={-1} tocando={false} aoEscolher={() => {}} />,
  'lista, só CSS': () => <><style>{folha}</style><SoCss faixas={fila} /></>,
}
const regras = () => [...document.styleSheets].reduce((soma, folha) => soma + folha.cssRules.length, 0)

Object.assign(window, {
  montar: (nome: keyof typeof telas) => flushSync(() => raiz.render(telas[nome]())),
  andar: (segundos: number) => flushSync(() => andar(segundos)),
  escurecer: (nome: string) => (nome === 'ingenua' ? flushSync(() => escurecerIngenua()) : void (document.documentElement.dataset.tema = 'escuro')),
  regras,
})
```

```tsx medir/servidor.tsx
import type { ReactNode } from 'react'
import { renderToString } from 'react-dom/server'
import { ServerStyleSheet } from 'styled-components'
import { gzipSync } from 'node:zlib'
import { faixas } from '../servidor/faixas.ts'
import { Fila } from '../src/telas/Fila.tsx'
import { folha, SoCss, TresPorLinha } from './listas.tsx'

const fila = faixas(1000)
const comStyled = (lista: ReactNode) => {
  const estilos = new ServerStyleSheet()
  const html = renderToString(estilos.collectStyles(lista))
  const tudo = estilos.getStyleTags() + html
  estilos.seal()
  return tudo
}

function medir(acao: () => string) {
  for (let i = 0; i < 30; i++) acao()
  const tempos = Array.from({ length: 30 }, () => {
    const inicio = performance.now()
    acao()
    return performance.now() - inicio
  }).sort((a, b) => a - b)
  return { 'ms por página': Number(tempos[15]!.toFixed(1)), bytes: Buffer.byteLength(acao()), gzip: gzipSync(acao()).length }
}
console.table({
  'três por linha': medir(() => comStyled(<TresPorLinha faixas={fila} />)),
  'uma peça': medir(() => comStyled(<Fila faixas={fila} atual={-1} tocando={false} aoEscolher={() => {}} />)),
  'só CSS': medir(() => `<style>${folha}</style>` + renderToString(<SoCss faixas={fila} />)),
})
```

```ts medir/medir.ts
import { build } from 'esbuild'
import { chromium, type CDPSession, type Page } from 'playwright'

const comum = { bundle: true, format: 'esm', jsx: 'automatic', minify: true, define: { 'process.env.NODE_ENV': '"production"' } } as const
await build({ ...comum, entryPoints: ['medir/servidor.tsx'], outfile: 'dist/medir-servidor.js', platform: 'node', packages: 'external' })
const { outputFiles } = await build({ ...comum, entryPoints: ['medir/bancada.tsx'], write: false })
const bancada = outputFiles[0]!.text

console.log('No servidor, mil linhas')
await import('../dist/medir-servidor.js' as string)

const navegador = await chromium.launch({ executablePath: process.env.CHROMIUM })
const chamar = (aba: Page, nome: string, ...dados: unknown[]) => aba.evaluate(([n, d]) => (window as any)[n](...d), [nome, dados] as [string, unknown[]])

/** Milissegundos de programa e de estilo, leiaute e pintura gastos por uma ação. */
async function custo(aba: Page, cdp: CDPSession, acao: () => Promise<unknown>) {
  const ler = async () => (await cdp.send('Performance.getMetrics')).metrics.find((m) => m.name === 'TaskDuration')!.value
  const antes = await ler()
  await acao()
  await aba.waitForTimeout(400)
  return Math.round((await ler() - antes) * 1000)
}

async function rodada(tela: string) {
  const aba = await navegador.newPage({ viewport: { width: 1000, height: 800 }, colorScheme: 'light' })
  await aba.setContent('<!doctype html><html lang="pt-BR" data-tema="claro"><body></body></html>')
  await aba.addScriptTag({ content: bancada, type: 'module' })
  const cdp = await aba.context().newCDPSession(aba)
  await cdp.send('Performance.enable')
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 })
  const linha: Record<string, number> = { montar: await custo(aba, cdp, () => chamar(aba, 'montar', tela)) }
  if (!tela.startsWith('lista')) {
    const antes = await chamar(aba, 'regras')
    linha['100 avisos do ponteiro'] = await custo(aba, cdp, async () => {
      for (let i = 1; i <= 100; i++) await chamar(aba, 'andar', i * 0.077)
    })
    linha['regras criadas'] = (await chamar(aba, 'regras')) - antes
    linha['trocar o tema'] = await custo(aba, cdp, () => chamar(aba, 'escurecer', tela))
  }
  await aba.close()
  return linha
}

console.log('No navegador, mil músicas, processador 4 vezes mais lento: ms de trabalho')
const tabela: Record<string, Record<string, number>> = {}
for (const tela of ['ingenua', 'projeto', 'lista, três por linha', 'lista, uma peça', 'lista, só CSS']) {
  const rodadas: Record<string, number>[] = []
  for (let i = 0; i < 5; i++) rodadas.push(await rodada(tela))
  tabela[tela] = Object.fromEntries(Object.keys(rodadas[0]!).map((nome) => [nome, rodadas.map((r) => r[nome]!).sort((a, b) => a - b)[2]!]))
}
console.table(tabela)
await navegador.close()
```

```bash
npm run medir
```

## No navegador

Mil músicas, Chromium 161 num computador de 16 processadores lógicos, freado para um quarto da velocidade. É a do meio de cinco repetições:

```text
┌───────────────────────┬────────┬────────────────────────┬────────────────┬───────────────┐
│ (index)               │ montar │ 100 avisos do ponteiro │ regras criadas │ trocar o tema │
├───────────────────────┼────────┼────────────────────────┼────────────────┼───────────────┤
│ ingenua               │ 331    │ 3397                   │ 100            │ 79            │
│ projeto               │ 164    │ 138                    │ 0              │ 52            │
│ lista, três por linha │ 136    │                        │                │               │
│ lista, uma peça       │ 122    │                        │                │               │
│ lista, só CSS         │ 110    │                        │                │               │
└───────────────────────┴────────┴────────────────────────┴────────────────┴───────────────┘
```

**O ponteiro: de 34 para 1,4 ms por aviso.** Aqui há duas economias juntas. A tela não se redesenha, e nenhuma classe nasce. A coluna `regras criadas` mostra a segunda: cem avisos, cem regras a mais na página, para sempre.

**O tema: 79 para 52 ms.** Esperávamos mais. Recalcular o estilo das peças é uma parte do trabalho. A outra é o navegador repintar, e essa ninguém evita. O ganho maior das variáveis é outro: não há recálculo **no servidor**, nem classe diferente por tema.

**As listas: quase iguais.** De 110 para 122 ms, a biblioteca bem usada custou pouco. Noutras rodadas, com a máquina mais ocupada, a ordem chegou a se inverter.

## No servidor

```text
┌────────────────┬───────────────┬────────┬──────┐
│ (index)        │ ms por página │ bytes  │ gzip │
├────────────────┼───────────────┼────────┼──────┤
│ três por linha │ 6.7           │ 202592 │ 5404 │
│ uma peça       │ 2.6           │ 141727 │ 4833 │
│ só CSS         │ 1.7           │ 127323 │ 4348 │
└────────────────┴───────────────┴────────┴──────┘
```

Aqui a diferença é clara. O navegador lembra o estilo de peças iguais. O servidor **recomeça do zero a cada página**, e as melhorias de velocidade da versão 6.4 valem só para o navegador, como diz a própria lista de mudanças.

Quatro milésimos parecem nada. Um processo de Node.js monta **uma página por vez**: a 6,7 ms, cabem no máximo 149 por segundo. A 2,6 ms, cabem 384. É uma conta, e não uma medição, mas mostra onde o preço aparece.

## O que não dá para economizar

O programa inteiro do navegador tem 85 KB comprimidos. O React é a maior parte. O Styled Components, medido sozinho, tem cerca de **12 KB**. Nenhuma técnica deste projeto tira isso, porque a biblioteca precisa estar lá para funcionar.

| Sintoma | Procure por |
| --- | --- |
| Engasga durante uma animação ou arraste | Número que muda sem parar dentro do estilo |
| Lento para abrir uma lista grande | Várias peças estilizadas por linha |
| Servidor no limite | O mesmo, multiplicado por cada visita |
| Lento sem nada disso | O problema está em outro lugar. Abra o Profiler |

> [!nao] Trocar de biblioteca para consertar o ponteiro
>
> A versão ingênua com CSS Modules continuaria redesenhando mil linhas por aviso. O defeito era **por onde o valor passava**. Conserte isso primeiro e meça de novo.

> [!atencao] Mil músicas é exagero?
>
> Para uma tela comum, é. O exagero amplia o custo para ele aparecer. Com vinte músicas, o que ainda se nota é o ponteiro, porque ele não depende do tamanho da lista para criar classes.
