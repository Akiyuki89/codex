> [!definicao]
>
> Uma folha de estilo tem três custos: o que a pessoa **baixa**, o que você **espera** para compilar e o que o navegador **trabalha** para pintar. Cada um pede uma medição própria.

> [!analogia] O caderno do “idem”
>
> A lista de chamada repete o nome da escola em quarenta linhas. Em vez de copiar, a secretária põe aspas embaixo: **idem, idem, idem**. O papel fica leve. Mas quem lê em voz alta precisa falar o nome quarenta vezes. O gzip é o “idem”: alivia a viagem, e o navegador ainda lê tudo.

```animacao
caderno-do-idem-sass
```

## Quem mede

Primeiro, a busca de cor como quase todo mundo escreveria:

```scss medir/_passo-a-passo.scss
@use 'sass:color';
@use '../src/nucleo';

/// A primeira ideia: escurece 0,1% por vez e pergunta de novo.
@function legivel($cor, $fundo) {
  $passo: if(sass(nucleo.sobre($fundo) == #fff): 0.1%; else: -0.1%);
  @while nucleo.contraste($cor, $fundo) < 4.5 {
    $cor: color.adjust($cor, $lightness: $passo, $space: oklch);
  }
  @return $cor;
}
```

E o programa, que cria marcas inventadas, compila de vários jeitos e abre mil cartões no Chromium:

