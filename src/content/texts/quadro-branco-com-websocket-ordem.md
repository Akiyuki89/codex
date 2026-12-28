> [!definicao]
>
> **Ordem total** é quando todas as mudanças entram numa fila única, com número. Se dois computadores aplicam a mesma fila, chegam ao mesmo resultado. O conflito não desaparece: ele passa a ter **uma resposta só**.

> [!analogia] O martelo do leiloeiro
>
> Num leilão, duas pessoas gritam “cem!” quase juntas. Cada uma jura que foi a primeira. O leiloeiro **aponta para uma**, e está decidido. Ele pode até ter errado por um piscar de olhos. O que não pode acontecer é cada lado do salão achar que o quadro foi para uma pessoa diferente.

```animacao
martelo-do-leiloeiro-websocket
```

## O desenho

```ts src/nucleo/quadro.ts
import type { Feita, Operacao } from './mensagens.ts'

export type Traco = { autor: number; traco: number; cor: number; grossura: number; pontos: number[] }
const nome = (autor: number, traco: number) => `${autor}:${traco}`

/**
 * O desenho. Quem aplicar as mesmas operações na mesma ordem chega ao mesmo quadro.
 * Duas regras de conflito: quem começou depois fica por cima, e apagado não volta.
 */
export class Quadro {
  tracos = new Map<string, Traco>()
  apagados = new Set<string>()

  /** Devolve o que mudou, para a tela saber quanto precisa redesenhar. */
  aplicar(autor: number, o: Operacao): 'nada' | 'pontos' | 'tudo' {
    if (o.tipo === 'apagar') {
      const id = nome(o.autor, o.traco)
      this.apagados.add(id)
      return this.tracos.delete(id) ? 'tudo' : 'nada'
    }
    const id = nome(autor, o.traco)
    if (this.apagados.has(id)) return 'nada'
    const traco = this.tracos.get(id)
    if (traco) traco.pontos.push(...o.pontos)
    else this.tracos.set(id, { autor, traco: o.traco, cor: o.cor, grossura: o.grossura, pontos: [...o.pontos] })
    return 'pontos'
  }

  /** O quadro inteiro como uma lista de riscos, na ordem em que foram começados. */
  riscos(): Feita[] {
    return [...this.tracos.values()].map(({ autor, ...risco }) => ({ autor, numero: 0, operacao: { tipo: 'riscar', ...risco } }))
  }

  static daFoto(riscos: Feita[], apagados: string[]) {
    const quadro = new Quadro()
    for (const { autor, operacao } of riscos) quadro.aplicar(autor, operacao)
    quadro.apagados = new Set(apagados)
    return quadro
  }
}
```

As duas regras de conflito moram aqui, e valem para o navegador e para o servidor.

Pense no caso difícil: Bia está no meio de um traço, e Ana passa a borracha nele. Os pontos seguintes de Bia ainda estão viajando. Sem a lista de `apagados`, eles chegariam depois e o traço **renasceria pela metade**.

## A sala

