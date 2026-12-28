> [!definicao]
>
> Numa **simulação por eventos**, o relógio pula direto para o próximo acontecimento. Entre dois deles nada muda, então não há nada a calcular.

> [!analogia] O corte da novela
>
> A novela não mostra a personagem dormindo oito horas. Corta para "na manhã seguinte". **Só aparecem as cenas em que algo acontece**, e ninguém sente falta do resto.

```animacao
corte-da-novela-elevador
```

## Os seis acontecimentos

| Acontecimento | O que muda |
| --- | --- |
| `chegada` | Alguém entra na fila do andar e uma cabine é escolhida |
| `cansaco` | A paciência acabou: se ainda espera, vai pela escada |
| `andar` | A cabine passa por mais um andar |
| `porta` | A porta fecha e a cabine decide para onde vai |
| `quebra` | A cabine para no próximo andar e todos descem |
| `conserto` | A cabine volta ao trabalho |

Um dia de dez horas tem 36 milhões de milissegundos. O nosso, com duas mil viagens, tem **23.426 acontecimentos**.

## O código

```ts src/dominio/simulacao.ts
import { Cabine } from './cabine.ts'
import type { Estrategia } from './estrategias.ts'
import { type Agenda, type Estruturas, type Fila, type Pessoa, type Predio, TEMPO } from './predio.ts'

type Evento =
  | { tipo: 'chegada'; pessoa: Pessoa }
  | { tipo: 'cansaco'; pessoa: Pessoa }
  | { tipo: 'andar'; cabine: Cabine }
  | { tipo: 'porta'; cabine: Cabine }
  | { tipo: 'quebra'; cabine: Cabine }
  | { tipo: 'conserto'; cabine: Cabine }

export interface Quebra {
  cabine: number
  quando: number
  volta: number
}

/** Pula de acontecimento em acontecimento. Entre dois deles nada muda, então não há o que calcular. */
export class Simulacao {
  agora = 0
  eventos = 0
  andaresRodados = 0
  /** Impressão digital de tudo o que aconteceu, na ordem em que aconteceu. */
  digital = 2166136261
  readonly cabines: readonly Cabine[]
  readonly filas: readonly Fila<Pessoa>[]
  #funcionando: readonly Cabine[]
  readonly #agenda: Agenda<Evento>
  readonly #estrategia: Estrategia
  readonly #estruturas: Estruturas

  constructor(predio: Predio, estrategia: Estrategia, estruturas: Estruturas, pessoas: readonly Pessoa[], quebras: readonly Quebra[] = []) {
    this.#estrategia = estrategia
    this.#estruturas = estruturas
    this.#agenda = estruturas.agenda()
    this.cabines = Array.from({ length: predio.cabines }, (_, n) => new Cabine(n, predio.capacidade, estruturas.paradas()))
    this.#funcionando = this.cabines
    this.filas = Array.from({ length: predio.andares }, () => estruturas.fila<Pessoa>())
    for (const pessoa of pessoas) this.#agenda.marcar(pessoa.chegada, { tipo: 'chegada', pessoa })
    for (const { cabine, quando, volta } of quebras) {
      this.#agenda.marcar(quando, { tipo: 'quebra', cabine: this.cabines[cabine]! })
      this.#agenda.marcar(volta, { tipo: 'conserto', cabine: this.cabines[cabine]! })
    }
  }

  /** Atende o próximo acontecimento. Responde falso quando não sobrou nenhum. */
  passo(): boolean {
    const proximo = this.#agenda.tirar()
    if (!proximo) return false
    const { quando, valor: evento } = proximo
    this.agora = quando
    this.eventos++
    this.#carimbar(quando, evento)
    if (evento.tipo === 'chegada') this.#esperar(evento.pessoa)
    else if (evento.tipo === 'cansaco') this.#desistir(evento.pessoa)
    else if (evento.tipo === 'andar') this.#passarNoAndar(evento.cabine)
    else if (evento.tipo === 'porta') this.#fecharPorta(evento.cabine)
    else if (evento.tipo === 'quebra') this.#quebrar(evento.cabine)
    else this.#consertar(evento.cabine)
    return true
  }

  #carimbar(quando: number, e: Evento) {
    const quem = 'pessoa' in e ? e.pessoa.id : e.cabine.numero * 1000 + e.cabine.andar
    for (const n of [quando, e.tipo.length, quem]) this.digital = Math.imul(this.digital ^ n, 16777619) >>> 0
  }

  #esperar(pessoa: Pessoa) {
    pessoa.situacao = 'esperando'
    pessoa.sairDaFila = this.filas[pessoa.andar]!.entrar(pessoa)
    this.#agenda.marcar(this.agora + pessoa.paciencia, { tipo: 'cansaco', pessoa })
    this.#chamar(pessoa)
  }

  #chamar(pessoa: Pessoa) {
    if (pessoa.situacao !== 'esperando') return
    pessoa.cabine?.esquecer(pessoa)
    if (this.#funcionando.length === 0) return // o conserto chama de novo
    const cabine = this.cabines[this.#estrategia.escolher(pessoa, this.#funcionando)]!
    cabine.reservar(pessoa)
    if (cabine.estado === 'parada' && cabine.andar === pessoa.andar) return this.#abrir(cabine)
    cabine.paradas.por(pessoa.andar)
    if (cabine.estado === 'parada') this.#seguir(cabine)
  }

  #desistir(pessoa: Pessoa) {
    if (pessoa.situacao !== 'esperando') return // já embarcou: este aviso ficou velho
    pessoa.situacao = 'desistiu'
    pessoa.sairDaFila()
    pessoa.cabine?.esquecer(pessoa)
    this.#cancelar(pessoa.andar)
  }

  /** Apaga as paradas que não servem mais a ninguém. Sem isso, cabines visitam andares vazios. */
  #cancelar(andar: number) {
    for (const cabine of this.#funcionando) {
      if (!cabine.paradas.tem(andar) || cabine.leva((p) => p.para === andar)) continue
      if (!cabine.esperadaEm(andar)) cabine.paradas.tirar(andar)
    }
  }

  #passarNoAndar(cabine: Cabine) {
    cabine.andar += cabine.direcao
    this.andaresRodados++
    if (cabine.quebrada) this.#esvaziar(cabine)
    else if (cabine.paradas.tem(cabine.andar)) this.#abrir(cabine)
    else this.#seguir(cabine)
  }

  #entregar(pessoa: Pessoa) {
    pessoa.situacao = 'chegou'
    pessoa.desembarque = this.agora
  }

  #podeEntrar(p: Pessoa, cabine: Cabine) {
    return (!this.#estrategia.marcaCabine || p.cabine === cabine) && this.#estrategia.aceita(p, cabine)
  }

  #abrir(cabine: Cabine) {
    const { andar } = cabine
    cabine.estado = 'porta'
    cabine.paradas.tirar(andar)
    const saindo = cabine.soltar((p) => p.para === andar)
    for (const p of saindo) this.#entregar(p)

    let entraram = 0
    for (const p of this.filas[andar]!) {
      if (cabine.cheia) break
      if (!this.#podeEntrar(p, cabine)) continue
      p.sairDaFila()
      p.cabine?.esquecer(p)
      p.situacao = 'dentro'
      p.embarque = this.agora
      cabine.receber(p)
      entraram++
    }
    if (entraram > 0) this.#cancelar(andar)
    const demora = TEMPO.porta + TEMPO.passar * (saindo.length + entraram)
    this.#agenda.marcar(this.agora + demora, { tipo: 'porta', cabine })
  }

  #fecharPorta(cabine: Cabine) {
    if (cabine.quebrada) return this.#esvaziar(cabine)
    // Alguém chegou enquanto a porta estava aberta? Ela abre de novo.
    if (!cabine.cheia) for (const p of this.filas[cabine.andar]!) if (this.#podeEntrar(p, cabine)) return this.#abrir(cabine)
    // Quem contava com esta cabine e ficou de fora chama outra vez.
    for (const p of cabine.reservadosEm(cabine.andar)) this.#chamar(p)
    this.#seguir(cabine)
  }

  #seguir(cabine: Cabine) {
    const destino = this.#estrategia.proxima(cabine)
    if (destino === null) {
      cabine.estado = 'parada'
      cabine.direcao = 0
      return
    }
    const direcao = destino > cabine.andar ? 1 : -1
    const embalada = cabine.estado === 'andando' && cabine.direcao === direcao
    cabine.estado = 'andando'
    cabine.direcao = direcao
    this.#agenda.marcar(this.agora + TEMPO.andar + (embalada ? 0 : TEMPO.arrancar), { tipo: 'andar', cabine })
  }

  #quebrar(cabine: Cabine) {
    cabine.quebrada = true
    this.#funcionando = this.cabines.filter((c) => !c.quebrada)
    for (const p of cabine.reservadosEm()) this.#chamar(p)
  }

  /** A cabine quebrada para no andar mais próximo e todos descem. Ninguém perde a hora de chegada. */
  #esvaziar(cabine: Cabine) {
    cabine.estado = 'parada'
    cabine.direcao = 0
    cabine.paradas = this.#estruturas.paradas()
    for (const p of cabine.soltar(() => true)) {
      p.andar = cabine.andar
      if (p.andar === p.para) this.#entregar(p)
      else this.#esperar(p)
    }
  }

  #consertar(cabine: Cabine) {
    if (cabine.estado !== 'parada') this.#agenda.marcar(this.agora + 1000, { tipo: 'conserto', cabine })
    else {
      cabine.quebrada = false
      cabine.paradas = this.#estruturas.paradas()
      this.#funcionando = this.cabines.filter((c) => !c.quebrada)
      for (const fila of this.filas) for (const p of [...fila]) if (p.cabine === null) this.#chamar(p)
    }
  }
}
```

