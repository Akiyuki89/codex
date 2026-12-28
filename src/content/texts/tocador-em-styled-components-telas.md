> [!definicao]
>
> Uma **peça** é como ela é. Uma **tela** diz onde ela fica. Quando a peça traz a própria margem, ela já chega sabendo em que página estava, e atrapalha na seguinte.

> [!analogia] A cadeira sem o pedaço do chão
>
> Quem compra uma cadeira leva a cadeira. Se ela viesse **grudada em um metro do piso da loja**, não caberia na sua cozinha. `margin-top: 24px` dentro de um botão é o piso da loja. Num único lugar fica ótimo.

```animacao
cadeira-sem-o-chao-styled
```

## A tela

```tsx src/telas/Tela.tsx
import { useSyncExternalStore } from 'react'
import { styled } from 'styled-components'
import { Global, tema, type Tema } from '../estilo/temas.ts'
import type { Repetir } from '../nucleo/fila.ts'
import type { Tocador } from '../nucleo/tocador.ts'
import { Barra } from '../pecas/Barra.tsx'
import { Botao, BotaoGrande } from '../pecas/Botao.ts'
import { Capa } from '../pecas/Capa.ts'
import { Icone } from '../pecas/Icone.tsx'
import { Pilha } from '../pecas/Pilha.ts'
import { Fila } from './Fila.tsx'
import { TrocaDeTema } from './TrocaDeTema.tsx'

/** Só a tela decide onde cada peça fica. */
const Pagina = styled.main`
  display: grid;
  gap: 2rem;
  max-width: 64rem;
  margin-inline: auto;
  padding: 1rem;

  @media (width >= 48rem) {
    grid-template-columns: 20rem 1fr;
    align-items: start;
  }
`
const Aparelho = styled(Pilha)`
  padding: 1.5rem;
  border-radius: ${tema.raio};
  background: ${tema.cor.placa};
  text-align: center;

  @media (width >= 48rem) {
    position: sticky;
    top: 1rem;
  }
`
const Titulo = styled.h1`
  margin: 0;
  font-size: 1.25rem;
`
const Controles = styled(Pilha)`
  justify-content: center;
`

const repetir: Record<Repetir, string> = { nao: 'Não repetir', tudo: 'Repetir a fila', uma: 'Repetir esta' }

export function Tela({ tocador, temaInicial }: { tocador: Tocador; temaInicial: Tema }) {
  const { fila, atual, tocando, aviso, ...estado } = useSyncExternalStore(tocador.assinar, tocador.ler, tocador.ler)
  const faixa = fila[atual]!
  return (
    <>
      <Global />
      <Pagina>
        <Aparelho as="section" aria-label="Tocador">
          <Capa $tom={faixa.tom} data-girando={tocando || undefined} />
          <Titulo>{faixa.titulo}</Titulo>
          <span>{faixa.artista}</span>
          <Barra segundos={faixa.segundos} seguir={tocador.seguirPonteiro} aoEscolher={tocador.irPara} />
          <Controles $linha $espaco="p">
            <Botao aria-label="Anterior" onClick={tocador.anterior}><Icone nome="anterior" /></Botao>
            <BotaoGrande $tipo="cheio" aria-label={tocando ? 'Pausar' : 'Tocar'} onClick={tocador.tocarOuPausar}><Icone nome={tocando ? 'pausar' : 'tocar'} /></BotaoGrande>
            <Botao aria-label="Próxima" onClick={tocador.proxima}><Icone nome="proxima" /></Botao>
          </Controles>
          <Botao onClick={tocador.trocarRepetir}>{repetir[estado.repetir]}</Botao>
          <span role="status">{aviso}</span>
        </Aparelho>
        <Pilha>
          <TrocaDeTema inicial={temaInicial} />
          <Fila faixas={fila} atual={atual} tocando={tocando} aoEscolher={tocador.escolher} />
        </Pilha>
      </Pagina>
    </>
  )
}
```

As quatro definições do topo são **a página**: colunas, largura máxima, o aparelho que fica preso ao rolar. Nenhuma delas é uma peça para reaproveitar, e por isso moram aqui.

`Aparelho` e `Controles` estendem a `Pilha`. O `as="section"` troca o elemento do HTML sem trocar o estilo.

Um teste lê os arquivos de `pecas/` e reprova quem tiver `margin` diferente de zero. Combinado sem conferência dura pouco.

