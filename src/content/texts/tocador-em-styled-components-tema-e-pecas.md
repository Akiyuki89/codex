> [!definicao]
>
> Um **tema** é o conjunto de cores com função: fundo, texto, marca. O `createTheme` pega esse conjunto e entrega um igual, com **nomes de variáveis CSS** no lugar das cores. As peças usam os nomes, e o navegador resolve a cor.

> [!analogia] O refletor com papel colorido
>
> No teatro, ninguém repinta o cenário entre as cenas. Alguém encaixa um **papel azul na frente da lâmpada**, e o palco inteiro fica azul no mesmo instante. A parede não foi avisada. `data-tema` é o papel, e as nossas peças são o cenário.

```animacao
refletor-colorido-styled
```

## As cores e o tema

```ts src/estilo/temas.ts
import { createGlobalStyle, createTheme, css } from 'styled-components'

/** As cores de cada tema, com os mesmos sete papéis. */
export const paletas = {
  claro: { fundo: '#f7f5f2', placa: '#ffffff', texto: '#1f1b24', suave: '#5f5868', linha: '#8c8594', marca: '#7a2e8e', sobreMarca: '#ffffff' },
  escuro: { fundo: '#141118', placa: '#211c28', texto: '#f3eef7', suave: '#b3a9bd', linha: '#766c82', marca: '#d99bea', sobreMarca: '#1c0f21' },
  vinil: { fundo: '#2b1d12', placa: '#3b2a1c', texto: '#fbeedd', suave: '#d3b797', linha: '#94775a', marca: '#ff9d45', sobreMarca: '#291500' },
}
type Cor = keyof typeof paletas.claro

export const temas = ['sistema', 'claro', 'escuro', 'vinil'] as const
export type Tema = (typeof temas)[number]
export const ehTema = (texto: string | undefined): texto is Tema => temas.includes(texto as Tema)

/** tema.cor.marca vale "var(--toca-cor-marca, #7a2e8e)": um nome, e não uma cor. */
export const tema = createTheme({ cor: paletas.claro, raio: '0.75rem' }, { prefix: 'toca' })

const pintar = (cores: Record<Cor, string>) =>
  Object.entries(cores).map(([nome, valor]) => `${tema.vars.cor[nome as Cor]}: ${valor};`).join(' ')

export const Global = createGlobalStyle`
  :root { color-scheme: light; ${pintar(paletas.claro)} ${tema.vars.raio}: ${tema.raw.raio}; }
  :root[data-tema='escuro'] { color-scheme: dark; ${pintar(paletas.escuro)} }
  :root[data-tema='vinil'] { color-scheme: dark; ${pintar(paletas.vinil)} }
  @media (prefers-color-scheme: dark) {
    :root[data-tema='sistema'] { color-scheme: dark; ${pintar(paletas.escuro)} }
  }

  *, ::before, ::after { box-sizing: border-box; }
  body { margin: 0; background: ${tema.cor.fundo}; color: ${tema.cor.texto}; font: 1rem/1.5 system-ui, sans-serif; }
`

export const foco = css`
  &:focus-visible {
    outline: 3px solid ${tema.cor.texto};
    outline-offset: 2px;
  }
`
```

O que `tema.cor.marca` guarda é um texto: `var(--toca-cor-marca, #7a2e8e)`. O valor depois da vírgula é a reserva, caso a variável não exista.

**O que acontece ao clicar em Escuro**

```fluxo
data-tema do html vira "escuro"
O bloco daquele tema passa a valer
As variáveis mudam de valor
O navegador repinta
O React não refaz nenhuma peça da página
```

O jeito mais comum é o `ThemeProvider` com `props.theme.cor`. Ele funciona, mas cada peça **recalcula** o estilo e ganha outra classe quando o tema muda. E ele não tem efeito em *Server Components*. Com variáveis, a mesma peça serve para os dois lados.

`raw` guarda os valores originais, e `vars` guarda só os nomes (`--toca-cor-marca`), para escrever as versões escuras sem digitar nome à mão.

## O botão de trocar

```tsx src/telas/TrocaDeTema.tsx
import { useState } from 'react'
import { temas, type Tema } from '../estilo/temas.ts'
import { Botao } from '../pecas/Botao.ts'
import { Pilha } from '../pecas/Pilha.ts'

const nomes: Record<Tema, string> = { sistema: 'Igual ao aparelho', claro: 'Claro', escuro: 'Escuro', vinil: 'Vinil' }

export function TrocaDeTema({ inicial }: { inicial: Tema }) {
  const [escolhido, escolher] = useState(inicial)
  function trocar(novo: Tema) {
    document.documentElement.dataset.tema = novo // é isto que pinta a página
    document.cookie = `tema=${novo}; path=/; max-age=31536000; samesite=lax`
    escolher(novo)
  }
  return (
    <Pilha $linha $espaco="p" role="group" aria-label="Tema">
      {temas.map((nome) => (
        <Botao key={nome} aria-pressed={nome === escolhido} onClick={() => trocar(nome)}>
          {nomes[nome]}
        </Botao>
      ))}
    </Pilha>
  )
}
```

