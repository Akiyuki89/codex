> [!definicao]
>
> Uma **mensagem binária** leva os números como a máquina os guarda, sem escrever nomes de campos nem dígitos em texto. Os dois lados combinam antes a **ordem** em que as coisas vêm.

> [!analogia] O telegrama
>
> No telegrama, pagava-se por palavra. Ninguém mandava “Querida mãe, venho por meio desta informar que chegarei na sexta”. Mandava **“CHEGO SEXTA”**. Funcionava porque quem recebia já sabia do assunto. O combinado substitui as palavras.

```animacao
telegrama-curto-websocket
```

## Onde estava o desperdício

Este é um ponto em JSON:

```json
{"traco":1,"n":42,"x":1042,"y":1958,"cor":"#1c5fa8","grossura":12}
```

São 66 letras para dizer dois números que mudaram. A cor e a grossura são as mesmas do ponto anterior, e os nomes dos campos vão junto toda vez.

Fazemos três trocas, da mais importante para a menos:

1. **Juntar.** Os pontos de 33 milissegundos vão numa mensagem só.
2. **Mandar a diferença.** O dedo anda pouco de um ponto a outro. `+3` cabe onde `1042` não cabe.
3. **Escrever em bytes.** Sem nomes, sem aspas.

| O mesmo traço de 100 pontos | Bytes |
| --- | --- |
| JSON, uma mensagem por ponto | 6.526 |
| JSON, inteiro | 994 |
| Bytes, inteiro, com diferenças | 235 |

Olhe a segunda linha. Só juntar já resolveu a maior parte. Se o seu projeto não tem centenas de pessoas, **pare nela** e fique com o JSON, que se lê no navegador.

## Escrever e ler

```ts src/nucleo/bytes.ts
/** Escreve números e textos um atrás do outro, sem espaço sobrando. */
export class Escritor {
  #dados = new Uint8Array(256)
  #fim = 0

  byte(valor: number) {
    if (this.#fim === this.#dados.length) {
      const maior = new Uint8Array(this.#dados.length * 2)
      maior.set(this.#dados)
      this.#dados = maior
    }
    this.#dados[this.#fim++] = valor
    return this
  }
  /** Número inteiro de tamanho variável: até 127 cabe num byte só. */
  numero(valor: number) {
    while (valor > 127) {
      this.byte((valor % 128) | 128)
      valor = Math.floor(valor / 128)
    }
    return this.byte(valor)
  }
  /** Com sinal: 0, -1, 1, -2, 2 viram 0, 1, 2, 3, 4. */
  sinal(valor: number) {
    return this.numero(valor < 0 ? -valor * 2 - 1 : valor * 2)
  }
  bytes(dados: Uint8Array) {
    this.numero(dados.length)
    for (const b of dados) this.byte(b)
    return this
  }
  texto(valor: string) {
    return this.bytes(new TextEncoder().encode(valor))
  }
  pronto() {
    return this.#dados.slice(0, this.#fim)
  }
}

/** Lê na mesma ordem. Mensagem cortada ou exagerada vira erro, nunca leitura inventada. */
export class Leitor {
  #dados: Uint8Array
  #lido = 0
  constructor(dados: Uint8Array) {
    this.#dados = dados
  }
  byte() {
    const valor = this.#dados[this.#lido++]
    if (valor === undefined) throw new RangeError('mensagem cortada')
    return valor
  }
  numero(maximo = 2 ** 40) {
    let valor = 0
    for (let peso = 1; ; peso *= 128) {
      const b = this.byte()
      valor += (b & 127) * peso
      if (valor > maximo) throw new RangeError('número grande demais')
      if (b < 128) return valor
    }
  }
  sinal() {
    const valor = this.numero()
    return valor % 2 ? -(valor + 1) / 2 : valor / 2
  }
  bytes(maximo: number) {
    const tamanho = this.numero(maximo)
    if (this.#lido + tamanho > this.#dados.length) throw new RangeError('mensagem cortada')
    return this.#dados.slice(this.#lido, (this.#lido += tamanho))
  }
  texto(maximo: number) {
    return new TextDecoder('utf-8', { fatal: true }).decode(this.bytes(maximo))
  }
  get posicao() {
    return this.#lido
  }
  get acabou() {
    return this.#lido >= this.#dados.length
  }
}
```

O método `numero` usa sete bits de cada byte para o valor. O oitavo avisa: “ainda tem mais”. Assim, 5 ocupa um byte, e 1.042 ocupa dois.

O método `sinal` resolve os negativos: 0, -1, 1, -2, 2 viram 0, 1, 2, 3, 4. Números perto de zero continuam pequenos, para os dois lados.

## O combinado

