> [!definicao]
>
> Um **grafo** é um conjunto de pontos ligados por setas. Aqui, cada ponto é uma célula, e a seta diz “quando eu mudar, avise aquela”. Com o mapa das setas, mudar uma célula em um milhão refaz cinco fórmulas, e não duzentas mil.

> [!analogia] Vestir a criança no inverno
>
> A meia vem antes do sapato, e a camiseta vem antes do casaco. A luva pode ir a qualquer momento. Ninguém decora a ordem inteira: a cada passo, você veste **o que já não espera nada**. Se a meia esperasse o sapato e o sapato esperasse a meia, a criança ficaria descalça para sempre. Isso é o ciclo.

```animacao
meia-antes-do-sapato-javascript
```

## O jeito ingênuo

A primeira ideia é refazer tudo a cada tecla. Funciona, e a conta cresce com a planilha. Esta é a versão ingênua inteira, que também usaremos na medição:

```js medir/ingenua.js
import { COLUNAS, celula, colunaDe, lerNome, linhaDe, nomeDe } from '../src/dominio/endereco.js'
import { compilar } from '../src/dominio/formula.js'
import { preencherExemplo } from '../src/infra/exemplo.js'

// As mesmas fórmulas, do jeito que quase todo mundo escreve primeiro.
const linhas = Number(new URLSearchParams(location.search).get('linhas'))
const tabela = document.getElementById('tabela')
const celulas = {} // 'A1' → { texto }
let atual = 'A1'

function calcularTudo() {
  const prontos = new Map()
  const folha = {
    valor(c) {
      if (!prontos.has(c)) {
        const texto = celulas[nomeDe(c)]?.texto ?? ''
        const numero = Number(texto.replace(',', '.'))
        const v = texto.startsWith('=') ? compilar(texto.slice(1)).calcular(folha) : texto === '' ? undefined : Number.isNaN(numero) ? texto : numero
        prontos.set(c, v)
      }
      return prontos.get(c)
    },
    resumo(chave) {
      const [de, ate] = chave.split(':').map(Number)
      const lidos = []
      for (let c = colunaDe(de); c <= colunaDe(ate); c++) {
        for (let l = linhaDe(de); l <= linhaDe(ate); l++) lidos.push(folha.valor(celula(l, c)))
      }
      const soma = lidos.reduce((a, b) => a + (b ?? 0), 0)
      return { soma, conta: lidos.length, menor: 0, maior: 0 }
    },
  }
  return folha
}

function desenhar() {
  const folha = calcularTudo()
  let html = ''
  for (let l = 0; l < linhas; l++) {
    html += `<tr data-linha="${l + 1}">`
    for (let c = 0; c < COLUNAS; c++) {
      const v = folha.valor(celula(l, c)) ?? ''
      html += `<td aria-colindex="${c + 1}">${typeof v === 'number' ? v.toLocaleString('pt-BR') : v}</td>`
    }
    html += '</tr>'
  }
  tabela.innerHTML = html
}

document.getElementById('ir').addEventListener('submit', (e) => {
  e.preventDefault()
  atual = nomeDe(lerNome(document.getElementById('destino').value))
})
document.getElementById('barra').addEventListener('keydown', (e) => {
  if (e.key !== 'Enter') return
  celulas[atual] = { texto: e.target.value }
  desenhar()
})

preencherExemplo({ mudar: (pares) => pares.forEach(([c, texto]) => (celulas[nomeDe(c)] = { texto })) }, linhas)
desenhar()
```

## O grafo

