> [!definicao]
>
> Duas abas abertas são dois programas separados, cada um com a sua cópia do salão. **Sincronizar** é fazer as cópias chegarem ao mesmo desenho. O `BroadcastChannel` é um canal pronto do navegador: o que uma aba diz, as outras do mesmo site ouvem.

> [!analogia] A folha no ponto de ônibus
>
> No ponto há uma folha com os horários: **versão 7**. Chega um funcionário atrasado com a versão 6. Ele olha o número e joga a dele fora. Chega outro com a 8 e cola por cima. Ninguém telefona para ninguém. **O número resolve**, em qualquer ordem que cheguem.

```animacao
folha-no-ponto-vuejs
```

## Por que não a hora do relógio

Parece natural usar a hora do computador. Mas relógios erram, são ajustados e, em máquinas diferentes, discordam. Usamos um contador:

- Ao mudar algo, a aba usa **o maior número que já viu, mais um**.
- Ao receber uma notícia, ela aprende o número que veio.
- Se dois números empatam, decide o nome da aba. É arbitrário, mas **igual em todas**.

Esse contador tem nome: *relógio de Lamport*. E a regra “o mais novo vence”, item por item, chama-se *last write wins*.

## A cópia

```ts src/aplicacao/replica.ts
import type { Lugar, Mesa, Mudanca } from '../dominio/salao.ts'

/** Quando e por quem. A hora é um contador, e não um relógio: relógios de computadores discordam. */
type Carimbo = { hora: number; aba: string }
export type Registro = ({ alvo: 'mesa'; id: string; valor: Mesa | null } | { alvo: 'lugar'; id: string; valor: Lugar | null }) & Carimbo

/** O que a tela lê. Quem monta a aplicação escolhe se estes mapas avisam alguém quando mudam. */
export type Vista = {
  mesas: Map<string, Mesa>
  assentos: Map<string, (string | null)[]>
  mesaDe: Map<string, string>
}

const maisNovo = (a: Carimbo, b: Carimbo) => (a.hora === b.hora ? a.aba > b.aba : a.hora > b.hora)

/** Uma cópia do salão que chega ao mesmo resultado em todas as abas, seja qual for a ordem das notícias. */
export function criarReplica(aba: string, vista: Vista) {
  const registros = new Map<string, Registro>()
  const pretendentes = new Map<string, Set<string>>() // mesa → quem tem lugar marcado nela
  let hora = 0

  const lugarDe = (id: string) => (registros.get(`lugar:${id}`)?.valor ?? null) as Lugar | null
  const mesaDe = (id: string) => (registros.get(`mesa:${id}`)?.valor ?? null) as Mesa | null

  function redesenhar(id: string) {
    const mesa = mesaDe(id)
    const cadeiras: (string | null)[] = Array.from({ length: mesa?.cadeiras ?? 0 }, () => null)
    for (const pessoa of pretendentes.get(id) ?? []) {
      const { cadeira } = lugarDe(pessoa)!
      const rival = cadeiras[cadeira]
      if (rival === undefined) vista.mesaDe.delete(pessoa) // a mesa sumiu ou encolheu
      else if (rival === null) cadeiras[cadeira] = pessoa
      else {
        // Duas abas deram a mesma cadeira a duas pessoas. Fica a marcação mais nova; a outra vai para "em pé".
        const vence = maisNovo(registros.get(`lugar:${pessoa}`)!, registros.get(`lugar:${rival}`)!)
        cadeiras[cadeira] = vence ? pessoa : rival
        vista.mesaDe.delete(vence ? rival : pessoa)
      }
    }
    for (const pessoa of cadeiras) if (pessoa) vista.mesaDe.set(pessoa, id)
    if (mesa) {
      vista.mesas.set(id, mesa)
      vista.assentos.set(id, cadeiras)
    } else {
      vista.mesas.delete(id)
      vista.assentos.delete(id)
    }
  }

  /** Responde se alguma notícia era mesmo nova. */
  function receber(novos: Registro[]): boolean {
    const mexidas = new Set<string>()
    for (const novo of novos) {
      hora = Math.max(hora, novo.hora)
      const chave = `${novo.alvo}:${novo.id}`
      const atual = registros.get(chave)
      if (atual && !maisNovo(novo, atual)) continue
      if (novo.alvo === 'mesa') mexidas.add(novo.id)
      else {
        const antes = lugarDe(novo.id)
        if (antes) {
          mexidas.add(antes.mesa)
          pretendentes.get(antes.mesa)?.delete(novo.id)
        }
        vista.mesaDe.delete(novo.id)
        if (novo.valor) {
          mexidas.add(novo.valor.mesa)
          pretendentes.set(novo.valor.mesa, (pretendentes.get(novo.valor.mesa) ?? new Set()).add(novo.id))
        }
      }
      registros.set(chave, novo)
    }
    for (const id of mexidas) redesenhar(id)
    return mexidas.size > 0
  }

  return {
    receber,
    mudar(mudancas: Mudanca[]): Registro[] {
      const carimbo = { hora: hora + 1, aba }
      const novos = mudancas.map(({ alvo, id, para }) => ({ alvo, id, valor: para, ...carimbo }) as Registro)
      receber(novos)
      return novos
    },
    valor: (alvo: Mudanca['alvo'], id: string) => (alvo === 'mesa' ? mesaDe(id) : lugarDe(id)),
    fotografia: () => [...registros.values()],
  }
}

export type Replica = ReturnType<typeof criarReplica>
```

