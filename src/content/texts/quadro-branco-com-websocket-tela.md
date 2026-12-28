> [!definicao]
>
> **Interface otimista** é mostrar o resultado antes da confirmação. A pessoa risca e vê o risco. O servidor confirma um instante depois, e ela nem percebe.

> [!analogia] A película sobre o mapa
>
> O general estuda um mapa caro, coberto por uma película transparente. Ele rabisca **na película** à vontade. Quando a ordem é aprovada, o desenhista passa o traço para o mapa e limpa a película. Quem olha de cima vê os dois juntos, sem diferença.

```animacao
pelicula-sobre-o-mapa-websocket
```

## As duas folhas

```html publico/index.html
<!doctype html>
<html lang="pt-BR">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width" />
    <title>Quadro branco</title>
    <style>
      body { margin: 0; padding: 1rem; font: 1rem/1.5 system-ui, sans-serif; color: #1f2933; background: #eef1f4; }
      .quadro { display: grid; width: min(100%, 85vh); aspect-ratio: 1; margin: 1rem auto 0; background: #fff; border: 1px solid #7b8794; }
      canvas { grid-area: 1 / 1; width: 100%; height: 100%; touch-action: none; cursor: crosshair; }
      form { display: flex; flex-wrap: wrap; gap: 0.5rem 1rem; }
      label { display: inline-flex; gap: 0.5rem; align-items: center; min-height: 2.75rem; }
    </style>
  </head>
  <body>
    <form id="lapis">
      <label><input type="radio" name="cor" value="0" checked /> Preto</label>
      <label><input type="radio" name="cor" value="1" /> Vermelho</label>
      <label><input type="radio" name="cor" value="2" /> Azul</label>
      <label><input type="radio" name="cor" value="3" /> Verde</label>
      <label><input type="checkbox" id="borracha" /> Borracha</label>
    </form>
    <p><span id="estado" role="status"></span> Aqui agora: <span id="presentes"></span></p>
    <div class="quadro">
      <canvas id="papel" width="2048" height="2048"></canvas>
      <canvas id="vidro" width="2048" height="2048" role="img" aria-label="Quadro branco compartilhado"></canvas>
    </div>
    <script type="module" src="pagina.js"></script>
  </body>
</html>
```

O `papel` guarda o que veio na ordem oficial. O `vidro` fica por cima, com os meus pendentes e os cursores. Quando um pendente é confirmado, ele some do vidro e aparece no papel na mesma pintura.

## A tela

