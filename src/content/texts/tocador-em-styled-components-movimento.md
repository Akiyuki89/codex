> [!definicao]
>
> Há dois tipos de mudança numa tela. As **raras**, como trocar de música, podem passar pelo React. As **constantes**, como o ponteiro, precisam de um atalho. O atalho é uma **variável CSS** escrita direto no elemento.

> [!analogia] O ponteiro do relógio
>
> O relógio da cozinha move o ponteiro a cada segundo. Ninguém **repinta a parede** por causa disso. O ponteiro é uma peça solta, feita para se mexer. Guardar os segundos no estado da tela inteira é chamar o pintor sessenta vezes por minuto.

```animacao
ponteiro-e-parede-styled
```

## O jeito que quase todo mundo escreve

```tsx
const Andou = styled.div<{ $porcento: number }>`
  width: ${(p) => p.$porcento}%;
`
```

Para cada valor diferente, a biblioteca calcula um CSS novo, cria uma **classe nova** e a coloca na página. Em desenvolvimento, ela avisa quando passa de 200 classes. Essas regras não são apagadas: em uma hora de música, são milhares.

## A barra

```tsx src/pecas/Barra.tsx
import { useEffect, useRef } from 'react'
import { styled } from 'styled-components'
import { foco, tema } from '../estilo/temas.ts'
import { relogio } from '../nucleo/fila.ts'

const Controle = styled.input.attrs({ type: 'range', min: 0, step: 1 })`
  appearance: none;
  width: 100%;
  height: 2.75rem;
  margin: 0;
  background: linear-gradient(${tema.cor.marca}, ${tema.cor.marca}) 0 50% / calc(var(--andou, 0) * 100%) 0.375rem no-repeat,
    linear-gradient(${tema.cor.linha}, ${tema.cor.linha}) 0 50% / 100% 0.375rem no-repeat;
  cursor: pointer;
  ${foco}

  &::-webkit-slider-thumb {
    appearance: none;
    width: 1rem;
    height: 1rem;
    border-radius: 50%;
    background: ${tema.cor.marca};
  }
  &::-moz-range-thumb {
    border: 0;
    background: ${tema.cor.marca};
  }
`
const Relogio = styled.output`
  color: ${tema.cor.suave};
  font-variant-numeric: tabular-nums;
`

type Props = { segundos: number; seguir: (avisar: (segundos: number) => void) => () => void; aoEscolher: (segundos: number) => void }

/** Anda sozinha: escreve no elemento, sem passar pelo React nem criar classe. */
export function Barra({ segundos, seguir, aoEscolher }: Props) {
  const barra = useRef<HTMLInputElement>(null)
  const tempo = useRef<HTMLOutputElement>(null)
  useEffect(
    () =>
      seguir((agora) => {
        const texto = relogio(agora)
        barra.current!.style.setProperty('--andou', String(agora / segundos))
        barra.current!.value = String(agora)
        if (tempo.current!.textContent === texto) return
        tempo.current!.textContent = texto
        barra.current!.setAttribute('aria-valuetext', `${texto} de ${relogio(segundos)}`)
      }),
    [seguir, segundos],
  )
  return (
    <div>
      <Controle ref={barra} aria-label="Posição na música" max={segundos} defaultValue={0} onInput={(e) => aoEscolher(e.currentTarget.valueAsNumber)} />
      <Relogio ref={tempo} aria-live="off">0:00</Relogio> <Relogio as="span">/ {relogio(segundos)}</Relogio>
    </div>
  )
}
```

O estilo é escrito uma vez, com `var(--andou, 0)` no lugar do número. Quem anda é só a variável.

- **`seguir`** entrega cada passo do ponteiro. A função mexe no elemento e pronto: nenhum `useState`, nenhum desenho.
- **O texto só muda quando muda.** O navegador avisa cerca de quatro vezes por segundo, e o relógio mostra segundos inteiros.
- **É um `<input type="range">` de verdade.** Setas do teclado, toque e leitor de tela já funcionam. O `aria-valuetext` faz o leitor dizer “1:05 de 3:20”, e não “65”.
- **`aria-live="off"`** cala o relógio. Um leitor de tela falando os segundos por cima da música seria insuportável.