```ts src/nucleo/mensagens.ts
import { Escritor, Leitor } from './bytes.ts'

export const LADO = 4096 // o quadro tem 4096 por 4096, em qualquer tela
export const PONTOS_POR_VEZ = 256

/** Riscar acrescenta pontos a um traço. Apagar vale para o traço de qualquer pessoa. */
export type Operacao =
  | { tipo: 'riscar'; traco: number; cor: number; grossura: number; pontos: number[] }
  | { tipo: 'apagar'; autor: number; traco: number }
/** O número é de quem fez: 1, 2, 3... É com ele que se reconhece uma repetição. */
export type Feita = { autor: number; numero: number; operacao: Operacao }
export type Pessoa = { autor: number; nome: string }
export type Cursor = { autor: number; x: number; y: number }

export type DoCliente =
  | { tipo: 'entrar'; chave: string; nome: string; vistoAte: number }
  | { tipo: 'fazer'; numero: number; operacao: Operacao }
  | { tipo: 'cursor'; x: number; y: number }
export type DoServidor =
  | { tipo: 'bemvindo'; autor: number; confirmadoAte: number }
  | { tipo: 'feitas'; de: number; feitas: Feita[] }
  | { tipo: 'foto'; ate: number; riscos: Feita[]; apagados: string[] }
  | { tipo: 'presentes'; pessoas: Pessoa[] }
  | { tipo: 'cursores'; cursores: Cursor[] }

export function escreverOperacao(e: Escritor, o: Operacao) {
  if (o.tipo === 'apagar') return e.byte(1).numero(o.autor).numero(o.traco)
  e.byte(0).numero(o.traco).byte(o.cor).byte(o.grossura).numero(o.pontos.length / 2)
  // Só o primeiro ponto vai inteiro. Os outros são a distância até o anterior.
  for (let i = 0; i < o.pontos.length; i++) e.sinal(o.pontos[i]! - (o.pontos[i - 2] ?? 0))
  return e
}
export function lerOperacao(l: Leitor, maximo = PONTOS_POR_VEZ): Operacao {
  if (l.byte() === 1) return { tipo: 'apagar', autor: l.numero(), traco: l.numero() }
  const [traco, cor, grossura, quantos] = [l.numero(), l.byte(), l.byte(), l.numero(maximo)]
  const pontos: number[] = []
  for (let i = 0; i < quantos * 2; i++) {
    const valor = l.sinal() + (pontos[i - 2] ?? 0)
    if (valor < 0 || valor > LADO) throw new RangeError('ponto fora do quadro')
    pontos.push(valor)
  }
  return { tipo: 'riscar', traco, cor, grossura, pontos }
}
export const escreverFeita = (e: Escritor, f: Feita) => escreverOperacao(e.numero(f.autor).numero(f.numero), f.operacao)
export const lerFeita = (l: Leitor, maximo?: number): Feita => ({ autor: l.numero(), numero: l.numero(), operacao: lerOperacao(l, maximo) })

const lista = <T>(l: Leitor, ler: () => T): T[] => Array.from({ length: l.numero(1e6) }, ler)

export function doCliente(m: DoCliente) {
  const e = new Escritor()
  if (m.tipo === 'entrar') e.byte(0).texto(m.chave).texto(m.nome).numero(m.vistoAte)
  else if (m.tipo === 'fazer') escreverOperacao(e.byte(1).numero(m.numero), m.operacao)
  else e.byte(2).numero(m.x).numero(m.y)
  return e.pronto()
}
export function lerDoCliente(dados: Uint8Array): DoCliente {
  const l = new Leitor(dados)
  const tipo = l.byte()
  if (tipo === 0) return { tipo: 'entrar', chave: l.texto(36), nome: l.texto(60), vistoAte: l.numero() }
  if (tipo === 1) return { tipo: 'fazer', numero: l.numero(), operacao: lerOperacao(l) }
  if (tipo === 2) return { tipo: 'cursor', x: l.numero(LADO), y: l.numero(LADO) }
  throw new RangeError('mensagem desconhecida')
}

export function doServidor(m: DoServidor) {
  const e = new Escritor()
  if (m.tipo === 'bemvindo') e.byte(0).numero(m.autor).numero(m.confirmadoAte)
  else if (m.tipo === 'feitas') {
    e.byte(1).numero(m.de).numero(m.feitas.length)
    for (const f of m.feitas) escreverFeita(e, f)
  } else if (m.tipo === 'foto') {
    e.byte(2).numero(m.ate).numero(m.riscos.length)
    for (const f of m.riscos) escreverFeita(e, f)
    e.numero(m.apagados.length)
    for (const id of m.apagados) e.texto(id)
  } else if (m.tipo === 'presentes') {
    e.byte(3).numero(m.pessoas.length)
    for (const p of m.pessoas) e.numero(p.autor).texto(p.nome)
  } else {
    e.byte(4).numero(m.cursores.length)
    for (const c of m.cursores) e.numero(c.autor).numero(c.x).numero(c.y)
  }
  return e.pronto()
}
export function lerDoServidor(dados: Uint8Array): DoServidor {
  const l = new Leitor(dados)
  switch (l.byte()) {
    case 0: return { tipo: 'bemvindo', autor: l.numero(), confirmadoAte: l.numero() }
    case 1: return { tipo: 'feitas', de: l.numero(), feitas: lista(l, () => lerFeita(l)) }
    case 2: return { tipo: 'foto', ate: l.numero(), riscos: lista(l, () => lerFeita(l, 1e6)), apagados: lista(l, () => l.texto(40)) }
    case 3: return { tipo: 'presentes', pessoas: lista(l, () => ({ autor: l.numero(), nome: l.texto(60) })) }
    case 4: return { tipo: 'cursores', cursores: lista(l, () => ({ autor: l.numero(), x: l.numero(), y: l.numero() })) }
    default: throw new RangeError('mensagem desconhecida')
  }
}
```

Só existem duas operações que mudam o desenho: **riscar** e **apagar**. O cursor é outra coisa: é passageiro, não ganha número e pode se perder.

O quadro tem sempre 4.096 por 4.096 posições. Cada tela converte para o seu tamanho. Se cada um mandasse os pixels da própria tela, o desenho de um celular chegaria torto no monitor.

> [!nao] Confiar no que chega
>
> O servidor recebe bytes de qualquer um. Um número que diz “vêm aí 4 bilhões de pontos” faria um leitor ingênuo reservar memória até cair. Por isso `numero(maximo)` recusa antes de ler, e uma mensagem cortada lança erro. Um teste corta a mensagem em **cada posição possível**.

> [!atencao] E as bibliotecas?
>
> Protocol Buffers e MessagePack fazem isso prontas, e a primeira ainda cuida de versões do contrato. Vale usá-las num projeto maior. Aqui, 79 linhas mostram que não há mágica.
