> [!definicao]
>
> Nesta arquitetura, a regra de cada serviço é uma **função pura**: dadas as mesmas entradas, devolve sempre a mesma resposta e não mexe em nada. Quem guarda, envia e recebe fica do lado de fora.

> [!analogia] Bilhetes na geladeira
>
> "Acabou o leite" é um **fato**: ninguém discute. "Compre leite" é uma **ordem**: a pessoa pode responder que a padaria fechou. A casa funciona quando todos sabem qual tipo de bilhete estão lendo.

```animacao
bilhetes-na-geladeira-rabbitmq
```

## As mensagens

```ts src/dominio/mensagens.ts
/** Um fato já aconteceu, e ninguém pode recusá-lo. */
export type Fato =
  | { tipo: 'pedido.feito'; pedido: string; cliente: string; centavos: number; lojas: string[] }
  | { tipo: 'loja.aceitou' | 'loja.recusou' | 'loja.pronta'; pedido: string; loja: string }
  | { tipo: 'caixa.cobrou' | 'caixa.recusou' | 'caixa.estornou'; pedido: string }
  | { tipo: 'prazo.venceu'; pedido: string; etapa: string }

/** Uma ordem pede algo a alguém, que pode dizer não. */
export type Ordem =
  | { tipo: 'loja.reservar' | 'loja.liberar' | 'loja.assar'; pedido: string; loja: string }
  | { tipo: 'caixa.cobrar'; pedido: string; centavos: number }
  | { tipo: 'caixa.estornar'; pedido: string }
  | { tipo: 'prazo.contar'; pedido: string; etapa: string; prazo: 'curto' | 'longo' }

export type Conteudo = Fato | Ordem

export class RegraQuebrada extends Error {}
```

Os nomes ajudam: fato no passado (`aceitou`, `cobrou`), ordem no infinitivo (`reservar`, `cobrar`). Uma ordem tem **um** destino. Um fato pode interessar a muitos, e quem o conta não precisa saber quem ouve.

## As portas

```ts src/aplicacao/portas.ts
import type { Conteudo } from '../dominio/mensagens.ts'

/** O caderno de um serviço: o que ele sabe, o que já leu e o que falta enviar. */
export interface Caderno {
  ler<E>(chave: string): E | undefined
  /**
   * Num gesto só: risca a mensagem como lida, guarda o estado novo e anota o que enviar.
   * Se a mensagem já estava riscada, não faz nada.
   */
  anotar<E>(mensagem: string, chave: string, mudar: (atual: E | undefined) => [E, Conteudo[]] | null): void
}

/** O serviço de pagamento. A chave repetida devolve a mesma resposta, sem cobrar de novo. */
export interface Banco {
  cobrar(chave: string, centavos: number): Promise<{ aprovado: boolean }>
  estornar(chave: string): Promise<void>
}

export type Recebida = { id: string; conteudo: Conteudo }
```

O `anotar` é o coração do projeto. Ele junta três coisas em **um gesto**:

1. riscar a mensagem como lida;
2. guardar o estado novo;
3. anotar o que precisa ser enviado.

Ou as três acontecem, ou nenhuma. Quase todos os perigos moram nas frestas entre elas.

## Os serviços