```js src/dominio/grafo.js
import { colunaDe, linhaDe, celula } from './endereco.js'

const QUADRA = 256 // células seguidas da mesma coluna

/** Sabe quem lê quem. Os nós são células (números) e faixas (objetos). */
export function criarGrafo() {
  const leitores = new Map() // célula → fórmulas que a leem
  const faixas = new Map() // 'de:ate' → nó da faixa
  const quadras = new Map() // quadra → faixas que passam por ela

  function quadrasDe(faixa, fazer) {
    for (let col = faixa.colunaDe; col <= faixa.colunaAte; col++) {
      const fim = Math.floor(celula(faixa.linhaAte, col) / QUADRA)
      for (let q = Math.floor(celula(faixa.linhaDe, col) / QUADRA); q <= fim; q++) fazer(q)
    }
  }

  function abrirFaixa(chave, { de, ate }) {
    const [linhas, colunas] = [[linhaDe(de), linhaDe(ate)], [colunaDe(de), colunaDe(ate)]]
    const faixa = {
      chave,
      linhaDe: Math.min(...linhas),
      linhaAte: Math.max(...linhas),
      colunaDe: Math.min(...colunas),
      colunaAte: Math.max(...colunas),
      leitores: new Set(),
      resumo: null,
    }
    faixas.set(chave, faixa)
    quadrasDe(faixa, (q) => quadras.set(q, (quadras.get(q) ?? new Set()).add(faixa)))
    return faixa
  }

  function dependentes(no, fazer) {
    if (typeof no !== 'number') return no.leitores.forEach(fazer)
    leitores.get(no)?.forEach(fazer)
    const linha = linhaDe(no)
    const coluna = colunaDe(no)
    quadras.get(Math.floor(no / QUADRA))?.forEach((f) => {
      if (linha >= f.linhaDe && linha <= f.linhaAte && coluna >= f.colunaDe && coluna <= f.colunaAte) fazer(f)
    })
  }

  return {
    faixa: (chave) => faixas.get(chave),

    ligar(c, formula) {
      for (const lida of formula.celulas) leitores.set(lida, (leitores.get(lida) ?? new Set()).add(c))
      for (const [chave, pontas] of formula.faixas) (faixas.get(chave) ?? abrirFaixa(chave, pontas)).leitores.add(c)
    },

    desligar(c, formula) {
      for (const lida of formula.celulas) {
        leitores.get(lida).delete(c)
        if (leitores.get(lida).size === 0) leitores.delete(lida)
      }
      for (const chave of formula.faixas.keys()) {
        const faixa = faixas.get(chave)
        faixa.leitores.delete(c)
        if (faixa.leitores.size > 0) continue
        faixas.delete(chave)
        quadrasDe(faixa, (q) => quadras.get(q).delete(faixa))
      }
    },

    /**
     * Quem precisa ser refeito, na ordem certa. `formulas` são as fórmulas novas
     * e `valores`, as células que receberam um valor comum.
     */
    ordem(formulas, valores) {
      const faltam = new Map() // nó → quantos dos afetados ele ainda espera
      const visitar = []
      const incluir = (no) => {
        if (faltam.has(no)) return
        faltam.set(no, 0)
        visitar.push(no)
      }
      for (const c of formulas) incluir(c)
      for (const c of valores) dependentes(c, incluir)
      while (visitar.length > 0) {
        dependentes(visitar.pop(), (d) => {
          incluir(d)
          faltam.set(d, faltam.get(d) + 1)
        })
      }

      const prontos = []
      for (const [no, n] of faltam) if (n === 0) prontos.push(no)
      for (let i = 0; i < prontos.length; i++) {
        dependentes(prontos[i], (d) => {
          const n = faltam.get(d) - 1
          faltam.set(d, n)
          if (n === 0) prontos.push(d)
        })
      }
      // Quem nunca chegou a zero espera por si mesmo: é um ciclo.
      const presos = prontos.length === faltam.size ? [] : [...faltam].filter(([, n]) => n > 0).map(([no]) => no)
      return { prontos, presos }
    },
  }
}
```

## A ordem, passo a passo

O método `ordem` faz três voltas. Essa contagem se chama **algoritmo de Kahn**:

**Quem refazer, e quando**

```fluxo
Siga as setas a partir do que mudou e junte os afetados
Conte quantos afetados cada um ainda espera
Comece pelos que esperam zero
Terminou um: desconte 1 de quem dependia dele
Chegou a zero: entra na lista dos prontos
Sobrou alguém que nunca zerou: está preso num ciclo
```

Não há recursão. Uma coluna de saldo, em que cada linha soma a anterior, forma uma corrente de cem mil elos. Uma função que chamasse a si mesma para cada elo estouraria a pilha. Um laço com lista não tem esse limite.

## A faixa é um nó

`=SOMA(A1:A100000)` lê cem mil células. Cem mil setas por fórmula seria um desperdício, então a **faixa** entra no grafo como um ponto só:

- A célula mudou? O grafo procura faixas que passam por ali. Para não olhar todas, ele divide cada coluna em **quadras** de 256 células e guarda quem passa em cada quadra.
- Mil fórmulas usam a mesma faixa? A soma é feita **uma vez** e fica guardada em `resumo` até alguma célula de dentro mudar.

## O defeito que o acaso achou

Este teste digita três mil fórmulas sorteadas e compara, de tempos em tempos, com uma planilha montada do zero:

```js testes/regras.test.js
test('refazer só o necessário dá o mesmo resultado que refazer tudo', () => {
  let semente = 42
  const sorte = (n) => (semente = (semente * 48271) % 2147483647) % n
  const nome = () => 'ABCD'[sorte(4)] + (1 + sorte(12))
  const viva = criarPlanilha()
  const digitado = new Map()
  for (let i = 0; i < 3000; i++) {
    const [x, y] = [nome(), nome()]
    const texto = [String(sorte(9)), '', `=${x}+${y}`, '=SOMA(' + x + ':' + y + ')', `=SE(${x}>3;${y};1/0)`][sorte(5)]
    const c = lerNome(nome())
    viva.mudar([[c, texto]])
    digitado.set(c, texto)
    if (i % 50) continue
    const nova = criarPlanilha()
    nova.mudar([...digitado])
    for (const cada of digitado.keys()) assert.deepEqual(viva.valor(cada), nova.valor(cada), `passo ${i}`)
  }
})
```

Na primeira versão da planilha, ele falhou. Uma célula que **lia** um ciclo mostrava `#DIV/0!` ou `#CICLO!` conforme a ordem em que as coisas foram digitadas. A cura foi uma regra clara: quem lê um ciclo também mostra `#CICLO!`, sempre. É o `leCiclo` da planilha; sem ele, este teste para no passo 550. Nenhum exemplo escrito à mão tinha chegado lá.

> [!nao] Proibir o ciclo na digitação
>
> Recusar a fórmula parece mais limpo. Só que, ao colar um bloco, uma célula pode apontar para outra que ainda vai chegar. Aceite, avise e deixe a pessoa consertar. Quando o nó se desfaz, tudo volta sozinho.

> [!atencao] O que o grafo não acelera
>
> Mudar uma célula de `A1:H100000` ainda relê a faixa inteira, porque o resumo é jogado fora. São oitocentas mil leituras em cerca de 4 ms. Uma soma que só descontasse o valor antigo seria mais rápida, mas acumularia erros de arredondamento e não serviria para o `MÍNIMO`.
