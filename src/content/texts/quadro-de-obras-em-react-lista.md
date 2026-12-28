> [!definicao]
>
> **Virtualizar** é colocar no HTML só o que aparece. As dez mil linhas existem na memória, como dados. Na página existem umas **oitenta**, trocadas conforme a pessoa rola.

> [!analogia] O teatro de bonecos
>
> A história tem cem personagens, mas o palco é pequeno. O bonequeiro segura **os três que aparecem na cena** e deixa os outros na mala. Quando a cena muda, ele troca de boneco. A plateia jura que o castelo está cheio.

```animacao
teatro-de-bonecos-react
```

## A ligação com a loja

```ts src/ui/contexto.ts
import { createContext, use, useSyncExternalStore } from 'react'
import type { Loja } from '../aplicacao/loja.ts'
import type { Coluna } from '../dominio/quadro.ts'

export const LojaContexto = createContext<Loja | null>(null)

export function useLoja(): Loja {
  const loja = use(LojaContexto)
  if (!loja) throw new Error('Falta o LojaContexto em volta deste componente')
  return loja
}

/** Renderiza de novo só quando `assunto` é tocado e o valor lido é outro. */
function useAssunto<T>(assunto: string, ler: (loja: Loja) => T): T {
  const loja = useLoja()
  return useSyncExternalStore((avisa) => loja.assinar(assunto, avisa), () => ler(loja))
}

export const useColuna = (coluna: Coluna) => useAssunto(coluna, (loja) => loja.coluna(coluna))
export const useCartao = (id: string) => useAssunto(id, (loja) => loja.cartao(id))
export const useResumo = () => useAssunto('resumo', (loja) => loja.resumo())
export const useAvisos = () => useAssunto('avisos', (loja) => loja.avisos())
```

O [`useSyncExternalStore`](/conceitos/use-sync-external-store) recebe duas funções: como assinar e como ler. Quando o assunto é tocado, o React lê de novo. Se o valor for o mesmo de antes, ele **não renderiza**.

O contexto aqui carrega a loja, que nunca muda. Por isso ele não provoca o problema clássico de renderizar todo mundo.

## A janela

Com altura fixa, achar a primeira linha visível é uma divisão:

```ts src/ui/useJanela.ts
import { useEffect, useRef, useState } from 'react'

export const ALTURA = 64 // px de cada cartão, com o espaço embaixo. O CSS usa o mesmo número
const FOLGA = 4

/** Diz quais posições de uma lista longa cabem na tela agora. */
export function useJanela(total: number) {
  const caixa = useRef<HTMLUListElement>(null)
  const [primeiro, setPrimeiro] = useState(0)
  const [cabem, setCabem] = useState(12)

  useEffect(() => {
    const lista = caixa.current!
    const medir = new ResizeObserver(() => setCabem(Math.ceil(lista.clientHeight / ALTURA) + 1))
    medir.observe(lista)
    return () => medir.disconnect()
  }, [])

  return {
    caixa,
    // Rolar dez pixels não muda o número, e o React ignora um estado igual ao anterior.
    aoRolar: () => setPrimeiro(Math.floor(caixa.current!.scrollTop / ALTURA)),
    de: Math.max(0, Math.min(primeiro, total - cabem) - FOLGA),
    ate: Math.min(total, primeiro + cabem + FOLGA),
  }
}
```

`setPrimeiro` roda a cada evento de rolagem, mas o número só muda a cada 64 pixels. Estado igual, nenhuma renderização.

## A coluna

```tsx src/ui/Coluna.tsx
import type { ComponentProps } from 'react'
import type { Coluna as Nome } from '../dominio/quadro.ts'
import { Cartao } from './Cartao.tsx'
import { useColuna } from './contexto.ts'
import { ALTURA, useJanela } from './useJanela.ts'

type Props = Omit<ComponentProps<typeof Cartao>, 'id'> & {
  nome: Nome
  /** O cartão que está no ar: some da lista enquanto alguém o segura. */
  noAr: string | null
  /** Onde abrir a vaga, se o cartão está sobre esta coluna. */
  vaga: number | null
}

export function Coluna({ nome, noAr, vaga, ...acoes }: Props) {
  const ids = useColuna(nome)
  const lista = noAr ? ids.filter((id) => id !== noAr) : ids
  const { caixa, aoRolar, de, ate } = useJanela(lista.length)

  return (
    <section className="coluna" aria-labelledby={`titulo-${nome}`}>
      <h2 id={`titulo-${nome}`}>
        {nome} <small>{lista.length.toLocaleString('pt-BR')}</small>
      </h2>
      <ul ref={caixa} id={`lista-${nome}`} onScroll={aoRolar}>
        {/* Uma caixa vazia do tamanho da lista inteira, para a barra de rolagem não mentir. */}
        <li aria-hidden="true" style={{ height: (lista.length + (vaga === null ? 0 : 1)) * ALTURA }} />
        {lista.slice(de, ate).map((id, i) => {
          const posicao = de + i
          const linha = vaga !== null && posicao >= vaga ? posicao + 1 : posicao
          return (
            <li
              key={id}
              className="linha"
              aria-setsize={lista.length}
              aria-posinset={posicao + 1}
              style={{ translate: `0 ${linha * ALTURA}px` }}
            >
              <Cartao id={id} {...acoes} />
            </li>
          )
        })}
      </ul>
    </section>
  )
}
```