O que observar:

1. **`receber`** serve para tudo: a mudança desta aba, a de outra e a que estava guardada no navegador. Um caminho só tem menos defeitos.
2. **Nada é apagado de verdade.** Tirar uma mesa é gravar `null` com um carimbo novo. Sem isso, uma notícia velha traria a mesa de volta.
3. **`redesenhar`** refaz só as mesas tocadas e troca a lista por uma nova. É essa troca que avisa o Vue.

## A mesma cadeira

O carimbo por pessoa não basta. Veja o caso:

| Aba 1 | Aba 2 | Cada item, sozinho |
| --- | --- | --- |
| Ana na cadeira 4 | Beto na cadeira 4 | Ana está certa e Beto também |

São dois itens diferentes, e nenhum é mais velho que ele mesmo. A disputa só aparece ao montar a mesa. Então `redesenhar` compara os dois carimbos: **fica o mais novo, e o outro vai para “em pé”**, onde alguém o vê. Ele não some.

## O canal

```ts src/infra/canal-abas.ts
import type { Canal } from '../aplicacao/portas.ts'
import type { Registro } from '../aplicacao/replica.ts'

type Recado = { tipo: 'mudou'; novos: Registro[] } | { tipo: 'oi' }

/** O BroadcastChannel entrega a todas as abas do mesmo site, menos a quem enviou. */
export function canalEntreAbas(nome = 'salao-de-festas'): Canal {
  const canal = new BroadcastChannel(nome)
  const enviar = (recado: Recado) => canal.postMessage(recado)
  return {
    contar: (novos) => enviar({ tipo: 'mudou', novos }),
    perguntar: () => enviar({ tipo: 'oi' }),
    ouvir(aoReceber, aoPerguntarem) {
      canal.onmessage = ({ data }: MessageEvent<Recado>) => {
        if (data.tipo === 'mudou') aoReceber(data.novos)
        else enviar({ tipo: 'mudou', novos: aoPerguntarem() })
      }
    },
  }
}
```

O recado `oi` é a aba nova pedindo tudo o que as outras sabem. Todas respondem, as respostas se repetem, e isso não faz mal: notícia repetida não é mais nova.

## O caderno

O canal só alcança abas abertas. Para o dia seguinte, o navegador guarda:

```ts src/infra/caderno-local.ts
import type { Caderno } from '../aplicacao/portas.ts'

const CHAVE = 'salao-de-festas'

/** Guarda no navegador, no máximo duas vezes por segundo e sempre antes de a aba sumir. */
export function cadernoLocal(): Caderno {
  let relogio: ReturnType<typeof setTimeout> | undefined
  let ultimo: (() => unknown) | null = null
  const gravar = () => {
    clearTimeout(relogio)
    relogio = undefined
    if (ultimo) localStorage.setItem(CHAVE, JSON.stringify(ultimo()))
    ultimo = null
  }
  addEventListener('pagehide', gravar)
  return {
    ler: () => JSON.parse(localStorage.getItem(CHAVE) ?? '[]'),
    guardar(tudo) {
      ultimo = tudo
      relogio ??= setTimeout(gravar, 500)
    },
  }
}
```

Gravar a cada mudança pararia a tela, porque o `localStorage` faz a página esperar. Duas vezes por segundo basta, e o `pagehide` grava o que faltou quando a aba fecha.

## O teste que provoca

Três abas fazem trezentas coisas ao acaso, sem se falar. Depois as notícias chegam **embaralhadas e com repetição**:

```ts testes/regras.test.ts
test('três abas, notícias fora de ordem e repetidas, o mesmo salão no fim', () => {
  const abas = ['a', 'b', 'c'].map((aba) => abrir(aba))
  const sorteio = (() => { let s = 42; return (n: number) => (s = (s * 48_271) % 2_147_483_647) % n })()
  for (let i = 0; i < 300; i++) {
    const { editor } = abas[sorteio(3)]
    const mesa = `m${sorteio(6)}`
    if (sorteio(5) === 0) editor.moverMesa(mesa, sorteio(900), sorteio(900))
    else if (sorteio(20) === 0) editor.tirarMesa(mesa)
    else if (sorteio(9) === 0) editor.desfazer()
    else editor.sentar(`c${sorteio(60)}`, { mesa, cadeira: sorteio(10) })
  }
  for (const destino of abas) {
    const chegando = abas.filter((o) => o !== destino).flatMap((o) => [...o.enviados, ...o.enviados.slice(0, 20)])
    for (const lote of chegando.sort(() => sorteio(3) - 1)) destino.replica.receber(lote)
  }
  assert.equal(foto(abas[1].vista), foto(abas[0].vista))
  assert.equal(foto(abas[2].vista), foto(abas[0].vista))
```

O teste tem a sua própria sorte com semente. Se falhar, falha igual na próxima vez, e dá para investigar.

> [!nao] Mandar o salão inteiro
>
> “Mudou algo, envio tudo” parece simples. Aí a aba 1 mexe numa mesa, a aba 2 em outra, e a última a falar apaga a primeira. Envie **a mudança**, com carimbo.

> [!atencao] Entre pessoas é outra história
>
> Aqui as abas são da mesma pessoa, no mesmo navegador. Para várias pessoas, o canal vira um WebSocket com servidor, login e permissão. A cópia e o carimbo continuam valendo. Só o adaptador muda. Já um texto digitado a quatro mãos pede bibliotecas como o Yjs.
