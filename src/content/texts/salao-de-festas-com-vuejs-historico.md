> [!definicao]
>
> O navegador usa **uma linha de execução só** para calcular, desenhar e ouvir o mouse. Enquanto uma conta de um segundo roda ali, nada mais acontece. O **Web Worker** é uma segunda linha. Ele não enxerga a página, só troca recados.

> [!analogia] O relógio no conserto
>
> Você deixa o relógio no conserto e sai com um **papelzinho**. O relógio foi embora com o relojoeiro: não ficou uma cópia no seu pulso. Você segue o seu dia. Pode voltar e pegar de volta sem o serviço. E, se nesse meio tempo ganhou outro relógio, o conserto **já não interessa**.

```animacao
relogio-no-conserto-vuejs
```

## O outro lado do balcão

```ts src/infra/arrumar.worker.ts
import { arrumar, type Problema } from '../dominio/arrumacao.ts'

export type Pedido = { problema: Problema; passos: number }
export type Resposta = { feito: number; custo: number } | { ocupante: Int32Array }

addEventListener('message', ({ data }: MessageEvent<Pedido>) => {
  const responder = (r: Resposta, levar: Transferable[] = []) => postMessage(r, { transfer: levar })
  for (const andamento of arrumar(data.problema, data.passos)) responder(andamento)
  const { ocupante } = data.problema
  responder({ ocupante }, [ocupante.buffer])
})
```

É um arquivo pequeno porque a conta não mora nele. Mora no domínio, que não sabe se roda numa página, num worker ou num teste.

## Quem leva e traz

```ts src/infra/arrumador-worker.ts
import type { Arrumador } from '../aplicacao/portas.ts'
import type { Pedido, Resposta } from './arrumar.worker.ts'

/** Um worker por conta. Cancelar é encerrá-lo: não há laço para interromper nem estado para limpar. */
export function arrumadorNoWorker(passos: number): Arrumador {
  return {
    arrumar(problema, aoAndar, parar) {
      const worker = new Worker(new URL('./arrumar.worker.ts', import.meta.url), { type: 'module' })
      return new Promise<Int32Array>((resolve, reject) => {
        parar.addEventListener('abort', () => reject(parar.reason), { once: true })
        worker.onerror = (e) => reject(new Error(e.message))
        worker.onmessage = ({ data }: MessageEvent<Resposta>) => {
          if ('ocupante' in data) resolve(data.ocupante)
          else aoAndar(data.feito, data.custo)
        }
        const pedido: Pedido = { problema, passos }
        // Transferir passa o dono da memória adiante. Nada é copiado, e aqui a lista fica vazia.
        worker.postMessage(pedido, Object.values(problema).map((lista) => lista.buffer))
      }).finally(() => worker.terminate())
    },
  }
}
```

- **Transferir.** O segundo argumento do `postMessage` entrega a memória das listas ao worker. Deste lado elas ficam vazias, e por isso `montarProblema` cria listas novas a cada pedido.
- **Cancelar é encerrar.** Um laço ocupado não lê recados, e um “pare” ficaria na fila. O `terminate` desliga o worker na hora.
- **`new URL(..., import.meta.url)`** faz o Vite empacotar o worker num arquivo separado. Escreva assim mesmo, junto, porque ele procura essa forma.

## O editor

Todos os botões passam por aqui:

