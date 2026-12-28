> [!definicao]
>
> **Virtualizar** é desenhar só o que está à vista. A barra de rolagem mostra o tamanho de cem mil linhas, e a página tem trinta.

> [!analogia] A janela do trem
>
> Pela janela você vê três árvores por vez, e a viagem inteira tem milhares. Imagine um teatro com o mesmo truque: a janela é fixa, e só **três árvores de papelão** passam. A que some à esquerda volta pela direita com outra pintura. Quem está sentado jura que viu a floresta.

```animacao
janela-do-trem-javascript
```

## O jeito ingênuo

A função `desenhar` da [versão ingênua](/conceitos/planilha-em-javascript-dependencias) escreve a tabela inteira com `innerHTML`. Com dez mil linhas, isso cria 270 mil elementos e os joga fora a cada tecla.

Há um segundo problema: um valor digitado entra na página como **código HTML**, o que é uma porta aberta para ataque. Na versão boa, todo texto entra por `textContent`.

No `estilo.css`, `contain: strict` avisa ao navegador que nada de dentro da rolagem muda o tamanho do que está fora. Ele deixa de conferir a página inteira a cada troca de texto.

## A grade

```js src/ui/grade.js
import { COLUNAS, LINHAS, letraDe } from '../dominio/endereco.js'

const ALTURA = 24
const LARGURA = 104
const MARGEM = 56 // onde ficam os números das linhas
const FOLGA = 12 // linhas prontas acima e abaixo da vista

const criar = (pai, classe, papel) => {
  const el = document.createElement('div')
  el.className = classe
  if (papel) el.setAttribute('role', papel)
  return pai.appendChild(el)
}

/** Desenha só o que está à vista e reaproveita sempre os mesmos elementos. */
export function criarGrade(caixa, { buscar, escolher }) {
  const letras = criar(caixa, 'letras', 'row')
  const rolagem = criar(caixa, 'rolagem', 'presentation')
  const chao = criar(rolagem, 'chao', 'presentation')
  chao.style.height = `${LINHAS * ALTURA}px`
  chao.style.width = `${MARGEM + COLUNAS * LARGURA}px`
  for (let c = 0; c < COLUNAS; c++) criar(letras, 'letra', 'columnheader').textContent = letraDe(c)
  caixa.setAttribute('aria-rowcount', LINHAS)
  caixa.setAttribute('aria-colcount', COLUNAS)

  let fileiras = []
  let colunas = 0
  let janela = null // último pedaço que o motor mandou
  let pedindo = false
  let velha = true
  let ativa = { linha: 0, coluna: 0 }
  let agendado = false

  function montar() {
    colunas = Math.min(COLUNAS, Math.ceil((rolagem.clientWidth - MARGEM) / LARGURA) + 1)
    const quantas = Math.ceil(rolagem.clientHeight / ALTURA) + 1
    chao.replaceChildren()
    fileiras = Array.from({ length: quantas }, () => {
      const el = criar(chao, 'fileira', 'row')
      return { el, linha: -1, celulas: Array.from({ length: colunas }, () => criar(el, 'celula', 'gridcell')) }
    })
    agendar()
  }

  function agendar() {
    if (agendado) return
    agendado = true
    requestAnimationFrame(desenhar)
  }

  const vista = () => ({
    primeira: Math.min(LINHAS - fileiras.length, Math.floor(rolagem.scrollTop / ALTURA)),
    coluna: Math.min(COLUNAS - colunas, Math.floor(rolagem.scrollLeft / LARGURA)),
  })

  function desenhar() {
    agendado = false
    const { primeira, coluna } = vista()
    letras.style.transform = `translateX(${MARGEM - rolagem.scrollLeft}px)`

    for (let l = primeira; l < primeira + fileiras.length; l++) {
      const fileira = fileiras[l % fileiras.length] // quem saiu por cima entra por baixo
      if (fileira.linha !== l) {
        fileira.linha = l
        fileira.el.style.transform = `translateY(${l * ALTURA}px)`
        fileira.el.setAttribute('aria-rowindex', l + 1)
        fileira.el.dataset.linha = l + 1
      }
      for (let i = 0; i < colunas; i++) pintar(fileira.celulas[(coluna + i) % colunas], l, coluna + i)
    }
    pedirSeFaltar()
  }

  function pintar(el, linha, coluna) {
    if (el.coluna !== coluna) {
      el.coluna = coluna
      el.style.transform = `translateX(${MARGEM + coluna * LARGURA}px)`
      el.setAttribute('aria-colindex', coluna + 1)
    }
    const texto = lerDaJanela(linha, coluna)
    if (el.texto !== texto) el.textContent = el.texto = texto
    const marcada = linha === ativa.linha && coluna === ativa.coluna
    if (el.marcada !== marcada) {
      el.marcada = marcada
      el.setAttribute('aria-selected', marcada)
      if (marcada) el.id = 'ativa'
      else el.removeAttribute('id')
    }
  }

  function lerDaJanela(linha, coluna) {
    if (!janela) return ''
    const l = linha - janela.linha
    const c = coluna - janela.coluna
    if (l < 0 || c < 0 || l >= janela.linhas || c >= janela.colunas) return ''
    return janela.textos[l * janela.colunas + c]
  }

  async function pedirSeFaltar() {
    const { primeira, coluna } = vista()
    const j = janela
    const cobre = j && primeira >= j.linha && primeira + fileiras.length <= j.linha + j.linhas && coluna === j.coluna && colunas === j.colunas
    if (pedindo || (cobre && !velha)) return // um pedido por vez
    pedindo = true
    velha = false
    const linha = Math.max(0, primeira - FOLGA)
    try {
      janela = await buscar({ linha, coluna, linhas: Math.min(LINHAS - linha, fileiras.length + 2 * FOLGA), colunas })
    } catch {} // o motor caiu; quando voltar, ele avisa que mudou
    pedindo = false
    agendar() // a pessoa pode ter rolado enquanto esperava
  }

  rolagem.addEventListener('scroll', agendar, { passive: true })
  new ResizeObserver(montar).observe(rolagem)

  rolagem.addEventListener('pointerdown', (e) => {
    const el = e.target.closest('.celula')
    if (el) mover(Number(el.parentElement.dataset.linha) - 1, el.coluna)
  })

  function mover(linha, coluna) {
    ativa = { linha: Math.max(0, Math.min(LINHAS - 1, linha)), coluna: Math.max(0, Math.min(COLUNAS - 1, coluna)) }
    const topo = ativa.linha * ALTURA
    const lado = ativa.coluna * LARGURA
    const largura = rolagem.clientWidth - MARGEM
    if (topo < rolagem.scrollTop) rolagem.scrollTop = topo
    if (topo + ALTURA > rolagem.scrollTop + rolagem.clientHeight) rolagem.scrollTop = topo + ALTURA - rolagem.clientHeight
    if (lado < rolagem.scrollLeft) rolagem.scrollLeft = lado
    if (lado + LARGURA > rolagem.scrollLeft + largura) rolagem.scrollLeft = lado + LARGURA - largura
    agendar()
    escolher(ativa)
  }

  return {
    mover,
    andar: (linhas, colunas) => mover(ativa.linha + linhas, ativa.coluna + colunas),
    paginas: () => fileiras.length - 2,
    atualizar() {
      velha = true
      pedirSeFaltar() // sem esperar o próximo quadro
    },
  }
}
```