```js medir/medir.js
import { readFileSync } from 'node:fs'
import { gzipSync } from 'node:zlib'
import { chromium } from 'playwright'
import * as puro from 'sass'
import * as nativo from 'sass-embedded'

const opcoes = { loadPaths: ['src', 'medir'], style: 'compressed' }
const ligado = nativo.initCompiler() // um processo que fica de pé entre as compilações
const compilar = (fonte, sass = ligado) => sass.compileString(fonte, opcoes).css
const meio = (lista) => lista.sort((a, b) => a - b)[Math.floor(lista.length / 2)]
const cronometrar = (acao) => Math.round(meio(Array.from({ length: 9 }, () => {
  const inicio = performance.now()
  acao()
  return performance.now() - inicio
})))

// Marcas inventadas, com tons espalhados pelo círculo de cores.
const cores = (n) => Array.from({ length: n }, (_, i) => `oklch(70% 0.15 ${Math.round((i * 360) / n)})`)
const marcas = (n) => cores(n).map((cor, i) => `'m${i}': ('cor-marca': ${cor}, 'cor-fundo': #fff, 'cor-texto': #14202b, 'cor-perigo': #c62828, 'raio': ${i}px, 'espaco': 1rem, 'letra': 'serif')`)
const folha = (lista) => `@use 'biblioteca' with ($marcas: (${lista.join(', ')})); @include biblioteca.componentes;`

/** As três formas de atender N marcas, com o mesmo desenho. */
function formas(n) {
  const lista = marcas(n)
  const separadas = lista.map((marca) => compilar(folha([marca])))
  return {
    'uma folha por marca': separadas[0],
    'todas, com variáveis': compilar(folha(lista)),
    'todas, regras repetidas': compilar(separadas.map((css, i) => `[data-marca='m${i}'] { ${css} }`).join('\n')),
  }
}

console.log('O que a pessoa baixa')
console.table([3, 30].flatMap((n) => Object.entries(formas(n)).map(([forma, css]) => ({ marcas: n, forma, bytes: css.length, gzip: gzipSync(css).length }))))

console.log('Tempo de compilação, em ms')
const uma = folha(marcas(1))
const trinta = folha(marcas(30))
const contraste = (modulo) => `@use '${modulo}' as m; ${cores(300).map((cor, i) => `.c${i} { color: m.legivel(${cor}, #fff); }`).join('')}`
const trabalhos = {
  'uma marca': (sass) => compilar(uma, sass),
  '30 marcas, uma folha com variáveis': (sass) => compilar(trinta, sass),
  '30 marcas, 30 folhas': (sass) => marcas(30).map((marca) => compilar(folha([marca]), sass)),
  '300 cores, passo a passo': (sass) => compilar(contraste('passo-a-passo'), sass),
  '300 cores, cortando ao meio': (sass) => compilar(contraste('nucleo'), sass),
}
const motores = { sass: puro, 'sass-embedded': nativo, 'sass-embedded ligado': ligado }
for (const sass of Object.values(motores)) for (let i = 0; i < 5; i++) compilar(trinta, sass) // aquece
console.table(Object.fromEntries(Object.entries(trabalhos).map(([nome, acao]) => [
  nome, Object.fromEntries(Object.entries(motores).map(([motor, sass]) => [motor, cronometrar(() => acao(sass))])),
])))

console.log('Mil cartões no navegador, processador 4 vezes mais lento: ms de trabalho')
const navegador = await chromium.launch({ executablePath: process.env.CHROMIUM })
const cartao = readFileSync('index.html', 'utf8').match(/<article[^]*?<\/article>/)[0]
const corpo = `<body class="pagina"><main class="grade">${cartao.repeat(1000)}</main></body>`
const tres = formas(3)
const outra = compilar(folha(marcas(3).slice(1, 2)))
const linhas = {}
for (const [forma, css] of Object.entries(tres)) {
  const rodadas = []
  for (let vez = 0; vez < 5; vez++) {
    const aba = await navegador.newPage({ viewport: { width: 1280, height: 900 } })
    const cdp = await aba.context().newCDPSession(aba)
    await cdp.send('Performance.enable')
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 })
    const trabalho = async (acao) => {
      const ler = async () => (await cdp.send('Performance.getMetrics')).metrics.find((m) => m.name === 'TaskDuration').value
      const antes = await ler()
      await acao()
      await aba.waitForTimeout(700)
      return Math.round((await ler() - antes) * 1000)
    }
    const abrir = await trabalho(() => aba.setContent(`<!doctype html><html data-marca="m0"><style>${css}</style>${corpo}</html>`))
    const trocar = await trabalho(() => aba.evaluate((nova) => {
      if (nova) document.querySelector('style').textContent = nova
      else document.documentElement.dataset.marca = 'm1'
    }, forma === 'uma folha por marca' ? outra : null))
    rodadas.push({ abrir, trocar })
    await aba.close()
  }
  linhas[forma] = { abrir: meio(rodadas.map((r) => r.abrir)), 'trocar de marca': meio(rodadas.map((r) => r.trocar)) }
}
console.table(linhas)
await navegador.close()
ligado.dispose()
```

A versão ingênua (`todas, regras repetidas`) põe a folha pronta de cada marca dentro de `[data-marca='…'] { }`. O desenho é o mesmo.

```bash
npm run medir
```

## O que a pessoa baixa

```text
┌─────────┬────────┬───────────────────────────┬───────┬──────┐
│ (index) │ marcas │ forma                     │ bytes │ gzip │
├─────────┼────────┼───────────────────────────┼───────┼──────┤
│ 0       │ 3      │ 'uma folha por marca'     │ 2279  │ 849  │
│ 1       │ 3      │ 'todas, com variáveis'    │ 4119  │ 1142 │
│ 2       │ 3      │ 'todas, regras repetidas' │ 8441  │ 1255 │
│ 3       │ 30     │ 'uma folha por marca'     │ 2279  │ 849  │
│ 4       │ 30     │ 'todas, com variáveis'    │ 16615 │ 2047 │
│ 5       │ 30     │ 'todas, regras repetidas' │ 85200 │ 5840 │
└─────────┴────────┴───────────────────────────┴───────┴──────┘
```

Olhe a coluna `gzip`, que é o que viaja pela rede. Com três marcas, repetir **tudo** custa só 113 bytes a mais do que usar variáveis. O gzip é ótimo com repetição.

Esperávamos uma diferença grande e não a encontramos. Com 30 marcas ela aparece: quase três vezes mais, e 85 KB para o navegador ler.

A menor de todas é sempre a folha própria. Quem visita a Maré não precisa das cores da Pipoca.

## Quanto você espera

Milissegundos, a do meio de nove repetições, com Sass 2.3.0 e Node.js 26 num computador de 16 processadores lógicos:

```text
┌────────────────────────────────────┬──────┬───────────────┬──────────────────────┐
│ (index)                            │ sass │ sass-embedded │ sass-embedded ligado │
├────────────────────────────────────┼──────┼───────────────┼──────────────────────┤
│ uma marca                          │ 14   │ 26            │ 4                    │
│ 30 marcas, uma folha com variáveis │ 90   │ 53            │ 30                   │
│ 30 marcas, 30 folhas               │ 259  │ 796           │ 103                  │
│ 300 cores, passo a passo           │ 1596 │ 526           │ 498                  │
│ 300 cores, cortando ao meio        │ 281  │ 125           │ 98                   │
└────────────────────────────────────┴──────┴───────────────┴──────────────────────┘
```

**O pacote “mais rápido” foi três vezes mais lento** na linha das 30 folhas. O `sass-embedded` é um programa à parte. Cada chamada de `compileString` liga esse programa, usa e desliga. Trinta folhas, trinta partidas de motor.

`initCompiler()` deixa o programa ligado entre uma folha e outra. De 796 para 103 ms, mudando uma linha. Ferramentas como o Vite cuidam disso por você. Num script próprio, a decisão é sua.

**A busca ao meio** levou cerca de um quinto do tempo da passo a passo. É uma troca de ideia, e não de ferramenta: ela ganhou nos três compiladores.

## No navegador

Mil cartões, processador freado para um quarto da velocidade, milissegundos de trabalho:

| Forma | Abrir | Trocar de marca |
| --- | --- | --- |
| Uma folha por marca | 173 | 40 |
| Todas, com variáveis | 169 | 43 |
| Todas, regras repetidas | 177 | 45 |

É um empate. As diferenças entre rodadas foram maiores do que as diferenças entre linhas. Se alguém disser que variáveis CSS deixam a página lenta, peça a medição: neste caso, não deixaram.

## Então por que o projeto vale?

O ganho principal não está nas tabelas. Está em **mudar o botão uma vez** e nas compilações que falham na hora certa. Escolha a forma de publicar pela tabela [do artigo anterior](/conceitos/tres-marcas-em-sass-valor-ou-variavel), porque a velocidade não vai decidir por você.

> [!nao] Medir a primeira compilação
>
> A primeira volta de qualquer programa em JavaScript é a mais lenta, porque o motor ainda está aprendendo o código. Por isso `medir.js` compila cinco vezes antes de ligar o cronômetro, repete nove vezes e fica com o valor do meio.

> [!atencao] Contas que se repetem
>
> As 30 marcas inventadas têm o mesmo fundo, e a cor da borda é procurada 30 vezes. Guardar o resultado num mapa com `!global` evitaria isso. Tiramos do projeto porque, com três marcas, ninguém notaria. Está nos desafios.
