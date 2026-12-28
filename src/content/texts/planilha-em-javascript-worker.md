> [!definicao]
>
> Um **Web Worker** é um programa que roda ao lado da página, em outra *thread*. Ele não enxerga a página. Os dois conversam por mensagens, como em `postMessage` e `onmessage`.

> [!analogia] O balcão da farmácia
>
> O atendente recebe a receita e passa pela **janelinha** ao farmacêutico, lá no fundo. Enquanto o remédio é preparado, ele atende o próximo. A receita leva um número, e o frasco volta com o mesmo número. Se o farmacêutico passar mal, outro assume e abre o livro de registros.

```animacao
janelinha-da-farmacia-javascript
```

## O lado de lá

Este arquivo monta as peças do motor. Ele importa quase tudo, e nenhuma regra mora nele:

```js src/infra/motor.worker.js
import { criarEditor } from '../aplicacao/editor.js'
import { criarPlanilha } from '../dominio/planilha.js'
import { abasPorBroadcast } from './abas-broadcast.js'
import { cadernoNoIndexedDB } from './caderno-indexeddb.js'
import { preencherExemplo } from './exemplo.js'

// Um dos dois arquivos que conhecem todas as peças: este monta o lado de cá da parede.
const linhas = Number(new URLSearchParams(location.search).get('linhas'))
const nome = `planilha-${linhas}`
const planilha = criarPlanilha()
const editor = criarEditor({
  planilha,
  caderno: cadernoNoIndexedDB(nome),
  abas: abasPorBroadcast(nome),
  aba: crypto.randomUUID(),
  avisos: {
    mudou: () => postMessage({ aviso: 'mudou' }),
    falhou: (motivo) => postMessage({ aviso: 'falhou', motivo }),
  },
})
preencherExemplo(planilha, linhas)
const aberto = editor.abrir().catch(() => postMessage({ aviso: 'falhou', motivo: 'Não consegui ler o que estava guardado.' }))

const PEDIDOS = ['digitar', 'desfazer', 'refazer', 'texto', 'janela']
onmessage = async ({ data: { id, pedido, dados } }) => {
  await aberto
  if (PEDIDOS.includes(pedido)) postMessage({ id, resposta: editor[pedido](dados) })
}
```

A lista `PEDIDOS` diz o que a página pode chamar. Sem ela, qualquer texto recebido viraria nome de função.

O exemplo é montado aqui dentro, com oito colunas de números e duas de fórmulas:

```js src/infra/exemplo.js
import { celula } from '../dominio/endereco.js'

/** Dez colunas de vendas: oito de números e duas de fórmulas, mais os totais ao lado. */
export function preencherExemplo(planilha, linhas) {
  const pares = []
  for (let l = 0; l < linhas; l++) {
    const n = l + 1
    for (let c = 0; c < 8; c++) pares.push([celula(l, c), String((l * 7 + c * 13) % 1000)])
    pares.push([celula(l, 8), `=B${n}*C${n}`], [celula(l, 9), `=I${n}*$L$1`])
  }
  const lado = ['0,1', `=SOMA(I1:I${linhas})`, `=SOMA(J1:J${linhas})`, `=MÉDIA(A1:H${linhas})`]
  ;['Taxa', 'Vendas', 'Imposto', 'Média'].forEach((t, l) => pares.push([celula(l, 10), t], [celula(l, 11), lado[l]]))
  planilha.mudar(pares)
}
```

## O lado de cá

```js src/infra/motor.js
/** Fala com o worker como se fosse uma função comum. Se ele quebrar, abre outro. */
export function abrirMotor(endereco, avisos) {
  const esperas = new Map()
  let ultimo = 0
  let quedas = 0
  let worker = ligar()

  function ligar() {
    const novo = new Worker(endereco, { type: 'module' })
    novo.onmessage = ({ data }) => {
      if (data.aviso) return avisos[data.aviso](data.motivo)
      quedas = 0
      esperas.get(data.id)?.resolve(data.resposta)
      esperas.delete(data.id)
    }
    novo.onerror = (e) => {
      e.preventDefault()
      novo.terminate()
      for (const espera of esperas.values()) espera.reject(new Error('O motor caiu'))
      esperas.clear()
      if (++quedas > 3) return avisos.falhou('A planilha não abre neste navegador.')
      worker = ligar()
      avisos.falhou('O motor caiu e foi religado. Confira a última mudança.')
      avisos.mudou()
    }
    return novo
  }

  return {
    pedir(pedido, dados) {
      const id = ++ultimo
      return new Promise((resolve, reject) => {
        esperas.set(id, { resolve, reject })
        worker.postMessage({ id, pedido, dados })
      })
    },
  }
}
```

Quem usa escreve `await motor.pedir('texto', celula)` e nem percebe que houve viagem. O `Map` de esperas liga cada resposta à promessa certa.

## Quando o motor quebra

**Do tombo à volta**

```fluxo
Um erro que ninguém tratou chega em onerror
O worker velho é encerrado, porque o estado dele é suspeito
Quem esperava resposta recebe um erro
Um worker novo abre e relê o que estava guardado
A tela pede de novo o pedaço à vista e mostra o aviso
```