O que olhar neste arquivo:

- **`fileiras[l % fileiras.length]`** é o truque do papelão. Com 28 fileiras, a linha 0 usa a fileira 0, e a linha 28 usa a mesma. Rolou uma linha, **uma** fileira troca de lugar.
- **`transform` em vez de `top`.** Mover com `transform` não obriga o navegador a recalcular a posição dos vizinhos.
- **`el.texto !== texto`.** Escrever na página custa caro; comparar dois textos, quase nada.
- **`agendar`** junta todos os avisos do mesmo quadro num desenho só.
- **`pedindo`** garante um pedido por vez ao motor. Numa rolagem rápida, os pedaços do meio do caminho nem são pedidos, porque ninguém os veria.

## Vazio por um instante

O texto mora no motor, em outra *thread*. A grade pede as linhas à vista e mais doze de cada lado. Rolando devagar, tudo já está em mãos. Num salto grande, as células aparecem **vazias por alguns milissegundos** e depois se enchem. A alternativa seria segurar a rolagem até a resposta chegar, e a mão sentiria o tranco.

## Quem não vê a tela

Com só 28 linhas na página, um leitor de tela anunciaria “tabela de 28 linhas”. Os atributos contam a verdade:

| Atributo | O que diz |
| --- | --- |
| `aria-rowcount` | A planilha tem 100.000 linhas |
| `aria-rowindex` | Esta é a linha 50.001 |
| `aria-activedescendant` | O foco está nesta célula |

O foco do teclado fica sempre na grade. Se cada célula recebesse foco, ele sumiria junto com a fileira reaproveitada.

> [!nao] Uma reação para cada evento de rolagem
>
> O navegador dispara muitos eventos de `scroll`, e cada um que lê e escreve na página pede um cálculo novo de posições. Anote que algo mudou e desenhe no próximo quadro, com `requestAnimationFrame`.

> [!atencao] O teto do navegador
>
> A altura de um elemento tem limite, que varia por navegador e fica na casa dos milhões de pixels. Cem mil linhas de 24 px somam 2,4 milhões e cabem. Com dez milhões de linhas, seria preciso uma barra de rolagem de mentira. E o “Localizar na página” do navegador só acha o que está desenhado.
