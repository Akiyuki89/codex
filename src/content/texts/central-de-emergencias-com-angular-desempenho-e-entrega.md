> [!definicao]
>
> Num painel ao vivo, a pergunta não é só “quanto demora para abrir?”. É **quanto fôlego sobra**. Uma tela 99% ocupada ainda mostra números, mas o clique em “Assumir” espera na fila.

> [!analogia] A esteira da academia
>
> Para comparar dois corredores, a academia usa **a mesma esteira, na mesma inclinação**, e olha o coração de cada um. Os dois podem terminar a corrida. A diferença é que um chega conversando, e o outro não consegue dizer o próprio nome.

```animacao
esteira-da-academia-angular
```

## A versão ingênua

```ts medir/ingenua.ts
import { Component, computed, CUSTOM_ELEMENTS_SCHEMA, signal } from '@angular/core'
import { bootstrapApplication } from '@angular/platform-browser'
import type { Recado } from '../src/aplicacao/portas.ts'
import { prioridade, type Chamado } from '../src/dominio/chamado.ts'
import { NOMES } from '../src/ui/linha.ts'

// A primeira versão: uma lista num signal, tudo recalculado a cada notícia e a cada segundo.
@Component({
  selector: 'app-raiz',
  template: `
    <main>
      <div class="lista">
        @for (c of emOrdem(); track c.id) {
          <app-linha style="position: static">
            <strong class="nivel" [attr.data-nivel]="c.nivel">{{ nomes[c.nivel] }}</strong>
            <span>{{ c.resumo }}</span>
            <span>{{ c.bairro }}</span>
            <span>há {{ minutos(c) }} min</span>
            <span>{{ c.responsavel ?? 'sem ninguém' }}</span>
          </app-linha>
        }
      </div>
    </main>
  `,
  schemas: [CUSTOM_ELEMENTS_SCHEMA], // para usar o mesmo estilo de app-linha sem o componente
})
class Ingenua {
  readonly nomes = NOMES
  readonly chamados = signal<Chamado[]>([])
  readonly agora = signal(Date.now())
  readonly emOrdem = computed(() =>
    this.chamados()
      .map((c) => ({ ...c, nivel: prioridade(c, this.agora()).nivel }))
      .sort((a, b) => b.nivel - a.nivel || a.abertoEm - b.abertoEm),
  )
  minutos = (c: Chamado) => Math.floor((this.agora() - c.abertoEm) / 60_000)

  constructor() {
    setInterval(() => this.agora.set(Date.now()), 1_000)
    new EventSource('/api/eventos').onmessage = ({ data }) => {
      const recado = JSON.parse(data) as Recado
      if (recado.tipo === 'fotografia') this.chamados.set(recado.chamados)
      if (recado.tipo !== 'mudou') return
      for (const novo of recado.chamados) {
        this.chamados.update((todos) => [...todos.filter((c) => c.id !== novo.id), ...(novo.situacao === 'encerrado' ? [] : [novo])])
      }
    }
  }
}

bootstrapApplication(Ingenua).catch(console.error)
```

Ela já usa signals, não tem Zone.js e tem `track`. São os hábitos certos, na **forma errada**: uma lista só, refeita e reordenada a cada notícia e a cada segundo, com tudo no HTML.

## Quem mede

