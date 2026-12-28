> [!definicao]
>
> Aqui, **retomar** é voltar de uma queda sem perder e sem repetir nada. O cliente guarda uma cópia do que mandou, até ter certeza. O servidor sabe dizer o que já recebeu.

> [!analogia] O caderninho do feirante
>
> Seu Olavo manda caixas de fruta pelo caminhão e anota cada uma, numerada, no caderninho. O caminhão quebra na estrada. Ele liga para o mercado: “até qual caixa chegou aí?”. **“Até a 41.”** Ele risca até a 41 e manda de novo da 42 em diante. Nenhuma se perde, nenhuma chega dobrada.

```animacao
caixas-do-feirante-websocket
```

## O lado de quem desenha

```ts src/cliente/sessao.ts
import { doCliente, lerDoServidor, PONTOS_POR_VEZ, type Cursor, type Operacao, type Pessoa } from '../nucleo/mensagens.ts'
import { Quadro } from '../nucleo/quadro.ts'

export type Estado = 'ligando' | 'ligado' | 'esperando' | 'encerrado'
type Pendente = { numero: number; operacao: Operacao; saiuPor: WebSocket | null }
const REPRESADO_DEMAIS = 32 * 1024

/**
 * A conversa com o servidor. Tudo o que a pessoa faz entra na lista de pendentes
 * e só sai quando volta na ordem oficial. A conexão pode cair quantas vezes quiser.
 */
export class Sessao {
  quadro = new Quadro()
  pendentes: Pendente[] = []
  estado: Estado = 'ligando'
  autor = 0
  vistoAte = 0
  aoMudar: (o: 'nada' | 'pontos' | 'tudo') => void = () => {}
  aoVer: (o: { pessoas?: Pessoa[]; cursores?: Cursor[]; estado?: Estado }) => void = () => {}
  #soquete: WebSocket | null = null
  #numero = 0
  #quedas = 0
  #dentro = false
  #relogio: ReturnType<typeof setTimeout> | undefined
  #endereco: string
  #chave: string
  #nome: string

  constructor(endereco: string, chave: string, nome: string) {
    this.#endereco = endereco
    this.#chave = chave
    this.#nome = nome
    this.#ligar()
  }

  fazer(operacao: Operacao) {
    if (!this.#juntar(operacao)) this.pendentes.push({ numero: ++this.#numero, operacao, saiuPor: null })
    this.#escoar()
  }
  /** Sem rede, os pedaços do mesmo traço viram um só. Nunca mexe no que já saiu: o servidor pode ter recebido. */
  #juntar(nova: Operacao) {
    const ultima = this.pendentes.at(-1)
    if (!ultima || ultima.saiuPor || nova.tipo === 'apagar' || ultima.operacao.tipo === 'apagar') return false
    if (ultima.operacao.traco !== nova.traco || ultima.operacao.pontos.length + nova.pontos.length > PONTOS_POR_VEZ * 2) return false
    ultima.operacao.pontos.push(...nova.pontos)
    return true
  }
  /** O nome de um traço novo é o número da operação que o começa. Assim ele não se repete nem depois de recarregar. */
  proximoTraco() {
    return this.#numero + 1
  }
  /** O cursor é passageiro: se não der para mandar agora, não vale a pena mandar depois. */
  apontar(x: number, y: number) {
    if (this.#dentro && this.#soquete!.bufferedAmount === 0) this.#soquete!.send(doCliente({ tipo: 'cursor', x, y }))
  }
  encerrar() {
    this.#mudar('encerrado')
    clearTimeout(this.#relogio)
    this.#soquete?.close()
  }

  #mudar(estado: Estado) {
    this.estado = estado
    this.aoVer({ estado })
  }
  #ligar() {
    this.#mudar('ligando')
    const soquete = (this.#soquete = new WebSocket(this.#endereco))
    soquete.binaryType = 'arraybuffer'
    soquete.onopen = () => soquete.send(doCliente({ tipo: 'entrar', chave: this.#chave, nome: this.#nome, vistoAte: this.vistoAte }))
    soquete.onmessage = ({ data }) => this.#receber(new Uint8Array(data as ArrayBuffer))
    soquete.onclose = ({ code }) => {
      this.#dentro = false
      if (this.estado === 'encerrado') return
      if (code === 4001) return this.#mudar('encerrado') // aberto em outra aba: insistir viraria briga
      this.#mudar('esperando')
      // Espera cada vez mais, com sorteio, para a turma toda não voltar no mesmo instante.
      const teto = Math.min(15_000, 250 * 2 ** this.#quedas++)
      this.#relogio = setTimeout(() => this.#ligar(), teto * (0.5 + Math.random() / 2))
    }
  }
  #receber(dados: Uint8Array) {
    const m = lerDoServidor(dados)
    if (m.tipo === 'bemvindo') {
      this.autor = m.autor
      this.#confirmar(m.confirmadoAte)
      this.#numero = Math.max(this.#numero, m.confirmadoAte)
      this.#dentro = true
      this.#quedas = 0
      this.#mudar('ligado')
      this.#escoar()
    } else if (m.tipo === 'feitas') {
      if (m.de === 0) this.quadro = new Quadro()
      let mudou: 'nada' | 'pontos' | 'tudo' = m.de === 0 ? 'tudo' : 'nada'
      for (const { autor, numero, operacao } of m.feitas) {
        const efeito = this.quadro.aplicar(autor, operacao)
        if (efeito === 'tudo' || mudou === 'nada') mudou = efeito
        if (autor === this.autor) this.#confirmar(numero)
      }
      this.vistoAte = m.de + m.feitas.length
      this.aoMudar(mudou)
      this.#escoar()
    } else if (m.tipo === 'foto') {
      this.quadro = Quadro.daFoto(m.riscos, m.apagados)
      this.vistoAte = m.ate
      this.aoMudar('tudo')
    } else if (m.tipo === 'presentes') this.aoVer({ pessoas: m.pessoas })
    else this.aoVer({ cursores: m.cursores })
  }
  #confirmar(ate: number) {
    while (this.pendentes[0] && this.pendentes[0].numero <= ate) this.pendentes.shift()
  }
  #escoar() {
    if (!this.#dentro) return
    for (const p of this.pendentes) {
      if (p.saiuPor === this.#soquete) continue // o que saiu por uma linha que caiu vai de novo
      if (this.#soquete!.bufferedAmount > REPRESADO_DEMAIS) return // o resto vai quando chegar resposta
      this.#soquete!.send(doCliente({ tipo: 'fazer', numero: p.numero, operacao: p.operacao }))
      p.saiuPor = this.#soquete
    }
  }
}
```