O `useState` serve apenas para marcar o botão apertado. O biscoito (*cookie*) existe por causa do servidor: ele precisa saber o tema **antes** de montar a página, ou ela piscaria na cor errada.

## O botão e as variantes

```ts src/pecas/Botao.ts
import { styled, css } from 'styled-components'
import { foco, tema } from '../estilo/temas.ts'

const tipos = {
  cheio: css`
    background: ${tema.cor.marca};
    color: ${tema.cor.sobreMarca};
  `,
  discreto: css`
    background: transparent;
    color: inherit;

    &:hover {
      background: color-mix(in oklab, currentcolor 12%, transparent);
    }
  `,
}

export const Botao = styled.button.attrs({ type: 'button' })<{ $tipo?: keyof typeof tipos }>`
  display: inline-grid;
  place-items: center;
  min-width: 2.75rem;
  min-height: 2.75rem;
  padding: 0 0.75rem;
  border: 0;
  border-radius: 99rem;
  font: inherit;
  cursor: pointer;
  ${foco}
  ${({ $tipo = 'discreto' }) => tipos[$tipo]}

  &[aria-pressed='true'] {
    color: ${tema.cor.marca};
    text-decoration: underline;
    text-underline-offset: 0.3em;
  }
`

/** O mesmo botão, maior. Estender guarda o foco, o cursor e os tipos. */
export const BotaoGrande = styled(Botao)`
  min-width: 4rem;
  min-height: 4rem;
  font-size: 1.5rem;
`
```

- **`$tipo` com cifrão** é uma prop que o estilo usa e que **não** vai para o HTML. Sem o `$`, o React tentaria pôr `tipo="cheio"` no `<button>`.
- **`tipos` fica fora do componente.** Os dois blocos são montados uma vez. O TypeScript tira os nomes deles, e `$tipo="cheo"` não compila.
- **`aria-pressed`** diz ao leitor de tela que o botão está marcado. O estilo olha para o mesmo atributo.
- **`BotaoGrande`** muda três linhas e herda o resto, inclusive o anel de foco.

## Espaço é assunto de outra peça

```ts src/pecas/Pilha.ts
import { styled } from 'styled-components'

type Espaco = 'p' | 'm' | 'g'
const tamanhos: Record<Espaco, string> = { p: '0.5rem', m: '1rem', g: '2rem' }

/** Quem arruma o espaço entre as peças. As peças nunca têm margem própria. */
export const Pilha = styled.div<{ $espaco?: Espaco; $linha?: boolean }>`
  display: flex;
  flex-direction: ${({ $linha }) => ($linha ? 'row' : 'column')};
  align-items: ${({ $linha }) => ($linha ? 'center' : 'stretch')};
  gap: ${({ $espaco = 'm' }) => tamanhos[$espaco]};
`
```

```tsx src/pecas/Icone.tsx
const desenhos = {
  tocar: 'M7 4v16l13-8z',
  pausar: 'M6 4h4v16H6zM14 4h4v16h-4z',
  proxima: 'M5 4v16l10-8zM16 4h3v16h-3z',
  anterior: 'M19 4v16L9 12zM5 4h3v16H5z',
}

export const Icone = ({ nome }: { nome: keyof typeof desenhos }) => (
  <svg viewBox="0 0 24 24" width="1.25em" height="1.25em" fill="currentcolor" aria-hidden="true">
    <path d={desenhos[nome]} />
  </svg>
)
```

A `Pilha` separa o que está dentro dela. Assim o botão nunca precisa dizer quanto espaço quer em volta.

## Um tropeço de importação

Escrevemos primeiro `import styled from 'styled-components'`, como em quase todo exemplo. No navegador, tudo bem. No servidor, o Node.js respondeu:

```text
TypeError: Cannot read properties of undefined (reading 'attrs')
```

No Node.js, o pacote chega no formato antigo (CommonJS), e o “padrão” dele é a caixa inteira. `import { styled }`, com chaves, funciona nos dois lugares. Com Next.js ou Vite isso costuma vir resolvido.

> [!nao] Criar o componente dentro de outro
>
> `const Botao = styled.button` no meio da função da tela cria **um tipo novo a cada desenho**. O React joga fora o botão antigo, e o foco do teclado se perde. Declare sempre no topo do arquivo.

> [!atencao] E o contraste?
>
> Três temas com sete pares de texto e fundo são 21 combinações. Um teste calcula todas. Escolher cores no olho funciona até alguém usar o celular no sol.