```ts medir/medir.ts
import { once } from 'node:events'
import type { AddressInfo } from 'node:net'
import { chromium } from 'playwright'
import { criarPlantao } from '../servidor/plantao.ts'
import { criarServidor } from '../servidor/servidor.ts'

const LENTIDAO = 4 // o processador da página fica 4 vezes mais lento, para lembrar um computador simples
const SEGUNDOS = 10
const navegador = await chromium.launch({ executablePath: process.env.CHROMIUM })

async function medir(pasta: string, ritmo: number) {
  const plantao = criarPlantao({ quantos: 5_000 })
  const servidor = criarServidor(plantao, `${pasta}/browser`).listen(0, '127.0.0.1')
  await once(servidor, 'listening')
  const site = `http://localhost:${(servidor.address() as AddressInfo).port}`
  const contexto = await navegador.newContext({ viewport: { width: 1280, height: 800 } })
  await contexto.request.post(`${site}/api/entrar`, { data: { nome: 'dora', senha: 'plantao123' } })
  const pagina = await contexto.newPage()
  const cdp = await contexto.newCDPSession(pagina)
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: LENTIDAO })
  await cdp.send('Performance.enable')
  const ocupado = async () => (await cdp.send('Performance.getMetrics')).metrics.find((m) => m.name === 'TaskDuration')!.value * 1000

  await pagina.goto(site)
  await pagina.locator('app-linha').first().waitFor()
  const abrir = await pagina.evaluate(
    () => new Promise<number>((ok) => requestAnimationFrame(() => requestAnimationFrame(() => ok(performance.now())))),
  )
  await pagina.waitForTimeout(2_000)
  const { nodes } = await cdp.send('Memory.getDOMCounters')

  plantao.agitar(ritmo)
  const antes = await ocupado()
  const parada = await pagina.evaluate(async (ms) => {
    const inicio = performance.now()
    let [ultimo, maior] = [inicio, 0]
    while (ultimo - inicio < ms) {
      const agora = await new Promise<number>((ok) => requestAnimationFrame(() => ok(performance.now())))
      maior = Math.max(maior, agora - ultimo)
      ultimo = agora
    }
    return maior
  }, SEGUNDOS * 1000)
  const ocupacao = (await ocupado()) - antes
  await contexto.close()
  plantao.fechar()
  servidor.close()
  servidor.closeAllConnections()
  return {
    'abrir (ms)': Math.round(abrir),
    'nós na página': nodes,
    'tela ocupada (%)': Math.round(ocupacao / SEGUNDOS / 10),
    'maior parada (ms)': Math.round(parada),
  }
}

