> [!definicao]
>
> Um **analisador** (*parser*) lê um texto e descobre a sua estrutura. O nosso recebe `A1+B1*2` e devolve duas coisas: uma função que faz a conta e a lista de células que ela lê.

> [!analogia] As peças de montar
>
> A caixa chega com as peças misturadas e um manual. Primeiro você **separa por tipo**: rodas, blocos, eixos. Depois monta de dentro para fora: a roda entra no eixo, o eixo entra no carro. Pronto, o carrinho anda sozinho, e ninguém abre o manual de novo para brincar.

```animacao
pecas-de-montar-javascript
```

## Dois passos

**Do texto à função**

```fluxo
Texto: A1+B1*2
Pedaços: A1, +, B1, *, 2
Força: * vale 4 e + vale 3, então B1*2 fecha primeiro
Função: some A1 com (B1 vezes 2)
Leituras: A1 e B1
```

## O arquivo inteiro

É o mais longo do projeto. Leia de baixo para cima: `separar`, `atomo`, `expressao`.

```js src/dominio/formula.js
import { lerNome } from './endereco.js'

export class Erro {
  constructor(codigo) {
    this.codigo = codigo
  }
}
export const VALOR = new Erro('#VALOR!')
export const DIVISAO = new Erro('#DIV/0!')
export const NUMERO = new Erro('#NÚM!')
export const CICLO = new Erro('#CICLO!')
export const FORMULA = new Erro('#FÓRMULA!')

const PEDACO = /\s*(?:(\d+(?:,\d+)?)|"((?:[^"]|"")*)"|([\p{L}]+)(?=\()|(\$?[A-Z]\$?\d+)|(<>|<=|>=|[-+*/^&=<>();:]))/uy
const FORCA = { '=': 1, '<>': 1, '<': 1, '>': 1, '<=': 1, '>=': 1, '&': 2, '+': 3, '-': 3, '*': 4, '/': 4, '^': 5 }

const CONTAS = {
  '+': (a, b) => a + b,
  '-': (a, b) => a - b,
  '*': (a, b) => a * b,
  '/': (a, b) => (b === 0 ? DIVISAO : a / b),
  '^': (a, b) => a ** b,
}
const COMPARACOES = {
  '=': (a, b) => a === b,
  '<>': (a, b) => a !== b,
  '<': (a, b) => a < b,
  '>': (a, b) => a > b,
  '<=': (a, b) => a <= b,
  '>=': (a, b) => a >= b,
}
const RESUMOS = {
  SOMA: (r) => r.soma,
  CONTAR: (r) => r.conta,
  MÉDIA: (r) => (r.conta ? r.soma / r.conta : DIVISAO),
  MÍNIMO: (r) => (r.conta ? r.menor : 0),
  MÁXIMO: (r) => (r.conta ? r.maior : 0),
}

const numero = (v) => (v === undefined ? 0 : typeof v === 'string' ? VALOR : v)

function conta(fazer, a, b) {
  return (folha) => {
    const x = numero(a(folha))
    if (x instanceof Erro) return x
    const y = numero(b(folha))
    if (y instanceof Erro) return y
    const r = fazer(x, y)
    return r instanceof Erro || Number.isFinite(r) ? r : NUMERO
  }
}

function comparacao(fazer, a, b) {
  return (folha) => {
    const x = a(folha) ?? 0
    const y = b(folha) ?? 0
    if (x instanceof Erro) return x
    if (y instanceof Erro) return y
    return Number(typeof x === typeof y ? fazer(x, y) : fazer(typeof x, typeof y))
  }
}

function juntar(a, b) {
  const texto = (v) => (v === undefined ? '' : typeof v === 'number' ? String(v).replace('.', ',') : v)
  return (folha) => {
    const x = texto(a(folha))
    const y = texto(b(folha))
    return x instanceof Erro ? x : y instanceof Erro ? y : x + y
  }
}

/** Junta faixas e valores soltos num resumo só. */
function resumir(partes, escolher) {
  return (folha) => {
    const total = { soma: 0, conta: 0, menor: Infinity, maior: -Infinity }
    for (const parte of partes) {
      let r
      if (parte.faixa) r = folha.resumo(parte.faixa)
      else {
        const v = parte(folha)
        if (v === undefined) continue
        r = typeof v === 'number' ? { soma: v, conta: 1, menor: v, maior: v } : { erro: v instanceof Erro ? v : VALOR }
      }
      if (r.erro) return r.erro
      total.soma += r.soma
      total.conta += r.conta
      total.menor = Math.min(total.menor, r.menor)
      total.maior = Math.max(total.maior, r.maior)
    }
    return escolher(total)
  }
}

/** Texto da fórmula, sem o '=', vira uma função pronta e a lista do que ela lê. */
export function compilar(texto) {
  const celulas = new Set()
  const faixas = new Map()
  const pedacos = separar(texto)
  let i = 0
  let fundo = 0

  const olhar = (sinal) => pedacos[i]?.sinal === sinal
  const exigir = (sinal) => {
    if (!olhar(sinal)) throw new SyntaxError(`Faltou ${sinal}`)
    i++
  }

  function expressao(forcaMinima) {
    if (++fundo > 100) throw new SyntaxError('Parênteses demais')
    let esquerda = atomo()
    while (FORCA[pedacos[i]?.sinal] >= forcaMinima) {
      const { sinal } = pedacos[i++]
      const direita = expressao(FORCA[sinal] + 1)
      if (sinal === '&') esquerda = juntar(esquerda, direita)
      else if (sinal in CONTAS) esquerda = conta(CONTAS[sinal], esquerda, direita)
      else esquerda = comparacao(COMPARACOES[sinal], esquerda, direita)
    }
    fundo--
    return esquerda
  }

  function atomo() {
    const p = pedacos[i++]
    if (p?.valor !== undefined) return () => p.valor
    if (p?.funcao) return chamada(p.funcao)
    if (p?.sinal === '-') return conta(CONTAS['-'], () => 0, atomo())
    if (p?.sinal === '(') {
      const dentro = expressao(1)
      exigir(')')
      return dentro
    }
    if (p?.celula === undefined) throw new SyntaxError('Faltou um valor')
    celulas.add(p.celula)
    return (folha) => folha.valor(p.celula)
  }

  function argumento() {
    const [de, sinal, ate] = pedacos.slice(i, i + 3)
    if (de?.celula === undefined || sinal?.sinal !== ':' || ate?.celula === undefined) return expressao(1)
    i += 3
    const chave = `${de.celula}:${ate.celula}`
    faixas.set(chave, { de: de.celula, ate: ate.celula })
    return { faixa: chave }
  }

  function chamada(nome) {
    const partes = []
    exigir('(')
    do partes.push(argumento())
    while (olhar(';') && ++i)
    exigir(')')
    if (RESUMOS[nome]) return resumir(partes, RESUMOS[nome])
    if (nome !== 'SE' || partes.length !== 3 || partes.some((p) => p.faixa)) throw new SyntaxError(`${nome} não existe`)
    const [pergunta, sim, nao] = partes
    return (folha) => {
      const v = numero(pergunta(folha))
      return v instanceof Erro ? v : v ? sim(folha) : nao(folha)
    }
  }

  const calcular = expressao(1)
  if (i < pedacos.length) throw new SyntaxError('Sobrou texto no fim')
  return { calcular, celulas, faixas }
}

function separar(texto) {
  const pedacos = []
  let fim = 0
  const inteiro = texto.trimEnd()
  while (fim < inteiro.length) {
    PEDACO.lastIndex = fim
    const m = PEDACO.exec(inteiro)
    if (!m) throw new SyntaxError(`Não entendi a partir de ${inteiro.slice(fim, fim + 10)}`)
    fim = PEDACO.lastIndex
    if (m[1]) pedacos.push({ valor: Number(m[1].replace(',', '.')) })
    else if (m[2] !== undefined) pedacos.push({ valor: m[2].replaceAll('""', '"') })
    else if (m[3]) pedacos.push({ funcao: m[3] })
    else if (m[4]) pedacos.push({ celula: lerNome(m[4]) })
    else pedacos.push({ sinal: m[5] })
  }
  return pedacos
}
```