```ts src/aplicacao/servicos.ts
import { atenderBalcao, tirarDoForno, type Cozinha } from '../dominio/cozinha.ts'
import { RegraQuebrada, type Conteudo, type Fato } from '../dominio/mensagens.ts'
import { avancar, type Pedido } from '../dominio/saga.ts'
import type { Banco, Caderno, Recebida } from './portas.ts'

/** A central conduz a saga: ouve fatos e dá ordens. */
export function criarCentral(caderno: Caderno, bairros: Record<string, string[]>) {
  const atender = (id: string, fato: Fato) => caderno.anotar<Pedido>(id, fato.pedido, (p) => avancar(p, fato))
  return {
    ver: (pedido: string) => caderno.ler<Pedido>(pedido),
    receber(pedido: string, { cliente, bairro, centavos }: { cliente: string; bairro: string; centavos: number }) {
      const lojas = bairros[bairro]
      if (!lojas) throw new RegraQuebrada('Não entregamos nesse bairro')
      if (!cliente || !Number.isSafeInteger(centavos) || centavos < 1) throw new RegraQuebrada('O pedido precisa de cliente e valor em centavos')
      atender(`pedido-${pedido}`, { tipo: 'pedido.feito', pedido, cliente, centavos, lojas })
    },
    async atender({ id, conteudo }: Recebida) {
      atender(id, conteudo as Fato)
    },
  }
}

type DaLoja = Extract<Conteudo, { loja: string }>

export function criarLoja(caderno: Caderno, vagas: number, assar: (pedido: string) => Promise<void>) {
  return {
    async balcao({ id, conteudo }: Recebida) {
      caderno.anotar<Cozinha>(id, 'cozinha', (c) => atenderBalcao(c, conteudo as DaLoja & { tipo: 'loja.reservar' }, vagas))
    },
    async forno({ id, conteudo }: Recebida) {
      const { pedido, loja } = conteudo as DaLoja
      if (caderno.ler<Cozinha>('cozinha')?.ocupadas.includes(pedido)) await assar(pedido)
      caderno.anotar<Cozinha>(id, 'cozinha', (c) => tirarDoForno(c, pedido, loja))
    },
  }
}

type Conta = 'cobrada' | 'recusada' | 'estornada'

export function criarCaixa(caderno: Caderno, banco: Banco) {
  return {
    async atender({ id, conteudo }: Recebida) {
      const { pedido } = conteudo
      const conta = caderno.ler<Conta>(pedido)

      if (conteudo.tipo === 'caixa.cobrar') {
        if (conta) return // já cobrada, ou desistiram antes de cobrar
        const { aprovado } = await banco.cobrar(pedido, conteudo.centavos)
        caderno.anotar<Conta>(id, pedido, (agora) => {
          // Desistiram enquanto o banco pensava: a cobrança entrou, e precisa sair.
          if (agora === 'estornada') return aprovado ? ['cobrada', [{ tipo: 'caixa.estornar', pedido }]] : null
          return aprovado ? ['cobrada', [{ tipo: 'caixa.cobrou', pedido }]] : ['recusada', [{ tipo: 'caixa.recusou', pedido }]]
        })
      }
      if (conteudo.tipo === 'caixa.estornar') {
        if (conta === 'cobrada') await banco.estornar(pedido)
        caderno.anotar<Conta>(id, pedido, () => ['estornada', [{ tipo: 'caixa.estornou', pedido }]])
      }
    },
  }
}
```

A central tem uma linha: chama a regra e anota. O caixa é mais delicado, porque fala com o banco no meio do caminho. Nesse tempo, o pedido pode ter sido cancelado. Repare no comentário "desistiram enquanto o banco pensava": o dinheiro entrou numa conta que já estava encerrada, e o próprio caixa pede a devolução.

O forno segura a mensagem **enquanto a pizza assa**. Se a loja cair com ela lá dentro, o RabbitMQ entrega de novo quando a loja voltar.

## O balcão da central

```ts src/infra/servidor.ts
import { createServer, type ServerResponse } from 'node:http'
import { text } from 'node:stream/consumers'
import type { criarCentral } from '../aplicacao/servicos.ts'
import { RegraQuebrada } from '../dominio/mensagens.ts'

const json = (res: ServerResponse, status: number, corpo: unknown) =>
  void res.writeHead(status, { 'content-type': 'application/json; charset=utf-8' }).end(JSON.stringify(corpo))

export function criarServidor(central: ReturnType<typeof criarCentral>) {
  return createServer(async (req, res) => {
    const [, area, id] = (req.url ?? '/').split('/').map(decodeURIComponent)
    try {
      if (area !== 'pedidos' || !id) return json(res, 404, { erro: 'Endereço não encontrado' })
      if (req.method === 'PUT') central.receber(id, JSON.parse(await text(req)))
      const pedido = central.ver(id)
      return pedido ? json(res, req.method === 'PUT' ? 202 : 200, pedido) : json(res, 404, { erro: 'Pedido não encontrado' })
    } catch (erro) {
      if (erro instanceof RegraQuebrada || erro instanceof SyntaxError) return json(res, 400, { erro: erro.message })
      console.error(erro)
      json(res, 500, { erro: 'Erro interno' })
    }
  })
}
```