É o maior arquivo do projeto. Vale ler em quatro partes.

## O laço

`passo` tira o próximo, acerta o relógio e chama quem resolve. Quem marca o futuro são as próprias soluções: abrir a porta marca o fechamento, seguir viagem marca o próximo andar. Quando ninguém marca mais nada, o dia acabou.

## O aviso velho

Quando alguém chega, marcamos o cansaço para daqui a alguns minutos. Quase sempre a cabine vem antes. O aviso, porém, **continua na agenda**.

Tirar um item do meio do monte seria trabalhoso. Então deixamos o aviso vencer e, na hora, `#desistir` pergunta: ela ainda está esperando? Se não está, nada acontece.

Sem essa pergunta, a pessoa que já desceu no destino seria marcada como desistente. Apagamos a linha para conferir, e três testes falharam.

## A parada que ninguém quer mais

Uma pessoa chama a cabine 2 no andar 9. Antes, a cabine 1 passa e a leva. A cabine 2 ainda tem o 9 na lista e viajaria até um andar vazio.

`#cancelar` resolve: a parada só fica se alguém lá dentro vai descer ali, ou se alguém no andar ainda conta com aquela cabine.

## A porta que reabre

Entre abrir e fechar passam alguns segundos, e pode chegar mais gente. Por isso, ao fechar, `#fecharPorta` olha a fila de novo. Se alguém ainda pode entrar, ela reabre. Isso não vira um ciclo sem fim, porque cada reabertura embarca ao menos uma pessoa, e os lugares acabam.

Quem ficou de fora chama outra vez, e a regra pode mandar outra cabine.

## A impressão digital

`#carimbar` mistura hora, tipo e participante de cada acontecimento num número só. Se um único deles mudar, ou trocar de lugar com outro, o número final quase certamente muda.

Com ela, comparar dois dias inteiros é comparar dois números. É assim que os testes provam que trocar as estruturas não mudou nada.

> [!nao] Simular por tique
>
> Um laço que avança o relógio de décimo em décimo de segundo é o primeiro impulso. Ele gasta tempo nos momentos parados e ainda erra: tudo o que acontece dentro do mesmo décimo vira empate.

> [!atencao] Eventos pedem mais cuidado
>
> No laço por tique, esquecer uma atualização se corrige na volta seguinte. Aqui, um acontecimento que ninguém marcou **nunca vem**, e a cabine fica parada para sempre. Por isso há um teste só para conferir que ninguém some.
