> [!definicao]
>
> Num **fluxo nos dois sentidos**, a chamada fica aberta. Os dois lados mandam mensagens quando querem, sem esperar a vez. É uma chamada só, que pode durar o dia inteiro.

> [!analogia] O alpinista e a base
>
> O alpinista fala pelo rádio a cada parada: “ponto 12, tudo bem”. A base responde de vez em quando: “ouvimos **até o 10**”. Uma nuvem corta o sinal. Quando volta, ele não começa a contar a subida do zero. Repete do 11 em diante.

```animacao
alpinista-e-a-base-grpc
```

## O aplicativo do entregador

```ts src/entregador.ts
import type { ClientDuplexStream } from '@grpc/grpc-js'
import { ligar } from './contrato.ts'
import type { Ponto } from './dominio/cidade.ts'
import type { AcompanharRequest } from './gerado/frota/v1/AcompanharRequest.ts'
import type { AcompanharResponse__Output } from './gerado/frota/v1/AcompanharResponse.ts'
import type { Entrega__Output } from './gerado/frota/v1/Entrega.ts'

const GUARDA = 600 // dez minutos de posições sem rede

/** O aplicativo do entregador. A linha cai, ele volta, e reenvia o que não foi confirmado. */
export function criarEntregador(endereco: string, id: string, aoReceber: (entrega: Entrega__Output) => void = () => {}) {
  const cliente = ligar.rastreio(endereco)
  const guardadas: AcompanharRequest[] = []
  let linha: ClientDuplexStream<AcompanharRequest, AcompanharResponse__Output> | null = null
  let sequencia = 0
  let quedas = 0
  let entregaAtual = ''
  let relogio: NodeJS.Timeout | undefined
  let fechado = false

  function conectar() {
    const nova = (linha = cliente.acompanhar())
    for (const posicao of guardadas) nova.write(posicao)
    nova.on('data', ({ confirmadaAte, entrega }) => {
      quedas = 0
      while (guardadas[0] && guardadas[0].sequencia! <= confirmadaAte) guardadas.shift()
      if (!entrega || entrega.id === entregaAtual) return
      entregaAtual = entrega.id
      aoReceber(entrega)
    })
    nova.on('error', () => {}) // o status vem logo depois e cuida da volta
    nova.on('status', () => {
      linha = null
      if (fechado) return
      relogio = setTimeout(conectar, Math.min(5000, 100 * 2 ** quedas++) * (0.5 + Math.random() / 2))
    })
  }
  conectar()

  return {
    andar(ponto: Ponto, bateria?: number) {
      const posicao: AcompanharRequest = { entregadorId: id, sequencia: ++sequencia, ponto, veiculo: 'VEICULO_MOTO', ...(bateria === undefined ? {} : { bateria }) }
      guardadas.push(posicao)
      if (guardadas.length > GUARDA) guardadas.shift() // sem rede por muito tempo, o começo do trajeto se perde
      linha?.write(posicao)
    },
    pendentes: () => guardadas.length,
    fechar() {
      fechado = true
      clearTimeout(relogio)
      linha?.end()
      setTimeout(() => cliente.close(), 200)
    },
  }
}
```

A lista `guardadas` tem o que foi enviado e ainda não foi confirmado. Ao voltar, tudo o que está nela é reenviado. A central ignora os números que já conhece.

Ela guarda no máximo 600 posições, dez minutos de estrada. É uma escolha: num túnel muito longo, o começo do trajeto se perde, e o celular não fica sem memória.

A primeira resposta da central traz também a entrega em andamento. Se a linha caiu bem na hora do aviso, ele chega na volta.

## O evento certo

A primeira versão esperava o evento `close` para religar. O teste derrubou a central, e o entregador **nunca voltou**. Numa linha contínua do lado do cliente, o `close` pode não vir. O evento que sempre fecha a conversa é o `status`, com o código final.

Do lado do servidor havia um parente desse erro. Para recusar uma posição sem lugar, usávamos `linha.destroy(erro)`. O `destroy` fechava antes de mandar o motivo, e o cliente ficava esperando para sempre. O certo é `linha.emit('error', erro)`.

Os dois só apareceram porque havia testes para a queda e para a recusa.

## O painel

Um painel não quer a história. Quer saber **onde cada moto está agora**.

```ts src/dominio/painel.ts
import type { Ponto } from './cidade.ts'

/** O mapa quer a última posição, e não a história. Tela lenta recebe menos vezes, nunca atrasado. */
export function criarPainel(escrever: (posicoes: { entregadorId: string; ponto: Ponto }[]) => boolean, espera = 100) {
  const novas = new Map<string, Ponto>()
  let livre = true
  let agendado: NodeJS.Timeout | undefined
  const mandar = () => {
    agendado = undefined
    if (!livre || !novas.size) return
    const posicoes = [...novas].map(([entregadorId, ponto]) => ({ entregadorId, ponto }))
    novas.clear()
    livre = escrever(posicoes) // falso quer dizer: a fila de saída encheu, espere o aviso
  }
  return {
    anotar(id: string, ponto: Ponto) {
      novas.set(id, ponto)
      agendado ??= setTimeout(mandar, espera)
    },
    liberar() {
      livre = true
      mandar()
    },
    parar: () => clearTimeout(agendado),
  }
}
```

Quando a rede do painel engasga, `write` devolve falso. O painel para de escrever e continua anotando. Cada posição nova substitui a anterior no mapa. No `drain`, vai uma mensagem só, com o que vale naquele momento.

No teste, 300 posições chegaram de uma vez, e a tela recebeu menos de dez mensagens. A última estava certa.

> [!nao] Ignorar o que o `write` devolve
>
> O código funciona do mesmo jeito, e a memória da central cresce a cada painel lento. O pior é o efeito na tela: ela mostra tudo, em ordem, com cada vez mais atraso.

> [!atencao] Quando não usar uma linha contínua
>
> Se a posição só interessa a cada minuto, uma chamada comum por minuto é mais simples. Linhas abertas complicam a troca de versão e a divisão entre servidores: quem está ligado num fica nele. Use quando os dois lados falam bastante.