- **A primeira `<li>`** é a caixa vazia. Ela empurra a barra de rolagem para o tamanho certo.
- **`translate`** põe cada cartão no lugar. O navegador move a imagem pronta, sem refazer o desenho.
- **`aria-setsize` e `aria-posinset`** contam ao leitor de tela que são dois mil cartões, porque no HTML ele só vê vinte.
- **`vaga`** abre um espaço para o cartão que está no ar. O [próximo artigo](/conceitos/quadro-de-obras-em-react-arrastar) usa isso.

## O cartão

```tsx src/ui/Cartao.tsx
import { useState, type KeyboardEvent, type PointerEvent } from 'react'
import { useCartao, useLoja } from './contexto.ts'

type Props = {
  id: string
  aoPegar: (id: string, evento: PointerEvent) => void
  aoTeclar: (id: string, evento: KeyboardEvent) => void
}

export function Cartao({ id, aoPegar, aoTeclar }: Props) {
  const loja = useLoja()
  const { titulo } = useCartao(id)
  const [rascunho, setRascunho] = useState<{ visto: string; texto: string } | null>(null)

  const guardar = () => {
    if (rascunho?.texto.trim()) loja.renomear(id, rascunho.visto, rascunho.texto)
    setRascunho(null)
  }
  return (
    <article className="cartao">
      <button
        id={`pega-${id}`}
        aria-label={`Mover ${titulo}`}
        aria-describedby="ajuda"
        onPointerDown={(e) => aoPegar(id, e)}
        onKeyDown={(e) => aoTeclar(id, e)}
      >
        ⠿
      </button>
      <input
        aria-label="Nome do serviço"
        maxLength={120}
        value={rascunho?.texto ?? titulo}
        onChange={(e) => setRascunho({ visto: rascunho?.visto ?? titulo, texto: e.target.value })}
        onBlur={guardar}
        onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
      />
    </article>
  )
}
```

O `rascunho` guarda o nome **que a pessoa viu** ao começar a digitar. Se alguém mudar o cartão nesse meio tempo, o servidor percebe, e o aviso de conflito aparece em vez de um texto apagar o outro.

```css src/ui/quadro.css
:root { color-scheme: light dark; font-family: system-ui, sans-serif; --linha: light-dark(#d8dbe2, #353a46); --papel: light-dark(#fff, #1d212b) }
* { box-sizing: border-box }
body { margin: 0; background: light-dark(#f2f3f6, #12151c) }
#raiz { height: 100dvh; display: grid; grid-template-rows: auto 1fr }
header { display: flex; gap: .5rem; align-items: center; padding: .75rem 1rem }
h1 { font-size: 1.1rem; margin: 0 auto 0 0 }
main { display: grid; grid-template-columns: repeat(5, minmax(220px, 1fr)); gap: .75rem; padding: 0 1rem 1rem; overflow-x: auto; min-height: 0 }
.coluna { display: grid; grid-template-rows: auto 1fr; min-height: 0 }
h2 { font-size: .9rem; text-transform: capitalize }
/* contain: o que muda dentro da coluna não obriga o navegador a refazer a página */
ul { position: relative; margin: 0; padding: 0; list-style: none; overflow-y: auto; contain: strict; overflow-anchor: none }
.linha { position: absolute; inset: 0 0 auto; height: 64px; padding-bottom: 8px }
.cartao { display: flex; height: 56px; background: var(--papel); border: 1px solid var(--linha); border-radius: 8px }
.cartao :is(button, input) { border: 0; background: none; font: inherit; font-size: .85rem; color: inherit; min-width: 0 }
.cartao input { flex: 1 }
/* só a alça bloqueia o gesto de rolar: no celular, o resto do cartão ainda rola a lista */
.cartao button { width: 36px; cursor: grab; touch-action: none; user-select: none }
.fantasma { position: fixed; top: -20px; left: -18px; width: 220px; padding: 1rem; pointer-events: none; will-change: translate; box-shadow: 0 8px 24px #0005 }
aside { position: fixed; right: 1rem; bottom: 1rem; max-width: 22rem }
aside p { background: var(--papel); border: 1px solid var(--linha); border-radius: 8px; padding: .75rem }
.so-leitor { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%) }
@media (prefers-reduced-motion: no-preference) { .linha { transition: translate .15s } }
```

O `contain: strict` avisa o navegador que nada dentro da coluna afeta o lado de fora, e ele recalcula menos coisa.

> [!nao] Usar o índice como key
>
> Ao rolar, a linha 5 passa a mostrar outro cartão. Com `key={i}`, o React reaproveitaria o campo de texto do cartão errado, com o rascunho dentro. A chave é o id.

> [!atencao] Quando usar uma biblioteca
>
> Este gancho tem 26 linhas porque a altura é **fixa**. Se os cartões crescem com o texto, use o [TanStack Virtual](/conceitos/listas-virtualizadas-no-react), que mede cada um. E a busca do navegador, o Ctrl+F, não acha o que está fora da janela: ofereça um campo de busca seu.