const resultado: Record<string, unknown> = {}
for (const ritmo of [0, 20, 200]) {
  resultado[`ingênua, ${ritmo}/s`] = await medir('dist-ingenua', ritmo)
  resultado[`rápida, ${ritmo}/s`] = await medir('dist', ritmo)
}
console.table(resultado)
await navegador.close()
```

```bash
npx playwright install chromium
npm run medir
```

Uma das três rodadas, num notebook, com Node.js 26 e Angular 22.3. Processador da página quatro vezes mais lento, cinco mil chamados:

| Versão e ritmo | Abrir | Nós na página | Tela ocupada | Maior parada |
| --- | --- | --- | --- | --- |
| Ingênua, parada | 1.319 ms | 55.032 | 16% | 186 ms |
| Rápida, parada | 359 ms | 438 | 3% | 18 ms |
| Ingênua, 20 por segundo | 1.012 ms | 55.032 | 96% | 224 ms |
| Rápida, 20 por segundo | 468 ms | 438 | 7% | 21 ms |
| Ingênua, 200 por segundo | 953 ms | 55.032 | 99% | 301 ms |
| Rápida, 200 por segundo | 320 ms | 438 | 8% | 19 ms |

O que ler aqui:

- **“Parada” não é zero.** Sem nenhuma notícia, a ingênua gasta 16% só para recalcular o tempo a cada segundo.
- **De 20 para 200, quase nada muda** na rápida. O trabalho depende do que cabe na tela, e não de quanto acontece na cidade.
- **A abertura varia bastante** entre rodadas, de 0,9 a 2,3 s na ingênua. Não confie num número só.

**O que não ajudou:** agrupar por quadro, com este servidor, e um signal por chamado sem a janela. Os dois casos estão contados nos artigos de [signals](/conceitos/central-de-emergencias-com-angular-signals) e da [lista](/conceitos/central-de-emergencias-com-angular-lista).

## Os testes

```text
✔ dois navegadores assumem o mesmo chamado, e um deles é avisado
✔ o servidor cai e volta, e o que mudou no meio aparece
✔ a fila arrumada aos poucos é igual à fila ordenada do zero
✔ quem caiu recebe só o que perdeu; se o servidor não lembra, recebe tudo
✔ o cabo foi puxado e ninguém avisou: doze segundos de silêncio e a linha religa
```

São doze, com `npm test`, depois de um `npm run build`. O terceiro é o que dá coragem para mexer na fila: cinco mil mudanças seguidas, comparadas com o resultado de um `sort` comum.

## O estilo

```css src/estilo.css
:root { color-scheme: light dark; font-family: system-ui, sans-serif; --linha: light-dark(#d9dde3, #333a44); --papel: light-dark(#fff, #1b1f26) }
* { box-sizing: border-box }
body { margin: 0; background: light-dark(#f4f6f8, #12151a) }
app-raiz { display: grid; grid-template-rows: auto 1fr; height: 100dvh }
header { display: flex; gap: 1rem; align-items: center; padding: .6rem 1rem; border-bottom: 1px solid var(--linha) }
h1 { font-size: 1.1rem; margin: 0 auto 0 0 }
h1 a { color: inherit; text-decoration: none }
main { min-height: 0; padding: 1rem }
form { display: grid; gap: 1rem; max-width: 18rem }
app-painel { display: grid; grid-template: auto 1fr / 1fr 20rem; gap: 1rem; height: 100% }
.filtros { grid-column: 1 / -1; display: flex; align-items: center; max-width: none }
.lista { overflow-y: auto; background: var(--papel); border: 1px solid var(--linha); border-radius: .5rem }
.lista > div { position: relative }
app-linha { position: absolute; inset: 0 0 auto; height: 44px; display: grid; grid-template-columns: 9rem 1fr 1fr 6rem 8rem; gap: 1rem; align-items: center; padding: 0 1rem; border-bottom: 1px solid var(--linha); cursor: pointer }
app-linha[aria-selected='true'] { outline: 2px solid Highlight; outline-offset: -2px }
.nivel { padding: .15rem .5rem; border-radius: .4rem; font-size: .8rem; background: light-dark(#e2e8f0, #334155) }
.nivel[data-nivel='2'] { background: light-dark(#fde68a, #713f12) }
.nivel[data-nivel='3'] { background: light-dark(#fdba74, #9a3412) }
.nivel[data-nivel='4'] { background: #b91c1c; color: #fff }
output.sem-sinal { color: light-dark(#b91c1c, #fca5a5); font-weight: 700 }
th, td { padding: .4rem .8rem; text-align: left; border-bottom: 1px solid var(--linha) }
```

## A entrega

Copiamos para uma pasta vazia o `dist`, o `servidor` e o `src/dominio`, e a central funcionou sem `node_modules`. Não publicamos num servidor de verdade, nem testamos atrás de um proxy.

- [ ] HTTPS, e `Secure` no cookie
- [ ] Proxy sem guardar a resposta de `/api/eventos` e com tempo limite maior que o do pulso
- [ ] Chamados num banco, com a troca de dono feita em uma transação
- [ ] Vários servidores? As notícias precisam passar por um lugar comum, como o Redis
- [ ] Um alarme que toca se **nenhum** chamado entrar por alguns minutos
- [ ] Um plano em papel para quando tudo isto cair

## Para ir além

1. A lista se mexe embaixo do mouse, e a pessoa pode clicar no caso errado. Congele a ordem enquanto o ponteiro estiver sobre ela, e avise que há novidades.
2. Toque um som quando algo chegar a “Risco de morte”, sem repetir para o mesmo chamado.
3. Leve a conta do filtro para um cenário de cinquenta mil chamados e descubra onde ela começa a pesar.

> [!nao] Medir só a abertura
>
> A versão ingênua abre em um segundo, e alguém diria “está bom”. O problema dela só aparece **depois**, com a cidade agitada. Em telas que ficam abertas o dia todo, meça o dia, e não a chegada.

> [!atencao] O que ficou de fora
>
> Mapa, gravação das ligações, histórico de cada chamado e vários centros trabalhando juntos. E o mais importante não é código: treinar as pessoas para o dia em que o painel falhar.
