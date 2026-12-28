> [!definicao]
>
> O trabalho do CSS tem duas partes. **Estilo** é descobrir quais regras valem para cada elemento. **Leiaute** é calcular o tamanho e a posição de cada um. Depois vem a pintura. Medimos as três juntas, no total.

> [!analogia] O palco e os bastidores
>
> A peça tem duzentos figurantes. Maquiar todos antes de abrir a cortina atrasa o espetáculo. O diretor esperto manda maquiar **quem entra na primeira cena**. Os outros esperam nos bastidores, já com o lugar marcado, e se arrumam quando a vez deles se aproxima.

```animacao
palco-e-bastidores-css
```

## A versão comum

A mesma aparência, no estilo que nasce quando ninguém combina nada:

```css medir/ingenua.css
/* O mesmo desenho, do jeito que costuma nascer: uma folha só, presa à página. */
* { box-sizing: border-box; margin: 0; transition: all 0.42s; }
body { font: 16px / 1.55 system-ui, sans-serif; color: #101411; background: #f2f4f2; }
body.pagina { max-width: 1216px; margin: 0 auto; padding: 40px; }
body.pagina main ul.grade { display: flex; flex-wrap: wrap; padding: 0; list-style: none; }
body.pagina main ul.grade > li { width: 23.5%; margin: 0 1.5% 16px 0; }
body.pagina main ul.grade > li article.vaso { padding: 16px; border: 1px solid #ccd0cc; border-radius: 12px; background: #fff; box-shadow: 0 6px 24px rgb(0 0 0 / 12%); }
body.pagina main ul.grade > li:nth-child(4n) { margin-right: 0; }
body.pagina main ul.grade article.vaso div h2 { font-size: 18px; }
body.pagina main ul.grade article.vaso div p.vaso-lugar { color: #565d57; }
body.pagina main ul.grade article.vaso div [class*='etiqueta'] { display: inline-block; padding: 2px 10px; border: 1px solid; border-radius: 999px; color: #565d57; font-size: 14px; font-weight: 650; }
body.pagina main ul.grade article.vaso[data-estado='seco'] div [class*='etiqueta'] { color: #ac2a1d; }
body.pagina main ul.grade article.vaso > div.medidor { height: 10px; margin: 12px 0; border-radius: 999px; overflow: hidden; background: #ccd0cc; }
body.pagina main ul.grade article.vaso > div.medidor::before { content: ''; display: block; height: 100%; width: calc(var(--nivel) * 100%); background: #05689b; transition: all 0.42s; }
body.pagina main ul.grade article.vaso[data-estado='seco'] > div.medidor::before { background: #ac2a1d; }
body.pagina main ul.grade article.vaso button.botao { width: 100%; min-height: 44px; border: 2px solid #1a6630; border-radius: 12px; background: #1a6630; color: #fff; font-weight: 650; }
body.pagina main ul.grade article.vaso button.botao:hover { opacity: 0.88; }

/* O tema escuro repete tudo, e precisa gritar mais alto. */
body.escuro { color: #f2f4f2 !important; background: #0f120f !important; }
body.escuro main ul.grade article.vaso { background: #1f231f !important; border-color: #2d322d !important; }
body.escuro main ul.grade article.vaso div p.vaso-lugar { color: #a7ada7 !important; }
body.escuro main ul.grade article.vaso div [class*='etiqueta'] { color: #a7ada7 !important; }
body.escuro main ul.grade article.vaso[data-estado='seco'] div [class*='etiqueta'] { color: #ffa895 !important; }
body.escuro main ul.grade article.vaso > div.medidor { background: #2d322d !important; }
body.escuro main ul.grade article.vaso > div.medidor::before { background: #92cbf0 !important; }
body.escuro main ul.grade article.vaso button.botao { background: #85d997 !important; border-color: #85d997 !important; color: #0f120f !important; }

@media (max-width: 900px) { body.pagina main ul.grade > li { width: 100%; margin-right: 0; } }
```

Seletores presos à página, tema escuro copiado regra por regra e `transition: all` em tudo.

## Quem mede