```ts src/servidor/sala.ts
import { doServidor, type Cursor, type DoCliente, type Feita, type Pessoa } from '../nucleo/mensagens.ts'
import { Quadro } from '../nucleo/quadro.ts'
import type { Registro } from './diario.ts'

/** O que a sala precisa de uma conexão. Não importa se é WebSocket ou um objeto de teste. */
export type Linha = { enviar(dados: Uint8Array): void; represado(): number; cortar(motivo: string): void }
type Participante = { linha: Linha; autor: number; nome: string; vistoAte: number; saudado: boolean; entupidoDesde: number }
type Diario = { registros: Registro[]; escrever(novos: Registro[]): Promise<void> }

const REPRESADO_DEMAIS = 128 * 1024
const PACIENCIA = 30_000
const POR_ENVIO = 2000

/**
 * Uma folha de desenho. Ela dá a ordem oficial, guarda no diário e só então conta a todos.
 * Cada participante tem um marcador de até onde já recebeu. Rede lenta, reconexão
 * e chegada de gente nova são o mesmo caso: marcador atrasado.
 */
export function criarSala(diario: Diario, { guardar = 20_000, agora = Date.now } = {}) {
  const quadro = new Quadro()
  const autores = new Map<string, number>()
  const recebidoAte = new Map<number, number>()
  const gravadoAte = new Map<number, number>()
  const presentes = new Set<Participante>()
  const cursores = new Map<number, Cursor>()
  let feitas: Feita[] = []
  let base = 0 // ordem da primeira operação que ainda está em `feitas`
  let fila: Registro[] = []
  let gravando: Promise<void> | null = null
  let presencaMudou = false
  let foto: { ate: number; dados: Uint8Array } | null = null

  const ultima = () => base + feitas.length
  function assentar(feita: Feita) {
    quadro.aplicar(feita.autor, feita.operacao)
    gravadoAte.set(feita.autor, feita.numero)
    feitas.push(feita)
    if (feitas.length < guardar * 2) return
    feitas = feitas.slice(guardar)
    base += guardar
  }
  for (const r of diario.registros) {
    if (r.tipo === 'pessoa') autores.set(r.chave, r.autor)
    else {
      recebidoAte.set(r.feita.autor, r.feita.numero)
      assentar(r.feita)
    }
  }

  /** Manda o que falta a cada um. Quem está no mesmo ponto recebe os mesmos bytes, montados uma vez. */
  function empurrar() {
    const montadas = new Map<number, Uint8Array>()
    const ateOnde = ultima()
    const ponteiros = cursores.size ? doServidor({ tipo: 'cursores', cursores: [...cursores.values()] }) : null
    cursores.clear()
    const pessoas: Pessoa[] = [...presentes].map(({ autor, nome }) => ({ autor, nome }))
    const lista = presencaMudou ? doServidor({ tipo: 'presentes', pessoas }) : null
    presencaMudou = false
    for (const p of presentes) {
      if (!p.saudado) {
        const confirmadoAte = gravadoAte.get(p.autor) ?? 0
        if ((recebidoAte.get(p.autor) ?? 0) > confirmadoAte) {
          presencaMudou = true // ainda há algo dele a caminho do disco: fica para a próxima batida
          continue
        }
        p.linha.enviar(doServidor({ tipo: 'bemvindo', autor: p.autor, confirmadoAte }))
        p.saudado = true
      }
      if (lista) p.linha.enviar(lista)
      if (p.linha.represado() > REPRESADO_DEMAIS) {
        p.entupidoDesde ||= agora()
        if (agora() - p.entupidoDesde > PACIENCIA) p.linha.cortar('conexão parada')
        continue // nada se perde: o marcador fica onde está
      }
      p.entupidoDesde = 0
      if (p.vistoAte < base) {
        if (foto?.ate !== ateOnde) foto = { ate: ateOnde, dados: doServidor({ tipo: 'foto', ate: ateOnde, riscos: quadro.riscos(), apagados: [...quadro.apagados] }) }
        p.linha.enviar(foto.dados)
        p.vistoAte = ateOnde
      } else if (p.vistoAte < ateOnde) {
        let dados = montadas.get(p.vistoAte)
        const trecho = feitas.slice(p.vistoAte - base, p.vistoAte - base + POR_ENVIO)
        if (!dados) montadas.set(p.vistoAte, (dados = doServidor({ tipo: 'feitas', de: p.vistoAte, feitas: trecho })))
        p.linha.enviar(dados)
        p.vistoAte += trecho.length
      }
      if (ponteiros) p.linha.enviar(ponteiros)
    }
  }

  /** Um passo: grava o que chegou desde o anterior e conta a todos. */
  async function bater() {
    if (gravando) return
    if (fila.length) {
      const lote = fila
      fila = []
      gravando = diario.escrever(lote)
      try {
        await gravando
      } finally {
        gravando = null
      }
      for (const r of lote) if (r.tipo === 'feita') assentar(r.feita)
    }
    empurrar()
  }

  return {
    bater,
    quadro,
    ultima,
    entrar(linha: Linha, { chave, nome, vistoAte }: Extract<DoCliente, { tipo: 'entrar' }>) {
      let autor = autores.get(chave)
      if (autor === undefined) {
        autor = autores.size + 1
        autores.set(chave, autor)
        fila.push({ tipo: 'pessoa', autor, chave })
      }
      // A mesma pessoa numa linha nova: a antiga caiu e ainda não sabe, ou é outra aba.
      for (const p of presentes) {
        if (p.autor !== autor) continue
        presentes.delete(p)
        p.linha.cortar('aberto em outro lugar')
      }
      const eu: Participante = { linha, autor, nome, vistoAte: vistoAte > ultima() ? 0 : vistoAte, saudado: false, entupidoDesde: 0 }
      presentes.add(eu)
      presencaMudou = true
      return {
        receber(m: Exclude<DoCliente, { tipo: 'entrar' }>) {
          if (!presentes.has(eu)) return
          if (m.tipo === 'cursor') return void cursores.set(eu.autor, { autor: eu.autor, x: m.x, y: m.y })
          // As boas-vindas já disseram de onde recomeçar. Número repetido ou pulado é defeito ou malícia.
          if (m.numero !== (recebidoAte.get(eu.autor) ?? 0) + 1) throw new RangeError('operação fora de ordem')
          recebidoAte.set(eu.autor, m.numero)
          fila.push({ tipo: 'feita', feita: { autor: eu.autor, numero: m.numero, operacao: m.operacao } })
        },
        sair() {
          if (presentes.delete(eu)) presencaMudou = true
        },
      }
    },
  }
}
```

O caminho de uma operação é sempre este:

**Do dedo até todas as telas**

```fluxo
Chega: confere o número e entra na fila
Batida: a cada 33 ms, o lote vai para o disco
Ordem: cada operação ganha o seu lugar na lista
Envio: cada pessoa recebe do seu marcador em diante
```

## Um marcador no lugar de uma fila

A ideia mais importante deste arquivo é o `vistoAte`. O servidor não guarda uma fila de envio para cada pessoa. Guarda **uma lista só** e um marcador por pessoa, como a fita que marca a página de um livro.

Três problemas viram o mesmo:

- **Chegou gente nova?** O marcador está em zero.
- **A rede caiu e voltou?** O marcador está onde parou.
- **O celular está lento?** O marcador ficou para trás.

Quando o marcador é tão antigo que a lista já foi cortada, a pessoa recebe uma **foto**: o desenho pronto, em vez da história dele.

Quem está no mesmo ponto recebe os mesmos bytes. Com 300 pessoas em dia, a mensagem é montada uma vez.

> [!nao] Ordenar pelo relógio de quem enviou
>
> O relógio de um celular pode estar três minutos adiantado, e os traços dele ficariam sempre por cima. Mesmo com relógios certos, duas mensagens podem ter a mesma hora. O número dado pelo servidor não tem empate.

> [!atencao] Quando isso não basta
>
> Aqui o servidor precisa estar no ar para haver ordem. Se as pessoas têm de editar por horas sem ele, e ver o resultado umas das outras, o caminho é um [CRDT](/conceitos/colaboracao-em-tempo-real). Para um quadro, uma ordem central é mais simples e mais fácil de testar.