```ts src/aplicacao/editor.ts
import { montarProblema } from '../dominio/arrumacao.ts'
import { igual, inverter, type Festa, type Lugar, type Mesa, type Mudanca } from '../dominio/salao.ts'
import type { Arrumador, Caderno, Canal, Estado } from './portas.ts'
import type { Registro, Replica, Vista } from './replica.ts'

type Pecas = { festa: Festa; replica: Replica; vista: Vista; canal: Canal; arrumador: Arrumador; caderno: Caderno; estado: Estado }

export function criarEditor({ festa, replica, vista, canal, arrumador, caderno, estado }: Pecas) {
  const feitas: Mudanca[][] = []
  const desfeitas: Mudanca[][] = []
  let edicao = 0 // cresce a cada mudança, daqui ou de outra aba
  let parar: AbortController | null = null

  function receber(novos: Registro[]) {
    if (!replica.receber(novos)) return
    edicao++
    caderno.guardar(replica.fotografia)
  }

  function executar(mudancas: Mudanca[]) {
    edicao++
    canal.contar(replica.mudar(mudancas))
    caderno.guardar(replica.fotografia)
    estado.desfazer = feitas.length > 0
    estado.refazer = desfeitas.length > 0
  }

  function agir(mudancas: Mudanca[]) {
    const deVerdade = mudancas.filter((m) => !igual(m.de, m.para))
    if (deVerdade.length === 0) return
    feitas.push(deVerdade)
    if (feitas.length > 200) feitas.shift()
    desfeitas.length = 0
    executar(deVerdade)
  }

  /** Volta o que ainda está como deixamos. O que outra aba mudou depois fica como está. */
  function voltar(de: Mudanca[][], para: Mudanca[][]) {
    const passo = de.pop()
    if (!passo) return
    const contrarias = inverter(passo).filter((m) => igual(replica.valor(m.alvo, m.id), m.de))
    if (contrarias.length > 0) para.push(contrarias)
    estado.aviso = contrarias.length < passo.length ? 'Parte disso já foi mudada em outra aba e ficou como está.' : ''
    executar(contrarias)
  }

  return {
    /** O que está no caderno é mais novo que a arrumação inicial, e por isso vence. */
    abrir(inicial: Registro[]) {
      receber(inicial)
      receber(caderno.ler())
      canal.ouvir(receber, replica.fotografia)
      canal.perguntar()
    },
    desfazer: () => voltar(feitas, desfeitas),
    refazer: () => voltar(desfeitas, feitas),

    porMesa(mesa: Mesa) {
      agir([{ alvo: 'mesa', id: crypto.randomUUID(), de: null, para: mesa }])
    },
    tirarMesa(id: string) {
      agir([{ alvo: 'mesa', id, de: vista.mesas.get(id) ?? null, para: null }])
    },
    moverMesa(id: string, x: number, y: number) {
      const de = vista.mesas.get(id)
      if (de) agir([{ alvo: 'mesa', id, de, para: { ...de, x: Math.round(x), y: Math.round(y) } }])
    },
    /** Se a cadeira tem dono, os dois trocam de lugar. */
    sentar(pessoa: string, para: Lugar | null) {
      const de = replica.valor('lugar', pessoa) as Lugar | null
      const dono = para && vista.assentos.get(para.mesa)?.[para.cadeira]
      const mudancas: Mudanca[] = [{ alvo: 'lugar', id: pessoa, de, para }]
      if (dono && dono !== pessoa) mudancas.push({ alvo: 'lugar', id: dono, de: para, para: de })
      agir(mudancas)
    },

    async arrumar() {
      parar?.abort()
      const { signal } = (parar = new AbortController())
      const mesas = [...vista.assentos.entries()]
      const problema = montarProblema(festa, mesas.map(([, cadeiras]) => cadeiras))
      const aoSair = edicao
      estado.aviso = ''
      estado.andamento = 0
      try {
        const ocupante = await arrumador.arrumar(problema, (feito) => (estado.andamento = feito), signal)
        // O salão mudou durante a conta? A resposta é sobre uma festa que não existe mais.
        if (edicao !== aoSair) {
          estado.aviso = 'Alguém mexeu no salão durante a conta. Peça de novo.'
          return
        }
        const cadeiras = mesas.flatMap(([mesa, lugares]) => lugares.map((_, cadeira) => ({ mesa, cadeira })))
        agir(
          cadeiras.flatMap((para, i): Mudanca[] => {
            const pessoa = festa.convidados[ocupante[i]]?.id
            return pessoa ? [{ alvo: 'lugar', id: pessoa, de: replica.valor('lugar', pessoa) as Lugar | null, para }] : []
          }),
        )
      } catch (erro) {
        estado.aviso = signal.aborted ? 'Conta cancelada.' : 'A conta falhou. O salão ficou como estava.'
        if (!signal.aborted) console.error(erro)
      } finally {
        estado.andamento = null
      }
    },
    cancelar: () => parar?.abort(),
  }
}

export type Editor = ReturnType<typeof criarEditor>
```

### A resposta velha

O `edicao` é um contador. Ele sobe a cada mudança, desta aba ou de outra. O `arrumar` anota o número ao sair e confere na volta:

**Uma conta que chegou tarde**

```fluxo
A conta sai com a edição 14
Na outra aba, alguém troca duas pessoas: edição 15
A conta termina e traz os lugares da edição 14
14 é diferente de 15, e o resultado vai embora
A tela avisa: alguém mexeu, peça de novo
```

Sem essa conferência, a arrumação apagaria a troca que a outra pessoa acabou de fazer.

### O histórico

| Situação | O que acontece |
| --- | --- |
| Você move, depois desfaz | A mudança contrária é aplicada |
| Você arruma a festa inteira e desfaz | Duas mil pessoas voltam em um passo |
| Outra aba mexeu no mesmo item depois | Ele fica como está, e a tela avisa |
| Você faz algo novo depois de desfazer | O “refazer” se esvazia |

Guardamos **mudanças**, e não fotografias do salão. Duzentas fotos de uma festa grande pesariam muito. E voltar uma foto apagaria também o trabalho da outra aba.

## O teste que provoca

O arrumador deste teste só responde quando mandamos. No meio da espera, a mesa anda:

```ts testes/regras.test.ts
test('se o salão muda durante a conta, o resultado velho é jogado fora', async () => {
  const lento = Promise.withResolvers<Int32Array>()
  const { editor, vista } = abrir('a', { arrumar: () => lento.promise })
  const conta = editor.arrumar()
  editor.moverMesa('m0', 5, 5)
  const antes = foto(vista)
  lento.resolve(new Int32Array(60).fill(0))
  await conta
  assert.equal(foto(vista), antes)
```

> [!nao] Um worker para tudo
>
> Mandar e receber recados tem custo. Uma conta de dois milésimos de segundo fica pior num worker. Use quando a tela perderia vários quadros, e meça antes.

> [!atencao] Um worker novo por conta
>
> Criar um worker leva alguns milésimos de segundo, e para um botão isso não se nota. Se a conta rodasse a cada tecla, valeria manter um só aberto e numerar os pedidos.