## O som que move tudo

```ts src/navegador/som-do-navegador.ts
import type { Som } from '../nucleo/tocador.ts'

/** Atende a porta Som com o elemento <audio> do navegador. */
export function somDoNavegador(audio = new Audio()): Som {
  return {
    tocar(faixa, doComeco) {
      if (doComeco || !audio.src) audio.src = `/som/${faixa.id}.wav`
      return audio.play()
    },
    pausar: () => audio.pause(),
    irPara: (segundos) => void (audio.currentTime = segundos),
    quandoAndar: (avisar) => audio.addEventListener('timeupdate', () => avisar(audio.currentTime)),
    quandoAcabar: (avisar) => audio.addEventListener('ended', avisar),
  }
}
```

São as cinco promessas da porta `Som`, atendidas por um elemento `<audio>`.

## As animações

```ts src/estilo/movimento.ts
import { css, keyframes, type RuleSet } from 'styled-components'

/** Só entra em cena para quem não pediu menos movimento. */
export const comMovimento = (regras: RuleSet) => css`
  @media (prefers-reduced-motion: no-preference) {
    ${regras}
  }
`

export const pular = keyframes`
  from { transform: scaleY(0.25); }
  to { transform: scaleY(1); }
`

export const girar = keyframes`
  to { rotate: 1turn; }
`
```

```ts src/pecas/Capa.ts
import { styled, css } from 'styled-components'
import { comMovimento, girar } from '../estilo/movimento.ts'

/** O tom muda a cada música, então vai por variável: uma classe serve para todas. */
export const Capa = styled.div.attrs<{ $tom: number }>(({ $tom }) => ({ 'aria-hidden': true, style: { '--tom': $tom } as React.CSSProperties }))`
  width: 100%;
  aspect-ratio: 1;
  border-radius: 50%;
  background: radial-gradient(circle, #111 0 8%, oklch(75% 0.14 var(--tom)) 8% 30%, #111 30% 100%);

  ${comMovimento(css`
    animation: ${girar} 4s linear infinite paused;

    &[data-girando] {
      animation-play-state: running;
    }
  `)}
`
```

```tsx src/pecas/Compasso.tsx
import { styled, css } from 'styled-components'
import { comMovimento, pular } from '../estilo/movimento.ts'

const Barras = styled.span`
  display: inline-flex;
  align-items: end;
  gap: 2px;
  height: 1rem;

  i {
    width: 3px;
    height: 100%;
    background: currentcolor;
    transform: scaleY(0.6);
    transform-origin: bottom;
  }

  ${comMovimento(css`
    i {
      animation: ${pular} 400ms ease-in-out infinite alternate;
    }
    i:nth-of-type(2) { animation-delay: -150ms; }
    i:nth-of-type(3) { animation-delay: -290ms; }
  `)}
`

export const Compasso = () => (
  <Barras role="img" aria-label="tocando agora">
    <i /><i /><i />
  </Barras>
)
```

`comMovimento` embrulha a animação numa pergunta: “esta pessoa pediu menos movimento?”. O **padrão é parado**. Se um navegador não entender a pergunta, nada gira, que é o erro menos grave.

A capa usa duas técnicas diferentes para dois tipos de mudança:

| O que muda | Quantos valores | Como |
| --- | --- | --- |
| Girando ou parada | Dois | Atributo `data-girando` |
| O tom da capa | Um por música | Variável `--tom`, no `style` |

O disco **pausa** com `animation-play-state` em vez de perder a animação. Ao voltar, ele continua de onde estava, como um disco de verdade.

`keyframes` dá um nome único à animação. Duas peças podem chamar a sua de “pular” sem se atropelar.

> [!nao] Animar `width` ou `height`
>
> O compasso poderia subir e descer mudando a altura das barrinhas. Cada passo faria o navegador **recalcular posições**. `transform: scaleY()` estica o desenho pronto, e o resto da página nem percebe.

> [!atencao] Escrever no elemento não é proibido?
>
> É uma saída de emergência do React, e `ref` existe para isso. A regra para não se perder: o que a variável guarda **não pode ser usado** por mais ninguém no React. Se a tela precisar do valor para decidir algo, ele volta a ser estado.