A lista `pendentes` é o caderninho. Repare em três decisões:

- **Nada é apagado no envio.** `send` só entrega a mensagem ao sistema. Ela ainda pode se perder no caminho.
- **`#juntar` não mexe no que já saiu.** O servidor talvez tenha recebido a operação 42 com dois pontos. Se ela crescesse para dez, os oito novos sumiriam.
- **A espera cresce e tem sorteio.** Se 300 pessoas caem juntas, elas não voltam no mesmo instante.

O código 4001 é nosso: quer dizer “você abriu o quadro em outra aba”. Nesse caso, a primeira aba para. Se insistisse, as duas ficariam se derrubando para sempre.

## O lado que promete

```ts src/servidor/diario.ts
import { existsSync, readFileSync } from 'node:fs'
import { open, truncate } from 'node:fs/promises'
import { Escritor, Leitor } from '../nucleo/bytes.ts'
import { escreverFeita, lerFeita, type Feita } from '../nucleo/mensagens.ts'

/** Tudo o que não pode se perder: quem é quem e o que foi feito, na ordem. */
export type Registro = { tipo: 'pessoa'; autor: number; chave: string } | { tipo: 'feita'; feita: Feita }

/** Um arquivo que só cresce no fim. Se o processo cair no meio de uma escrita, a sobra é cortada. */
export async function abrirDiario(caminho: string) {
  const dados = existsSync(caminho) ? new Uint8Array(readFileSync(caminho)) : new Uint8Array()
  const registros: Registro[] = []
  let inteiro = 0
  const l = new Leitor(dados)
  try {
    while (!l.acabou) {
      const pedaco = l.bytes(1e6)
      const r = new Leitor(pedaco)
      registros.push(r.byte() === 0 ? { tipo: 'pessoa', autor: r.numero(), chave: r.texto(36) } : { tipo: 'feita', feita: lerFeita(r) })
      inteiro = l.posicao
    }
  } catch {
    await truncate(caminho, inteiro)
  }
  const arquivo = await open(caminho, 'a')

  return {
    registros,
    async escrever(novos: Registro[]) {
      const e = new Escritor()
      for (const r of novos) {
        const p = new Escritor()
        if (r.tipo === 'pessoa') p.byte(0).numero(r.autor).texto(r.chave)
        else escreverFeita(p.byte(1), r.feita)
        e.bytes(p.pronto())
      }
      await arquivo.appendFile(e.pronto())
    },
    fechar: () => arquivo.close(),
  }
}
```

O diário é um arquivo que só cresce no fim. Cada registro começa com o próprio tamanho. Se o processo morrer no meio de uma escrita, a leitura percebe a sobra e a corta.

A ordem das coisas na [sala](/conceitos/quadro-branco-com-websocket-ordem) é o que dá valor à palavra “confirmado”:

1. Escreve no diário.
2. Dá o número de ordem.
3. Conta a todos.

Ao contrário, haveria um instante em que o servidor diz “está guardado” sem estar. Se caísse ali, o cliente já teria riscado a caixa do caderninho.

## Um erro que quase passou

Na primeira versão, quem voltava rápido recebia como confirmado tudo o que o servidor tinha **recebido**, e não o que tinha **escrito**. A janela era de poucos milissegundos.

Hoje, as boas-vindas esperam. Enquanto houver algo daquela pessoa a caminho do disco, ela não é saudada. Um teste segura o disco com a mão e confere.

> [!nao] Reenviar sem numerar
>
> “Na dúvida, manda de novo” duplica. O servidor pode ter recebido e a **resposta** ter se perdido. Sem número, ele não tem como saber que é a mesma coisa.

> [!atencao] Até onde vai a promessa
>
> O diário protege da queda do **programa**. Numa queda de energia, o sistema ainda pode ter alguns segundos de escrita na memória. Para cobrir isso, chame `sync` no arquivo a cada lote e aceite a demora. E os pendentes moram na memória da aba: fechar a aba sem rede perde o que não foi.