```ts src/cliente/pagina.ts
import { LADO, type Cursor, type Operacao, type Pessoa } from '../nucleo/mensagens.ts'
import type { Traco } from '../nucleo/quadro.ts'
import { Sessao } from './sessao.ts'

const cores = ['#1f2933', '#b42318', '#1c5fa8', '#2f7d32', '#9a5b00', '#7b3fa0']
const $ = <T extends Element>(seletor: string) => document.querySelector<T>(seletor)!
const papel = $<HTMLCanvasElement>('#papel') // o que o servidor já confirmou
const vidro = $<HTMLCanvasElement>('#vidro') // o que é meu e ainda está a caminho, e os cursores
const [tinta, reflexo] = [papel.getContext('2d')!, vidro.getContext('2d')!]
for (const ctx of [tinta, reflexo]) ctx.scale(papel.width / LADO, papel.width / LADO)

const chave = (sessionStorage.chave ??= crypto.randomUUID()) as string
const nome = new URLSearchParams(location.search).get('nome') || 'Visitante'
const sessao = new Sessao(location.origin.replace('http', 'ws'), chave, nome)

let pessoas: Pessoa[] = []
const cursores = new Map<number, Cursor & { ate: number }>()
let desenhados = new Map<string, number>()
let refazer = true
let agendado = false
let acerto: ReturnType<typeof setTimeout> | undefined

function riscar(ctx: CanvasRenderingContext2D, { cor, grossura, pontos }: Pick<Traco, 'cor' | 'grossura' | 'pontos'>, de = 0) {
  ctx.strokeStyle = cores[cor % cores.length]!
  ctx.lineWidth = grossura
  ctx.lineCap = ctx.lineJoin = 'round'
  ctx.beginPath()
  // Recomeça um ponto antes, para emendar no que já estava desenhado.
  for (let i = Math.max(0, de - 2); i < pontos.length; i += 2) ctx.lineTo(pontos[i]!, pontos[i + 1]!)
  if (pontos.length === 2) ctx.lineTo(pontos[0]!, pontos[1]! + 0.1)
  ctx.stroke()
}

function pintar() {
  agendado = false
  if (refazer) {
    tinta.clearRect(0, 0, LADO, LADO)
    desenhados = new Map()
    refazer = false
  }
  for (const [id, traco] of sessao.quadro.tracos) {
    const feitos = desenhados.get(id) ?? 0
    if (feitos === traco.pontos.length) continue
    riscar(tinta, traco, feitos)
    desenhados.set(id, traco.pontos.length)
  }
  reflexo.clearRect(0, 0, LADO, LADO)
  let antes = { traco: 0, pontos: [] as number[] }
  for (const { operacao } of sessao.pendentes) {
    if (operacao.tipo !== 'riscar') continue
    const emenda = antes.traco === operacao.traco ? antes.pontos.slice(-2) : []
    riscar(reflexo, { ...operacao, pontos: [...emenda, ...operacao.pontos] })
    antes = operacao
  }
  reflexo.font = '48px system-ui'
  for (const { autor, x, y, ate } of cursores.values()) {
    if (autor === sessao.autor || ate < Date.now()) continue
    reflexo.fillStyle = cores[autor % cores.length]!
    reflexo.fillText(`● ${pessoas.find((p) => p.autor === autor)?.nome ?? ''}`, x, y)
  }
}
function pedirPintura() {
  if (!agendado) requestAnimationFrame(pintar)
  agendado = true
}

sessao.aoMudar = (o) => {
  refazer ||= o === 'tudo'
  pedirPintura()
  // Emendar é rápido, mas um traço que cresce por baixo de outro fica por cima. No silêncio, redesenha na ordem certa.
  clearTimeout(acerto)
  acerto = setTimeout(() => {
    refazer = true
    pedirPintura()
  }, 400)
}
sessao.aoVer = ({ pessoas: novas, cursores: vistos, estado }) => {
  if (novas) $('#presentes').textContent = (pessoas = novas).map((p) => p.nome).join(', ')
  for (const c of vistos ?? []) cursores.set(c.autor, { ...c, ate: Date.now() + 3000 })
  if (estado) $('#estado').textContent = { ligando: 'Conectando…', ligado: 'Conectado', esperando: 'Sem conexão. Pode continuar desenhando.', encerrado: 'Este quadro foi aberto em outra aba.' }[estado]
  pedirPintura()
}

const onde = (e: PointerEvent): [number, number] => {
  const caixa = vidro.getBoundingClientRect()
  const prender = (v: number) => Math.round(Math.min(Math.max(v, 0), 1) * LADO)
  return [prender((e.clientX - caixa.left) / caixa.width), prender((e.clientY - caixa.top) / caixa.height)]
}
let traco = 0
let novos: number[] = []
let ponteiro: [number, number] | null = null
const cor = () => Number(new FormData($<HTMLFormElement>('#lapis')).get('cor'))
const soltar = () => {
  if (traco && novos.length) sessao.fazer({ tipo: 'riscar', traco, cor: cor(), grossura: 12, pontos: novos })
  if (ponteiro) sessao.apontar(...ponteiro)
  ponteiro = null
  novos = []
}
setInterval(soltar, 33) // junta o que aconteceu num instante, seja a tela de 60 ou de 240 quadros por segundo

vidro.addEventListener('pointerdown', (e) => {
  vidro.setPointerCapture(e.pointerId)
  if ($<HTMLInputElement>('#borracha').checked) return apagarEm(...onde(e))
  traco = sessao.proximoTraco()
  novos = onde(e)
})
vidro.addEventListener('pointermove', (e) => {
  ponteiro = onde(e)
  if (traco) for (const parte of e.getCoalescedEvents?.() ?? [e]) novos.push(...onde(parte))
})
vidro.addEventListener('pointerup', () => {
  soltar()
  traco = 0
})
function apagarEm(x: number, y: number) {
  const perto = ({ pontos }: Traco) => pontos.some((p, i) => i % 2 === 0 && Math.hypot(p - x, pontos[i + 1]! - y) < 60)
  const achado = [...sessao.quadro.tracos.values()].findLast(perto)
  if (achado) sessao.fazer({ tipo: 'apagar', autor: achado.autor, traco: achado.traco } satisfies Operacao)
}
```

Três cuidados deixam a tela leve:

- **Uma pintura por quadro.** Podem chegar dez mensagens em 16 milissegundos. `pedirPintura` agenda uma vez só.
- **Só a ponta nova.** O mapa `desenhados` lembra quantos pontos de cada traço já estão no papel. O resto não é refeito.
- **Pontos perdidos no caminho.** O navegador junta movimentos do mouse entre dois quadros. `getCoalescedEvents` devolve todos, e a curva sai redonda.

## A ordem certa, no momento certo

Emendar tem um defeito. Imagine o traço vermelho por cima do azul, e o dono do azul ainda riscando. O pedaço novo do azul seria pintado **por cima** do vermelho.

Redesenhar tudo a cada mensagem resolveria, e pesaria muito num quadro cheio. A saída foi aceitar o errinho por um instante. Depois de 400 milissegundos sem novidade, a folha é refeita na ordem oficial.

> [!nao] Esperar o servidor para mostrar
>
> Com 100 milissegundos de rede, o risco anda atrás do dedo, como se a caneta estivesse presa num elástico. Ninguém consegue assinar o nome assim. O próprio traço é **sempre** imediato.

> [!atencao] Quem não desenha com a mão
>
> Um quadro livre é difícil de usar com teclado ou leitor de tela, e este projeto não resolve isso. O texto de estado é lido em voz alta, e as cores têm nome. Numa ferramenta de trabalho, ofereça também notas de texto e formas com rótulo.