O pedido entra por HTTP, vai para o caderno e a resposta sai: **202**, recebido. O RabbitMQ não participa desse momento. Com o correio fora do ar, a rede continua aceitando pedidos, que seguem viagem depois.

## O lugar que monta tudo

```ts src/montar.ts
import { setTimeout as esperar } from 'node:timers/promises'
import { criarCaixa, criarCentral, criarLoja } from './aplicacao/servicos.ts'
import { bancoHttp } from './infra/banco-http.ts'
import { cadernoNoSqlite } from './infra/caderno-no-sqlite.ts'
import { ligarCorreio } from './infra/correio.ts'
import { criarServidor } from './infra/servidor.ts'
import type { Prazos } from './infra/topologia.ts'

export type Comum = { url: string; arquivo: string; prazos: Prazos }

/** Abre o caderno, liga o correio e devolve como desligar os dois. */
async function ligar(nome: string, { url, arquivo, prazos }: Comum, ouvir: (caderno: ReturnType<typeof cadernoNoSqlite>) => Parameters<typeof ligarCorreio>[0]['ouvintes'], loja?: string) {
  const caderno = cadernoNoSqlite(arquivo)
  const correio = await ligarCorreio({ url, nome, caderno, ouvintes: ouvir(caderno), prazos, loja })
  const faxina = setInterval(caderno.limpar, 3_600_000)
  return async () => {
    clearInterval(faxina)
    await correio.desligar()
    caderno.fechar()
  }
}

export async function ligarCentral(comum: Comum, bairros: Record<string, string[]>) {
  let central!: ReturnType<typeof criarCentral>
  const desligar = await ligar('central', comum, (caderno) => {
    central = criarCentral(caderno, bairros)
    return [{ fila: 'central', juntas: 50, atender: central.atender }]
  })
  return { central, servidor: criarServidor(central), desligar }
}

export async function ligarCaixa(comum: Comum, banco: string) {
  // Quase todo o tempo é espera pelo banco: vinte cobranças ao mesmo tempo cabem com folga.
  return { desligar: await ligar('caixa', comum, (caderno) => [{ fila: 'caixa', juntas: 20, atender: criarCaixa(caderno, bancoHttp(banco)).atender }]) }
}

export async function ligarLoja(comum: Comum, nome: string, { vagas, fornos, assarMs }: { vagas: number; fornos: number; assarMs: number }) {
  const desligar = await ligar(`loja ${nome}`, comum, (caderno) => {
    const loja = criarLoja(caderno, vagas, () => esperar(assarMs))
    return [
      { fila: `loja.${nome}.balcao`, juntas: 50, atender: loja.balcao },
      { fila: `loja.${nome}.forno`, juntas: fornos, atender: loja.forno }, // só pega a pizza que cabe no forno
    ]
  }, nome)
  return { desligar }
}
```

Três serviços, uma função `ligar`. Cada um diz só o que ouve, quantas mensagens segura e quem as atende. No `forno`, o número de mensagens na mão é o **número de fornos**: a loja nunca pega uma pizza que não tem onde assar.

> [!nao] Um banco para todos os serviços
>
> Parece prático a loja consultar a tabela da central. No dia em que a central mudar uma coluna, as lojas param, e os serviços só eram separados no desenho. Cada um guarda o que precisa, e pergunta por mensagem.

> [!atencao] Mais difícil de acompanhar
>
> Num programa só, você lê a função de cima a baixo. Aqui, a história do pedido passa por três. Por isso a saga fica **inteira em um arquivo**, na central. Se cada loja decidisse o próximo passo, ninguém saberia dizer onde um pedido parou.
