> [!definicao]
>
> **Medir** é repetir o mesmo roteiro nas duas versões e comparar. O nosso robô abre o quadro, pega um cartão, faz sessenta movimentos e solta, sempre igual.

> [!analogia] A balança do feirante
>
> Antes de dizer que a sacola nova é mais leve, o feirante **zera a balança** e pesa as duas com as mesmas laranjas. Pesar uma vazia e outra cheia não diz nada sobre a sacola. As laranjas, aqui, são os dez mil cartões.

```animacao
balanca-do-feirante-react
```

## A versão ingênua

```tsx medir/ingenua.tsx
import { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { COLUNAS, lugarEntre, porLugar, type Cartao, type Coluna } from '../src/dominio/quadro.ts'
import '../src/ui/quadro.css'

type Arrasto = { cartao: Cartao; x: number; y: number }

/** O quadro como quase todo mundo escreve primeiro: um estado só, no alto, e todos os cartões na tela. */
function Quadro() {
  const [cartoes, setCartoes] = useState<Cartao[]>([])
  const [arrasto, setArrasto] = useState<Arrasto | null>(null)

  useEffect(() => {
    void fetch('/api/quadro?depois=0').then((r) => r.json()).then((q) => setCartoes(q.cartoes))
  }, [])

  const soltarEm = (coluna: Coluna, primeiro: Cartao) => {
    if (!arrasto) return
    const lugar = lugarEntre(coluna, undefined, primeiro)
    setCartoes(cartoes.map((c) => (c.id === arrasto.cartao.id ? { ...c, lugar } : c)))
    setArrasto(null)
  }

  return (
    <main onPointerMove={(e) => arrasto && setArrasto({ ...arrasto, x: e.clientX, y: e.clientY })}>
      {COLUNAS.map((coluna) => {
        const daColuna = cartoes.filter((c) => c.lugar.coluna === coluna).sort(porLugar)
        return (
          <section className="coluna" key={coluna}>
            <h2>{coluna}</h2>
            <ul id={`lista-${coluna}`} onPointerUp={() => soltarEm(coluna, daColuna[0])}>
              {daColuna.map((cartao) => (
                <li key={cartao.id} style={{ height: 64 }}>
                  <article className="cartao">
                    <button onPointerDown={(e) => setArrasto({ cartao, x: e.clientX, y: e.clientY })}>⠿</button>
                    <input defaultValue={cartao.titulo} />
                  </article>
                </li>
              ))}
            </ul>
          </section>
        )
      })}
      {arrasto && (
        <div className="cartao fantasma" style={{ translate: `${arrasto.x}px ${arrasto.y}px` }}>{arrasto.cartao.titulo}</div>
      )}
    </main>
  )
}

createRoot(document.getElementById('raiz')!).render(
  <>
    <header><h1>Quadro ingênuo</h1></header>
    <Quadro />
  </>,
)
```

Ela precisa de uma página. Copie o `index.html` com o nome `ingenua.html` e troque o endereço do script para `/medir/ingenua.tsx`.

## Quem mede

```ts medir/medir.ts
import { once } from 'node:events'
import type { AddressInfo } from 'node:net'
import { chromium } from 'playwright'
import { criarServidor, semear } from '../servidor/servidor.ts'

const LENTIDAO = 4 // o processador fica 4 vezes mais lento, para lembrar um celular comum
const navegador = await chromium.launch({ executablePath: process.env.CHROMIUM })

async function medir(pasta: string, caminho: string) {
  const { servidor, fechar } = criarServidor(semear(10_000), pasta)
  servidor.listen(0, '127.0.0.1')
  await once(servidor, 'listening')
  const pagina = await navegador.newPage({ viewport: { width: 1280, height: 800 } })
  const cdp = await pagina.context().newCDPSession(pagina)
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: LENTIDAO })
  await cdp.send('Performance.enable')
  const ocupado = async () => {
    const { metrics } = await cdp.send('Performance.getMetrics')
    return metrics.find((m) => m.name === 'TaskDuration')!.value * 1000
  }

  await pagina.goto(`http://localhost:${(servidor.address() as AddressInfo).port}/${caminho}`)
  const alca = pagina.locator('#lista-planejar button').first()
  await alca.waitFor()
  // Dois quadros depois de o primeiro cartão existir, ele já foi pintado.
  const abrir = await pagina.evaluate(
    () => new Promise<number>((ok) => requestAnimationFrame(() => requestAnimationFrame(() => ok(performance.now())))),
  )
  await pagina.waitForTimeout(3_000)

  await alca.hover()
  await pagina.mouse.down()
  const antes = await ocupado()
  for (let i = 0; i < 60; i++) await pagina.mouse.move(150 + i * 10, 200 + (i % 20) * 15)
  const arrastando = await ocupado()
  await pagina.mouse.up()
  await pagina.waitForTimeout(500)
  const soltou = await ocupado()

  await cdp.send('HeapProfiler.collectGarbage')
  const { usedSize } = await cdp.send('Runtime.getHeapUsage')
  const { nodes } = await cdp.send('Memory.getDOMCounters')
  await pagina.close()
  fechar()
  return {
    'abrir (ms)': Math.round(abrir),
    'nós na página': nodes,
    'memória JS (MB)': +(usedSize / 1e6).toFixed(1),
    'por movimento (ms)': +((arrastando - antes) / 60).toFixed(1),
    'ao soltar (ms)': Math.round(soltou - arrastando),
  }
}