Depois de três quedas seguidas sem nenhuma resposta, ele desiste e diz isso. Religar para sempre um programa que não abre só esquenta o computador.

## O teclado

```js src/ui/teclado.js
import { COLUNAS, LINHAS, celula, nomeDe } from '../dominio/endereco.js'

const SETAS = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1], Tab: [0, 1], Enter: [1, 0] }

/** Liga o teclado, a barra de fórmula e a grade ao motor. */
export function ligarTeclado({ caixa, barra, nome, grade, motor }) {
  let atual = 0
  let editando = false

  async function escolher({ linha, coluna }) {
    const minha = (atual = celula(linha, coluna))
    nome.textContent = nomeDe(minha)
    editando = false
    const texto = await motor.pedir('texto', minha)
    if (minha === atual && !editando) barra.value = texto // a resposta atrasada é jogada fora
  }

  function editar(texto) {
    editando = true
    if (texto !== undefined) barra.value = texto
    barra.focus()
  }

  function confirmar() {
    if (editando) motor.pedir('digitar', [[atual, barra.value.trim()]])
    editando = false
    caixa.focus()
  }

  caixa.addEventListener('keydown', (e) => {
    const seta = SETAS[e.key]
    const comando = e.ctrlKey || e.metaKey
    if (comando && e.key === 'z') motor.pedir('desfazer').then(reler)
    else if (comando && e.key === 'y') motor.pedir('refazer').then(reler)
    else if (e.key === 'F2') editar()
    else if (e.key === 'Delete') motor.pedir('digitar', [[atual, '']]).then(reler)
    else if (e.key === 'PageDown' || e.key === 'PageUp') grade.andar(e.key === 'PageUp' ? -grade.paginas() : grade.paginas(), 0)
    else if (seta && e.key !== 'Tab') grade.andar(...seta)
    else if (e.key.length === 1 && !comando) editar(e.key)
    else return
    e.preventDefault()
  })

  async function reler() {
    if (!editando) barra.value = await motor.pedir('texto', atual)
  }

  barra.addEventListener('input', () => (editando = true))
  barra.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      editando = false
      caixa.focus()
      reler()
    } else if (e.key === 'Enter' || e.key === 'Tab') {
      e.preventDefault()
      confirmar()
      grade.andar(...SETAS[e.key])
    }
  })

  // Um pedaço copiado de outra planilha chega com tabulações e quebras de linha.
  caixa.addEventListener('paste', (e) => {
    e.preventDefault()
    const linha = atual % LINHAS
    const coluna = (atual - linha) / LINHAS
    const pares = e.clipboardData
      .getData('text')
      .trimEnd()
      .split(/\r?\n/)
      .flatMap((fileira, l) => fileira.split('\t').map((texto, c) => [linha + l, coluna + c, texto.trim()]))
      .filter(([l, c]) => l < LINHAS && c < COLUNAS)
      .map(([l, c, texto]) => [celula(l, c), texto])
    motor.pedir('digitar', pares).then(reler)
  })

  return { escolher, reler }
}
```

Olhe a função `escolher`. Ela pede o texto da célula e, quando a resposta chega, **confere se você ainda está lá**. Quem anda rápido com as setas faz cinco pedidos, e só o último interessa.

## A montagem da tela

```js src/main.js
import { LINHAS, lerNome, linhaDe, colunaDe } from './dominio/endereco.js'
import { abrirMotor } from './infra/motor.js'
import { criarGrade } from './ui/grade.js'
import { ligarTeclado } from './ui/teclado.js'

// O outro arquivo que conhece as peças: este monta o lado da tela.
const achar = (id) => document.getElementById(id)
const linhas = Math.min(LINHAS, Number(new URLSearchParams(location.search).get('linhas') ?? 1000))

const motor = abrirMotor(new URL(`./infra/motor.worker.js?linhas=${linhas}`, import.meta.url), {
  mudou() {
    grade.atualizar()
    teclado.reler().catch(() => {})
  },
  falhou: (motivo) => (achar('aviso').textContent = motivo),
})
const grade = criarGrade(achar('grade'), {
  buscar: (pedaco) => motor.pedir('janela', pedaco),
  escolher: (onde) => teclado.escolher(onde),
})
const teclado = ligarTeclado({ caixa: achar('grade'), barra: achar('barra'), nome: achar('nome'), grade, motor })

achar('ir').addEventListener('submit', (e) => {
  e.preventDefault()
  const destino = lerNome(achar('destino').value.trim().toUpperCase())
  if (destino !== undefined) grade.mover(linhaDe(destino), colunaDe(destino))
  achar('grade').focus()
})
grade.mover(0, 0)
```

> [!nao] Mandar a planilha inteira a cada mudança
>
> O que passa por `postMessage` é copiado. Um milhão de valores por tecla custaria mais do que a conta. Deixe o dado grande **morando** no worker e transporte só a janela, com umas setecentas células.

> [!atencao] Worker não deixa a conta mais rápida
>
> A mesma conta leva o mesmo tempo, mais a viagem das mensagens. O que muda é que a tela continua atendendo. Se a sua conta leva 3 ms, fique na página e economize dois arquivos.