## A ordem das contas

A função `expressao` lê um valor e pergunta: “o próximo sinal é **forte o bastante** para mim?”

- Em `2+3*4`, o `+` chama `expressao(4)` para ler o lado direito. O `*` tem força 4, passa, e leva o `3` com ele.
- Em `10-3-2`, o primeiro `-` também chama `expressao(4)`. O segundo `-` tem força 3, não passa, e a conta fecha: `(10-3)-2`.

Essa técnica se chama *Pratt parser*. Um único laço e uma tabela de forças resolvem todos os operadores. Para criar um novo, basta uma linha na tabela.

## A função pronta

Repare no que `conta` devolve: outra função, que **lembra** de `a`, `b` e `fazer`. Isso é uma [closure](/conceitos/escopo-e-closures). A fórmula inteira vira uma função feita de funções:

```js exemplo.js
const { calcular, celulas } = compilar('A1+B1*2')
celulas // Set com os números de A1 e B1
calcular(folha) // a conta, sem reler o texto
```

Uma taxa que muda refaz cem mil fórmulas. Sem essa separação, seriam cem mil textos relidos.

## Erro também é valor

| Situação | Resultado |
| --- | --- |
| `=1/0` | `#DIV/0!` |
| `="a"+1` | `#VALOR!` |
| `=fetch("x")` | `#FÓRMULA!` |
| `=A1`, com erro em `A1` | O mesmo erro de `A1` |

`Erro` é um valor comum que cada conta confere e **passa adiante**. Lançar exceção também funcionaria, mas aqui o erro é esperado, e uma coluna inteira pode estar errada ao mesmo tempo.

O `SE` tem outro cuidado: ele chama só o lado escolhido. `=SE(B1=0; 0; A1/B1)` nunca divide por zero.

> [!nao] Confiar em qualquer texto
>
> Mil parênteses abertos fariam o leitor chamar a si mesmo até acabar a memória da pilha. O limite de cem níveis corta isso cedo. Todo leitor de texto que vem de fora precisa de um limite de profundidade, e a barra de fórmula ainda limita o tamanho.

> [!atencao] O que ele não lê
>
> Só há uma letra por coluna, as cinco funções de resumo e o `SE`. Não há `PROCV`, datas nem referência a outra aba. Funções novas de resumo entram em `RESUMOS`. As que recebem outro tipo de argumento pedem mais um caso em `chamada`.