```js medir/medir.js
import { readFileSync } from 'node:fs'
import { chromium } from 'playwright'
import { juntar } from '../ferramentas/juntar.js'

const VASOS = 3000
const vaso = (n) => `
  <li><article class="vaso" ${n % 5 ? '' : 'data-estado="seco"'}>
    <div><h2 class="vaso-nome">Vaso ${n}</h2><p class="vaso-lugar">Bancada ${n % 40}</p><span class="etiqueta">${n % 5 ? 'Tudo bem' : 'Com sede'}</span></div>
    <div class="medidor" style="--nivel: ${n % 5 ? 0.7 : 0.1}"></div>
    <button class="botao" type="button">Regar</button>
  </article></li>`
const pagina = (css, grade) => `<!doctype html><html lang="pt-BR"><style>${css}</style><body class="pagina"><main><ul class="${grade}">${Array.from({ length: VASOS }, (_, n) => vaso(n)).join('')}</ul></main></body></html>`

const nossa = juntar('estilos/estufa.css')
const escurecer = () => (document.documentElement.dataset.tema = 'escuro')
const versoes = {
  ingênua: { html: pagina(readFileSync('medir/ingenua.css', 'utf8'), 'grade'), escurecer: () => document.body.classList.add('escuro') },
  'camadas, sem @container': { html: pagina(nossa.replace(/container: item[^;]*;/, ''), 'grade'), escurecer },
  camadas: { html: pagina(nossa, 'grade'), escurecer },
  'camadas, com .grade-longa': { html: pagina(nossa, 'grade grade-longa'), escurecer },
}

const navegador = await chromium.launch({ executablePath: process.env.CHROMIUM })

async function medir({ html, escurecer }) {
  const aba = await navegador.newPage({ viewport: { width: 1280, height: 900 }, colorScheme: 'light' })
  const cdp = await aba.context().newCDPSession(aba)
  await cdp.send('Performance.enable')
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 })
  const ler = async () => Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map((m) => [m.name, m.value]))
  /** Quanto o navegador trabalhou, em ms, do começo da ação até ficar meio segundo quase parado. */
  async function trabalho(acao) {
    const antes = await ler()
    await acao()
    let [anterior, depois] = [antes, antes]
    do {
      anterior = depois
      await aba.waitForTimeout(500)
      depois = await ler()
    } while (depois.TaskDuration - anterior.TaskDuration > 0.02)
    const ms = (nome) => Math.round((depois[nome] - antes[nome]) * 1000)
    return { estilo: ms('RecalcStyleDuration'), leiaute: ms('LayoutDuration'), total: ms('TaskDuration'), leiautes: depois.LayoutCount - antes.LayoutCount }
  }
  const abrir = await trabalho(() => aba.setContent(html))
  const tema = await trabalho(() => aba.evaluate(escurecer))
  const regar = (quantos) => aba.evaluate((n) => [...document.querySelectorAll('.medidor')].slice(0, n).forEach((m) => m.style.setProperty('--nivel', 1)), quantos)
  const regar20 = await trabalho(() => regar(20))
  const regarTodos = await trabalho(() => regar(VASOS))
  await aba.close()
  return { abrir, 'trocar o tema': tema, 'regar 20': regar20, 'regar todos': regarTodos }
}

for (const [nome, versao] of Object.entries(versoes)) {
  console.log(nome)
  console.table(await medir(versao))
}
await navegador.close()
```

O Chromium entrega contadores internos: tempo de estilo, tempo de leiaute e tempo total de trabalho. O programa age, espera a página sossegar e vê quanto cada contador andou.

```bash
npm run medir
```

A mais calma de três rodadas, com Chromium 159 num computador de 16 processadores lógicos, freado para um quarto da velocidade. Os valores são milissegundos de trabalho total. As outras duas rodaram com a máquina ocupada e deram números maiores, na mesma ordem.

| Ação | Comum | Camadas, sem `@container` | Camadas | Camadas, com `.grade-longa` |
| --- | --- | --- | --- | --- |
| Abrir | 687 | 1.014 | 1.313 | 528 |
| Trocar o tema | 8.480 | 257 | 264 | 227 |
| Regar 20 | 534 | 112 | 131 | 118 |
| Regar todos | 942 | 809 | 870 | 115 |

## O que aprendemos

**Trocar o tema: de 8,5 para 0,2 segundo.** Quase todo o custo da comum vem do `transition: all`: cada elemento de cada vaso anima suas cores ao mesmo tempo. Tiramos só essa linha dela e medimos de novo: 0,65 segundo. Se o seu site engasga ao trocar de tema, procure por ela antes de reescrever qualquer coisa.

**Abrir: a primeira versão organizada era pior.** Quase o dobro da comum. Grade, `@container` e propriedades com `var()` cobram seu preço quando há três mil de cada. Sozinho, o `@container` respondeu por cerca de 300 ms.

**A virada foi não desenhar.** `content-visibility: auto` pula estilo, leiaute e pintura do que está longe da vista. O `contain-intrinsic-block-size` reserva uma altura provável, para a barra de rolagem não mentir. Com `auto`, o navegador lembra a altura real de quem já apareceu.

**O lugar importa.** Primeiro pusemos a propriedade no `<li>`. A abertura melhorou igual, mas trocar o tema ficou **mais lento** do que sem ela. No `.vaso`, dentro do `<li>`, isso sumiu. Não sabemos dizer com certeza por que o Chromium se comporta assim. Sabemos que medir as duas opções levou cinco minutos.

**Regar todos quase não melhorou** sem a lista longa. Mover três mil barras ao mesmo tempo é caro com qualquer propriedade. A saída foi não mover as que ninguém vê.

## O que não vale a pena

Encurtamos os seletores da versão comum, de `body.pagina main ul.grade article.vaso` para `article.vaso`. O tempo quase não mudou: 710 ms para abrir, contra 633 na mesma rodada, dentro da variação normal. Navegadores modernos acham seletores muito depressa. Encurte seletores por causa das **pessoas**, e procure velocidade em outro lugar.

> [!nao] Pôr `content-visibility` em tudo
>
> No que já está à vista, ele não economiza nada. E, se a altura reservada for muito diferente da real, a barra de rolagem pula enquanto a pessoa desce. Use em listas longas, com itens parecidos.

> [!atencao] Três mil é exagero?
>
> Para a maioria das páginas, sim. Com trinta vasos, as quatro versões parecem iguais. O exagero serve de lente: ele mostra **onde** cada escolha cobra, antes que o seu maior cliente descubra por você.
