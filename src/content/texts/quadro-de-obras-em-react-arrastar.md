> [!definicao]
>
> **Arrastar** são três momentos: pegar, mirar e soltar. O navegador tem uma API pronta de *drag and drop*, mas ela não atende teclado e se comporta mal no toque. Com *pointer events*, um código só cuida de **mouse, caneta e dedo**.

> [!analogia] O guindaste e o rádio
>
> O operador do guindaste não refaz a planta do prédio a cada centímetro. A carga **balança livre** no cabo. Pelo rádio, ele só avisa quando ela passa **de um andar para outro**. O chão abre espaço naquele andar, e o resto da obra continua trabalhando.

```animacao
guindaste-e-radio-react
```

## O que passa pelo React e o que não passa

| O que muda | Quantas vezes | Quem cuida |
| --- | --- | --- |
| Posição do cartão no ar | A cada quadro da tela | `style.translate`, por uma ref |
| Coluna e posição da vaga | Algumas vezes por segundo | Estado do React |
| O quadro de verdade | Uma vez, ao soltar | A loja |

## O gancho

```ts src/ui/useArrasto.ts
import { useRef, useState, type KeyboardEvent, type PointerEvent, type RefObject } from 'react'
import type { Loja } from '../aplicacao/loja.ts'
import { COLUNAS, type Coluna } from '../dominio/quadro.ts'
import { ALTURA } from './useJanela.ts'

export type Alvo = { id: string; coluna: Coluna; indice: number; modo: 'ponteiro' | 'teclado' }
type Mao = { loja: Loja; alvo: RefObject<Alvo | null>; mostrar: (alvo: Alvo | null) => void; fantasma: RefObject<HTMLElement | null> }

const limitar = (n: number, max: number) => Math.max(0, Math.min(n, max))
const lista = (coluna: Coluna) => document.getElementById(`lista-${coluna}`)!

/** O que o mouse e o teclado têm em comum: pegar, mirar e soltar. */
function pegar({ loja, alvo, mostrar }: Mao, id: string, modo: Alvo['modo']) {
  const { coluna } = loja.cartao(id).lugar
  const inicio: Alvo = { id, coluna, indice: loja.coluna(coluna).indexOf(id), modo }
  const escuta = new AbortController() // um abort() tira todos os ouvintes de uma vez
  const trocar = (novo: Alvo | null) => mostrar((alvo.current = novo))
  trocar(inicio)

  const mirar = (paraColuna: Coluna, indice: number) => {
    const vagas = loja.coluna(paraColuna).length - (loja.cartao(id).lugar.coluna === paraColuna ? 1 : 0)
    const novo = limitar(indice, vagas)
    const { current: atual } = alvo
    if (novo !== atual!.indice || paraColuna !== atual!.coluna) trocar({ ...inicio, coluna: paraColuna, indice: novo })
  }
  const terminar = (soltar: boolean) => {
    const fim = alvo.current!
    escuta.abort()
    trocar(null)
    const mudou = fim.coluna !== inicio.coluna || fim.indice !== inicio.indice
    if (soltar && mudou) loja.mover(id, fim.coluna, fim.indice)
    // O cartão pode ter sido recriado em outra coluna. Sem isto, o foco se perderia no caminho.
    if (modo === 'teclado') requestAnimationFrame(() => document.getElementById(`pega-${id}`)?.focus())
  }
  return { mirar, terminar, signal: escuta.signal }
}

function pegarComPonteiro(mao: Mao, id: string, evento: PointerEvent) {
  if (evento.button !== 0 || mao.alvo.current) return
  evento.preventDefault()
  const { mirar, terminar, signal } = pegar(mao, id, 'ponteiro')
  const caixas = COLUNAS.map((coluna) => ({ coluna, el: lista(coluna), r: lista(coluna).getBoundingClientRect() }))
  let { clientX: x, clientY: y } = evento

  // O mouse avisa muitas vezes por quadro. Aqui só anotamos; o trabalho sai uma vez por quadro.
  addEventListener('pointermove', (e) => ([x, y] = [e.clientX, e.clientY]), { signal })
  addEventListener('pointerup', () => terminar(true), { signal })
  addEventListener('pointercancel', () => terminar(false), { signal })
  addEventListener('keydown', (e) => e.key === 'Escape' && terminar(false), { signal })

  requestAnimationFrame(function quadro() {
    if (signal.aborted) return
    if (mao.fantasma.current) mao.fantasma.current.style.translate = `${x}px ${y}px`
    const { coluna, el, r } = caixas.find((c) => x < c.r.right) ?? caixas.at(-1)!
    if (y < r.top + 40) el.scrollTop -= 14
    if (y > r.bottom - 40) el.scrollTop += 14
    mirar(coluna, Math.floor((y - r.top + el.scrollTop) / ALTURA))
    requestAnimationFrame(quadro)
  })
}

function pegarComTeclado(mao: Mao, id: string, evento: KeyboardEvent) {
  if (mao.alvo.current || (evento.key !== ' ' && evento.key !== 'Enter')) return
  evento.preventDefault()
  evento.stopPropagation() // senão esta mesma tecla já soltaria o cartão
  const { mirar, terminar, signal } = pegar(mao, id, 'teclado')

  function andar(colunas: number, linhas: number) {
    const { coluna, indice } = mao.alvo.current!
    mirar(COLUNAS[limitar(COLUNAS.indexOf(coluna) + colunas, COLUNAS.length - 1)], indice + linhas)
    const alvo = mao.alvo.current!
    const el = lista(alvo.coluna)
    const topo = alvo.indice * ALTURA
    if (topo < el.scrollTop) el.scrollTop = topo
    if (topo + ALTURA > el.scrollTop + el.clientHeight) el.scrollTop = topo + ALTURA - el.clientHeight
  }
  const teclas: Record<string, () => void> = {
    ArrowUp: () => andar(0, -1),
    ArrowDown: () => andar(0, 1),
    ArrowLeft: () => andar(-1, 0),
    ArrowRight: () => andar(1, 0),
    ' ': () => terminar(true),
    Enter: () => terminar(true),
    Escape: () => terminar(false),
  }
  addEventListener('pointerdown', () => terminar(false), { signal })
  addEventListener(
    'keydown',
    (e) => {
      if (e.key === 'Tab') return terminar(false)
      const fazer = teclas[e.key]
      if (!fazer) return
      e.preventDefault()
      if (!e.repeat || e.key.startsWith('Arrow')) fazer()
    },
    { signal },
  )
}

export function useArrasto(loja: Loja) {
  const [visivel, mostrar] = useState<Alvo | null>(null)
  const alvo = useRef<Alvo | null>(null) // a mão lê daqui, sem esperar o React renderizar
  const fantasma = useRef<HTMLDivElement>(null)
  return {
    alvo: visivel,
    fantasma,
    aoPegar: (id: string, evento: PointerEvent) => pegarComPonteiro({ loja, alvo, mostrar, fantasma }, id, evento),
    aoTeclar: (id: string, evento: KeyboardEvent) => pegarComTeclado({ loja, alvo, mostrar, fantasma }, id, evento),
  }
}
```

