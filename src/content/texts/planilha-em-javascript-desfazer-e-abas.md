> [!definicao]
>
> O **editor** é a camada que cuida do que a pessoa faz: digitar, colar, desfazer e refazer. Toda ação vira a mesma coisa: uma lista de mudanças com **vez** (um número que só cresce) e **aba** (quem escreveu).

> [!analogia] O caderno do bolão
>
> Seis amigos anotam palpites do bolão, cada um na sua folha, e depois comparam. Cada palpite tem **um número de ordem**. Marina escreveu o 7, e Téo escreveu o 9 para o mesmo jogo: vale o 9, não importa quem mostrou a folha primeiro. No empate, combinaram usar a ordem alfabética.

```animacao
caderno-do-bolao-javascript
```

## O editor

```js src/aplicacao/editor.js
import { celula } from '../dominio/endereco.js'
import { Erro } from '../dominio/formula.js'

/**
 * O que o editor pede ao mundo (as portas):
 * @typedef {{ celula: number, texto: string, vez: number, aba: string }} Mudanca
 * @typedef {{ abrir(): Promise<Mudanca[]>, guardar(m: Mudanca[]): Promise<void> }} Caderno
 * @typedef {{ avisar(m: Mudanca[]): void, aoReceber(fazer: (m: Mudanca[]) => void): void }} Abas
 */

const PASSOS = 200
const emPortugues = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 2 })

/** @param {{ planilha: any, caderno: Caderno, abas: Abas, aba: string, avisos: { mudou(): void, falhou(motivo: string): void } }} pecas */
export function criarEditor({ planilha, caderno, abas, aba, avisos }) {
  const carimbos = new Map() // célula → última mudança aceita
  const feitos = []
  const desfeitos = []
  let vez = 0

  /** Aceita só o que for mais novo do que já temos. No empate, decide o nome da aba. */
  function aceitar(mudancas) {
    const novas = mudancas.filter((m) => {
      const atual = carimbos.get(m.celula)
      return !atual || m.vez > atual.vez || (m.vez === atual.vez && m.aba > atual.aba)
    })
    for (const m of novas) {
      carimbos.set(m.celula, m)
      vez = Math.max(vez, m.vez)
    }
    if (novas.length === 0) return 0
    const refeitas = planilha.mudar(novas.map((m) => [m.celula, m.texto]))
    avisos.mudou()
    return refeitas
  }

  function escrever(pares) {
    vez++
    const mudancas = pares.map(([c, texto]) => ({ celula: c, texto, vez, aba }))
    const refeitas = aceitar(mudancas)
    abas.avisar(mudancas)
    caderno.guardar(mudancas).catch(() => avisos.falhou('Não consegui guardar neste navegador.'))
    return refeitas
  }

  /** Só volta a célula que ainda está como nós a deixamos. */
  function trocar(de, para, sai, entra) {
    const passo = de.pop()
    if (!passo) return 0
    para.push(passo)
    const pares = passo.filter((p) => planilha.texto(p.celula) === p[sai]).map((p) => [p.celula, p[entra]])
    return pares.length ? escrever(pares) : 0
  }

  abas.aoReceber(aceitar)

  return {
    async abrir() {
      aceitar(await caderno.abrir())
    },

    /** Recebe pares [célula, texto]: um só ao digitar, muitos ao colar. */
    digitar(pares) {
      const passo = pares.map(([c]) => ({ celula: c, antes: planilha.texto(c) }))
      const refeitas = escrever(pares)
      for (const p of passo) p.depois = planilha.texto(p.celula)
      feitos.push(passo)
      if (feitos.length > PASSOS) feitos.shift()
      desfeitos.length = 0
      return refeitas
    },

    desfazer: () => trocar(feitos, desfeitos, 'depois', 'antes'),
    refazer: () => trocar(desfeitos, feitos, 'antes', 'depois'),
    texto: (c) => planilha.texto(c),

    /** Os textos já formatados do pedaço que a tela mostra, linha por linha. */
    janela({ linha, coluna, linhas, colunas }) {
      const textos = []
      for (let l = linha; l < linha + linhas; l++) {
        for (let c = coluna; c < coluna + colunas; c++) {
          const v = planilha.valor(celula(l, c))
          textos.push(typeof v === 'number' ? emPortugues.format(v) : v instanceof Erro ? v.codigo : (v ?? ''))
        }
      }
      return { linha, coluna, linhas, colunas, textos }
    },
  }
}
```

O que olhar neste arquivo:

- **`aceitar` serve para todos.** A mudança desta aba, a da outra aba e a que veio do disco passam pela mesma porta e pela mesma pergunta: “você é mais nova que a minha?”
- **Receber duas vezes não faz mal.** A repetida não é mais nova, então cai no filtro.
- **`vez` acompanha a maior já vista.** Assim, quem escreve depois de ver o 7 escreve o 8. Relógios de computador erram; essa contagem, não.
- **Desfazer é escrever de novo.** Ele vira uma mudança nova, com vez nova, e por isso chega às outras abas como qualquer outra.

## Desfazer sem atropelar

Ana escreve `1` em `A1`. Na outra aba, Bia troca por `da Bia`. Se Ana desfizer, o que deve acontecer?

```js testes/regras.test.js
test('desfazer não apaga o que a outra aba escreveu depois', () => {
  const [daAna, daBia] = [[], []]
  const [ana, bia] = [abrirAba('ana', daAna), abrirAba('bia', daBia)]
  const [a1, a2] = [lerNome('A1'), lerNome('A2')]
  ana.editor.digitar([[a1, '1'], [a2, '2']])
  bia.receber(daAna.shift())
  bia.editor.digitar([[a1, 'da Bia']])
  ana.receber(daBia.shift())
  ana.editor.desfazer()
  assert.deepEqual([ana.editor.texto(a1), ana.editor.texto(a2)], ['da Bia', ''])
})
```

A célula que a Bia mudou fica. A que ainda estava como a Ana deixou volta. É o que `trocar` confere antes de escrever.

## O caderno

O **IndexedDB** é o banco de dados do navegador. Ele aceita muito dado e não trava a página, ao contrário do `localStorage`.

```js src/infra/caderno-indexeddb.js
const pronto = (pedido) =>
  new Promise((resolve, reject) => {
    pedido.onsuccess = () => resolve(pedido.result)
    pedido.onerror = () => reject(pedido.error)
  })

/** Guarda a última mudança de cada célula. Quem decide o que é mais novo é a transação. */
export function cadernoNoIndexedDB(nome) {
  const pedido = indexedDB.open(nome, 1)
  pedido.onupgradeneeded = () => pedido.result.createObjectStore('mudancas', { keyPath: 'celula' })
  const banco = pronto(pedido)
  banco.catch(() => {}) // quem usa o caderno recebe o erro; aqui só evitamos o aviso solto

  return {
    async abrir() {
      return pronto((await banco).transaction('mudancas').objectStore('mudancas').getAll())
    },

    async guardar(mudancas) {
      const transacao = (await banco).transaction('mudancas', 'readwrite')
      const loja = transacao.objectStore('mudancas')
      for (const m of mudancas) {
        const leitura = loja.get(m.celula)
        leitura.onsuccess = () => {
          const atual = leitura.result
          if (!atual || m.vez > atual.vez || (m.vez === atual.vez && m.aba > atual.aba)) loja.put(m)
        }
      }
      await new Promise((resolve, reject) => {
        transacao.oncomplete = resolve
        transacao.onabort = () => reject(transacao.error)
      })
    },
  }
}
```

Duas abas podem gravar a mesma célula no mesmo instante. O navegador põe em fila as transações de escrita que usam a mesma loja, e cada uma lê antes de gravar. Vale a mesma regra do editor: só entra a mais nova.

O arquivo guarda **só o que você mudou**, e não o milhão de células do exemplo.

## O canal

```js src/infra/abas-broadcast.js
export function abasPorBroadcast(nome) {
  const canal = new BroadcastChannel(nome)
  return {
    avisar: (mudancas) => canal.postMessage(mudancas),
    aoReceber(fazer) {
      canal.onmessage = (e) => fazer(e.data)
    },
  }
}
```

O **BroadcastChannel** entrega a mensagem a todas as páginas e *workers* do mesmo site que abriram um canal com aquele nome. São os *workers* que conversam. A página nem fica sabendo.

| Se isto falhar | O que acontece |
| --- | --- |
| O disco está cheio | A mudança fica na tela, e aparece “Não consegui guardar” |
| A aba fecha antes de gravar | Perde-se só a última mudança |
| O aviso à outra aba se perde | Ao recarregar, ela lê tudo do banco |

> [!nao] Desfazer guardando uma foto da planilha
>
> Duzentas fotos de um milhão de células enchem a memória. Pior: voltar à foto apaga o que a outra aba escreveu depois dela. Guarde só o **antes** e o **depois** das células mexidas.

> [!atencao] A mais nova vence, e alguém perde
>
> Se duas abas mudam a mesma célula ao mesmo tempo, uma das escritas some sem aviso. Para a mesma pessoa em duas abas, é o esperado. Para um time, mostre quem mudou o quê antes de decidir em silêncio.