console.table({ ingênua: await medir('dist-ingenua', 'ingenua.html'), rápida: await medir('dist', '') })
await navegador.close()
```

```bash
npx playwright install chromium
npm run build
npm run medir
```

Uma das três rodadas, num notebook com Node.js 26 e React 19.3. As outras ficaram próximas.

```text
┌─────────┬────────────┬───────────────┬─────────────────┬────────────────────┬────────────────┐
│ (index) │ abrir (ms) │ nós na página │ memória JS (MB) │ por movimento (ms) │ ao soltar (ms) │
├─────────┼────────────┼───────────────┼─────────────────┼────────────────────┼────────────────┤
│ ingênua │ 2392       │ 80046         │ 25              │ 76.2               │ 193            │
│ rápida  │ 437        │ 716           │ 4.9             │ 8.9                │ 52             │
└─────────┴────────────┴───────────────┴─────────────────┴────────────────────┴────────────────┘
```

| De onde veio o ganho | Efeito |
| --- | --- |
| Virtualizar | Abre 5 vezes mais rápido, com 100 vezes menos nós |
| Posição por ref e estado recortado | De 76 para 9 ms por movimento, dentro dos 16 ms de um quadro |

**O que ajudou pouco:** desligamos o React Compiler e medimos de novo. Cada movimento foi de cerca de 7 para 8 ms, e o resto não mudou. Ele evita renderização sobrando, e aqui quase não sobrava. Continua ligado porque protege o próximo componente que alguém escrever.

## Os testes

Este faz a resposta se perder duas vezes. O servidor recebeu, gravou, e o aviso não voltou:

```ts testes/sincronia.test.ts
test('a resposta se perde duas vezes e a mudança entra uma vez só', async () => {
  let perdas = 0
  const instavel: Servidor = {
    ...http,
    async enviar(lote) {
      const respostas = await http.enviar(lote) // o servidor recebeu e gravou…
      if (perdas++ < 2) throw new Error('caiu') // …mas a resposta não chegou
      return respostas
    },
  }
  const { loja, sincronia } = await abrirTela('ana', instavel)
  const antes = (await http.buscar(0)).versao
  loja.renomear('c1', loja.cartao('c1').titulo, 'Uma vez só')
  await sincronia.entregar()
  assert.equal(perdas, 3)
  assert.equal(loja.pendentes().length, 0)
  assert.equal((await http.buscar(0)).versao, antes + 1)
```

```text
✔ sem internet: mudar, fechar, reabrir e só então entregar
✔ duas pessoas no mesmo nome: quem chegou depois é avisado e decide
✔ mover só com o teclado, e o foco acompanha o cartão
✔ sempre cabe mais um cartão entre dois vizinhos
✔ a resposta se perde duas vezes e a mudança entra uma vez só
```

São quinze ao todo, com `npm test`. Cinco usam um navegador de verdade; os outros nem precisam dele. Nestes artigos aparece o miolo de três, e os demais seguem o mesmo molde: montar, provocar, conferir.

## A entrega

```dockerfile Dockerfile
FROM node:26-alpine AS obra
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY index.html tsconfig.json vite.config.ts ./
COPY public ./public
COPY servidor ./servidor
COPY src ./src
RUN npm run build

FROM node:26-alpine
WORKDIR /app
ENV HOST=0.0.0.0
COPY package.json ./
COPY servidor ./servidor
COPY src/dominio ./src/dominio
COPY --from=obra /app/dist ./dist
USER node
CMD ["node", "servidor/main.ts"]
```

A imagem final não leva `node_modules`: o servidor só usa o que vem no Node.js. Não construímos esta imagem aqui; rodamos o servidor numa pasta limpa, só com o que ela copia.

- [ ] Login, com a identidade vinda da sessão. Hoje qualquer um muda qualquer cartão
- [ ] Um banco no lugar do `Map`, com `versao` e `respondidas` gravados na mesma transação
- [ ] HTTPS, sem o qual o *service worker* não liga
- [ ] Alerta para fila que passa de um dia no aparelho

## Para ir além

1. Crie e apague cartões. Apagar pede uma marca de “apagado”, senão quem estava sem sinal traz o cartão de volta.
2. Faça só uma aba entregar a fila, com `navigator.locks`.
3. Acrescente um filtro por equipe e descubra o que muda na conta da vaga.

> [!atencao] Dez mil tem limite
>
> O quadro inteiro ainda desce na primeira visita: 110 KB comprimidos. Com um milhão de cartões, o servidor teria de entregar por coluna e por página, e esta loja mudaria bastante.