Siga a ordem de leitura:

1. **`pegar`** é o miolo. O mouse e o teclado chamam a mesma função, então as regras não se repetem.
2. **`AbortController`** tira todos os ouvintes com uma chamada. Esquecer um deles deixaria um cartão fantasma preso ao mouse.
3. **`requestAnimationFrame`** chama `quadro` antes de cada pintura. Um mouse de jogo avisa mil vezes por segundo, e trabalhar em todas seria desperdício.
4. **Rolagem nas bordas.** Perto do topo ou do pé, a coluna anda sozinha.

## A tela inteira

```tsx src/ui/Quadro.tsx
import { useEffect } from 'react'
import { COLUNAS } from '../dominio/quadro.ts'
import { Coluna } from './Coluna.tsx'
import { useAvisos, useLoja, useResumo } from './contexto.ts'
import { useArrasto } from './useArrasto.ts'

export function Quadro() {
  const loja = useLoja()
  const avisos = useAvisos()
  const { anotando, pendentes, desfazer, refazer } = useResumo()
  const { alvo, fantasma, aoPegar, aoTeclar } = useArrasto(loja)

  useEffect(() => {
    const atalho = (e: KeyboardEvent) => {
      if (!(e.ctrlKey || e.metaKey) || e.key.toLowerCase() !== 'z' || e.target instanceof HTMLInputElement) return
      e.preventDefault()
      if (e.shiftKey) loja.refazer()
      else loja.desfazer()
    }
    addEventListener('keydown', atalho)
    return () => removeEventListener('keydown', atalho)
  }, [loja])

  return (
    <>
      <header>
        <h1>Quadro de obras</h1>
        <button disabled={!desfazer} onClick={loja.desfazer}>Desfazer</button>
        <button disabled={!refazer} onClick={loja.refazer}>Refazer</button>
        <output>{anotando ? 'Guardando…' : pendentes === 0 ? 'Tudo salvo' : `${pendentes} para enviar`}</output>
      </header>
      <main>
        {COLUNAS.map((nome) => (
          <Coluna
            key={nome}
            nome={nome}
            noAr={alvo?.id ?? null}
            vaga={alvo?.coluna === nome ? alvo.indice : null}
            aoPegar={aoPegar}
            aoTeclar={aoTeclar}
          />
        ))}
      </main>
      <p id="ajuda" className="so-leitor">Espaço pega e solta, as setas escolhem o lugar e Esc desiste.</p>
      <p className="so-leitor" aria-live="assertive">
        {alvo?.modo === 'teclado' && `${alvo.coluna}, posição ${alvo.indice + 1}`}
      </p>
      {alvo?.modo === 'ponteiro' && (
        <div ref={fantasma} className="cartao fantasma">{loja.cartao(alvo.id).titulo}</div>
      )}
      <aside role="status">
        {avisos.map((aviso, i) => (
          <p key={i}>
            {aviso.texto}{' '}
            {aviso.tentar && <button onClick={() => (aviso.tentar!(), loja.fecharAviso(aviso))}>Usar a minha</button>}
            <button onClick={() => loja.fecharAviso(aviso)}>Fechar</button>
          </p>
        ))}
      </aside>
    </>
  )
}
```

## Sem mouse

| Tecla | O que faz |
| --- | --- |
| Espaço ou Enter | Pega e solta |
| Setas | Mudam a posição e a coluna |
| Esc ou Tab | Desiste, e o cartão volta |
| Ctrl+Z e Ctrl+Shift+Z | Desfaz e refaz |

O parágrafo com `aria-live` é invisível na tela e **falado** pelo leitor: “executar, posição 3”. Ao soltar, o foco volta para o mesmo cartão, que agora está em outra coluna.

> [!nao] Guardar x e y no estado
>
> `setPosicao({ x, y })` a cada movimento faz o React comparar a árvore dezenas de vezes por segundo para mudar um `translate`. Foi o que a versão ingênua fez, e [os números](/conceitos/quadro-de-obras-em-react-desempenho-e-entrega) mostram o preço.

> [!atencao] Só a alça bloqueia a rolagem
>
> O `touch-action: none` diz ao celular “este toque é meu”. Se ele estivesse no cartão inteiro, ninguém conseguiria rolar a lista com o dedo. Por isso o arrasto começa pelos pontinhos.