## A fila

```tsx src/telas/Fila.tsx
import { memo } from 'react'
import { styled } from 'styled-components'
import { foco, tema } from '../estilo/temas.ts'
import { relogio, type Faixa } from '../nucleo/fila.ts'
import { Compasso } from '../pecas/Compasso.tsx'

/** Um componente estilizado para a lista toda, e não três por linha. */
const Lista = styled.ol`
  margin: 0;
  padding: 0;
  list-style: none;

  & > li {
    content-visibility: auto;
    contain-intrinsic-block-size: auto 3.5rem;
  }

  & > li > button {
    display: grid;
    grid-template-columns: 1fr auto auto;
    align-items: center;
    gap: 0.75rem;
    width: 100%;
    min-height: 3.5rem;
    padding: 0.25rem 0.75rem;
    border: 0;
    border-radius: ${tema.raio};
    background: transparent;
    color: inherit;
    font: inherit;
    text-align: start;
    cursor: pointer;
    ${foco}

    &[aria-current='true'] {
      background: ${tema.cor.placa};
      color: ${tema.cor.marca};
    }
  }

  small {
    display: block;
    color: ${tema.cor.suave};
  }
`

type Linha = { faixa: Faixa; indice: number; atual: boolean; tocando: boolean; aoEscolher: (indice: number) => void }

/** Com memo, trocar de música redesenha duas linhas, e não a fila inteira. */
const LinhaDaFaixa = memo(function LinhaDaFaixa({ faixa, indice, atual, tocando, aoEscolher }: Linha) {
  return (
    <li>
      <button type="button" aria-current={atual ? 'true' : undefined} onClick={() => aoEscolher(indice)}>
        <span>
          {faixa.titulo} <small>{faixa.artista}</small>
        </span>
        {tocando ? <Compasso /> : <span />}
        <span>{relogio(faixa.segundos)}</span>
      </button>
    </li>
  )
})

type Props = { faixas: readonly Faixa[]; atual: number; tocando: boolean; aoEscolher: (indice: number) => void }

export const Fila = ({ faixas, atual, tocando, aoEscolher }: Props) => (
  <Lista aria-label="Fila">
    {faixas.map((faixa, i) => (
      <LinhaDaFaixa key={faixa.id} faixa={faixa} indice={i} atual={i === atual} tocando={i === atual && tocando} aoEscolher={aoEscolher} />
    ))}
  </Lista>
)
```

Há duas escolhas de desempenho aqui.

**Um componente estilizado, e não três por linha.** A primeira versão tinha `Item`, `Linha` e `Artista`, cada um com `styled`. Mil músicas viravam **três mil** componentes a mais, todos fazendo a pergunta “qual é a minha classe?”. As linhas só existem dentro desta lista, então ela pode alcançá-las com `& > li > button`.

**`content-visibility: auto`** manda o navegador pular o que está longe da vista. `contain-intrinsic-block-size` reserva a altura, para a barra de rolagem não mentir.

## Por que o `memo` funciona

Trocar de música muda `atual` e redesenha `Fila`. As mil linhas recebem as props de novo:

| Linha | O que mudou nas props | Redesenha? |
| --- | --- | --- |
| A que tocava | `atual` virou `false` | Sim |
| A nova | `atual` virou `true` | Sim |
| As outras 998 | Nada | Não |

O detalhe que faz dar certo é `aoEscolher={tocador.escolher}`: é **a mesma função** em todos os desenhos. Com `aoEscolher={() => tocador.escolher(i)}` escrito em `Fila`, cada linha receberia uma função nova, e o `memo` não adiantaria nada.

O aviso “tocando” desce como `i === atual && tocando`, e não `tocando`. Do outro jeito, pausar mudaria as mil linhas.

> [!nao] Seletor de elemento em peça aberta
>
> `& small` é seguro na fila porque só ela decide o que há dentro. Num `Cartao` que recebe `children`, a mesma regra pintaria o `small` de qualquer pessoa que passasse por ali.

> [!atencao] Três por linha é sempre ruim?
>
> Não. Com vinte linhas ninguém nota, e três nomes claros são mais agradáveis de ler. A troca vale em listas longas e em páginas que o servidor monta muitas vezes. O [artigo de desempenho](/conceitos/tocador-em-styled-components-desempenho) tem os números.
