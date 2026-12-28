> [!definicao]
>
> **Autenticar** é saber quem é a pessoa. **Autorizar** é decidir se ela pode fazer aquilo, com aquele objeto. A primeira acontece na entrada. A segunda, em **todo pedido**, e é a que mais se esquece.

> [!analogia] A pulseira da maternidade
>
> Ter crachá deixa você entrar no hospital. Para levar o bebê, a enfermeira compara **a sua pulseira com a dele**, toda vez, mesmo que tenha visto você ontem. Crachá diz que você é visitante. A pulseira diz que aquele bebê é seu.

```animacao
pulseira-da-maternidade-devsecops
```

## A sessão

```ts src/sessao.ts
import { createHmac, randomUUID, timingSafeEqual } from 'node:crypto'
import type { Pessoa } from './nucleo.ts'

/** Chaves no formato "k2:segredo,k1:segredo". A primeira assina, e todas conferem. Tirar uma da lista derruba o que ela assinou. */
export function sessoes(chaves: string, validade = 8 * 3600_000, agora = Date.now) {
  const mapa = new Map(chaves.split(',').map((par) => par.split(':') as [string, string]))
  for (const [nome, segredo] of mapa) if (!segredo || segredo.length < 32) throw new Error(`chave ${nome} curta demais`)
  const [atual] = mapa.keys()
  const assinar = (nome: string, corpo: string) => createHmac('sha256', mapa.get(nome)!).update(`${nome}.${corpo}`).digest('base64url')

  return {
    abrir(pessoa: Pessoa): { numero: string; texto: string } {
      const numero = randomUUID().slice(0, 8) // aparece no diário, e liga cada ação à entrada dela
      const corpo = Buffer.from(JSON.stringify({ ...pessoa, numero, ate: agora() + validade })).toString('base64url')
      return { numero, texto: `${atual}.${corpo}.${assinar(atual, corpo)}` }
    },
    ler(texto = ''): { pessoa: Pessoa; numero: string } | { recusa: 'sem-sessao' | 'chave-aposentada' | 'assinatura' | 'vencida' } {
      const [nome, corpo, assinatura] = texto.split('.')
      if (!assinatura) return { recusa: 'sem-sessao' }
      if (!mapa.has(nome)) return { recusa: 'chave-aposentada' }
      const certa = Buffer.from(assinar(nome, corpo)), veio = Buffer.from(assinatura)
      if (certa.length !== veio.length || !timingSafeEqual(certa, veio)) return { recusa: 'assinatura' }
      const { id, papel, numero, ate } = JSON.parse(Buffer.from(corpo, 'base64url').toString())
      return ate > agora() ? { pessoa: { id, papel }, numero } : { recusa: 'vencida' }
    },
  }
}
```

- **A assinatura** impede que alguém troque `cliente` por `gerente` no próprio cookie.
- **O nome da chave** (`k2.`) vai na frente. Com ele, duas chaves podem valer ao mesmo tempo durante a troca, e uma chave vazada pode ser derrubada sozinha.
- **`numero`** liga cada ação do diário à entrada que a permitiu. Guarde essa ideia: ela resolve o incidente.
- **`timingSafeEqual`** compara sem parar na primeira letra diferente. O tempo de resposta não ajuda quem está adivinhando.

## A loja

```ts src/loja.ts
import { createReadStream, existsSync } from 'node:fs'
import { createServer, type IncomingMessage } from 'node:http'
import type { abrir } from './banco.ts'
import { CABECALHOS, diario, freio, limpo } from './borda.ts'
import { podeVer, totalizar } from './nucleo.ts'
import { sessoes } from './sessao.ts'

type Opcoes = { banco: ReturnType<typeof abrir>; chaves: string; origem: string; fotos: string }
class Recusa extends Error { status: number; constructor(status: number, motivo: string) { super(motivo); this.status = status } }

async function lerCorpo(pedido: IncomingMessage) {
  let texto = ''
  for await (const parte of pedido) if ((texto += parte).length > 10_000) throw new Recusa(413, 'grande demais')
  try { return JSON.parse(texto) } catch { throw new Recusa(400, 'não entendi o pedido') }
}

export function criarLoja({ banco, chaves, origem, fotos }: Opcoes) {
  const sessao = sessoes(chaves), porta = freio()

  return createServer(async (pedido, resposta) => {
    const url = new URL(pedido.url!, 'http://loja'), de = pedido.socket.remoteAddress ?? ''
    const responder = (status: number, corpo: unknown, tipo = 'application/json', extra = {}) =>
      resposta.writeHead(status, { ...CABECALHOS, 'content-type': tipo, ...extra }).end(tipo === 'application/json' ? JSON.stringify(corpo) : corpo)
    const quem = () => {
      const lida = sessao.ler(/(?:^|; )sessao=([^;]+)/.exec(pedido.headers.cookie ?? '')?.[1])
      if ('pessoa' in lida) return { ...lida.pessoa, sessao: lida.numero }
      if (lida.recusa !== 'sem-sessao') diario('sessao-recusada', { motivo: lida.recusa, de })
      throw new Recusa(401, 'entre na sua conta')
    }
    try {
      // Pedido que muda algo precisa vir da nossa página. Navegador nenhum deixa um site mentir a origem.
      if (pedido.method === 'POST' && pedido.headers.origin !== origem) throw new Recusa(403, 'origem estranha')
      switch (`${pedido.method} ${url.pathname}`) {
        case 'GET /saude': return responder(200, { ok: true })
        case 'GET /produtos': return responder(200, banco.buscar(url.searchParams.get('busca') ?? ''))
        case 'GET /produto': {
          const produto = banco.produto(Number(url.searchParams.get('id')))
          if (!produto) throw new Recusa(404, 'não achei')
          const lista = banco.avaliacoes(Number(produto.id)).map((a) => `<li>${limpo(a.texto)}</li>`).join('')
          return responder(200, `<!doctype html><title>${limpo(produto.nome)}</title><ul>${lista}</ul>`, 'text/html; charset=utf-8')
        }
        case 'GET /foto': {
          const nome = url.searchParams.get('nome') ?? ''
          // Lista do que é permitido: letras, números e hífen. Barra e ponto nem chegam ao disco.
          if (!/^[a-z0-9-]{1,40}$/.test(nome) || !existsSync(`${fotos}/${nome}.svg`)) throw new Recusa(404, 'não achei')
          resposta.writeHead(200, { ...CABECALHOS, 'content-type': 'image/svg+xml' })
          return createReadStream(`${fotos}/${nome}.svg`).pipe(resposta)
        }
        case 'POST /entrar': {
          const { email = '', senha = '' } = await lerCorpo(pedido), chave = `${email}|${de}`
          if (porta.preso(chave)) throw new Recusa(429, 'muitas tentativas, espere 15 minutos')
          const pessoa = banco.conferirSenha(String(email), String(senha))
          if (!pessoa) {
            porta.errou(chave)
            diario('entrada-recusada', { de })
            throw new Recusa(401, 'e-mail ou senha não conferem')
          }
          porta.acertou(chave)
          const { numero, texto } = sessao.abrir(pessoa)
          diario('entrou', { pessoa: pessoa.id, papel: pessoa.papel, sessao: numero, de })
          return responder(200, { ok: true }, 'application/json', {
            'set-cookie': `sessao=${texto}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=28800`,
          })
        }
        case 'POST /avaliacoes': {
          quem()
          const { produto, texto } = await lerCorpo(pedido)
          banco.avaliar(Number(produto), String(texto).slice(0, 500))
          return responder(201, { ok: true })
        }
        case 'POST /pedidos': {
          const pessoa = quem(), total = totalizar((await lerCorpo(pedido)).itens, banco.preco)
          if (total === null) throw new Recusa(422, 'confira os itens')
          return responder(201, { id: banco.criarPedido(pessoa.id, total), total })
        }
        case 'GET /pedido': {
          const pessoa = quem(), achado = banco.pedido(Number(url.searchParams.get('id')))
          // Pedido alheio responde o mesmo que pedido inexistente.
          if (!achado || !podeVer(achado, pessoa)) throw new Recusa(404, 'não achei')
          return responder(200, achado)
        }
        case 'GET /gerencia/vendas': {
          const pessoa = quem()
          if (pessoa.papel !== 'gerente') throw new Recusa(403, 'só a gerência')
          diario('viu-vendas', { pessoa: pessoa.id, sessao: pessoa.sessao, de })
          return responder(200, banco.vendas())
        }
        default: throw new Recusa(404, 'não achei')
      }
    } catch (erro) {
      if (erro instanceof Recusa) return responder(erro.status, { motivo: erro.message })
      diario('erro-interno', { mensagem: (erro as Error).message }) // o detalhe fica aqui dentro
      responder(500, { motivo: 'falhou aqui dentro' })
    }
  })
}
```

## O que olhar

| Defesa | Onde | Por quê |
| --- | --- | --- |
| Dono do pedido | `podeVer` | 404, e não 403: um 403 confirmaria que o pedido existe |
| Preço | `totalizar(…, banco.preco)` | O navegador manda produto e quantidade, e só |
| Freio da senha | `porta.preso` | Conta **e** endereço juntos: um estranho não tranca a Ana para fora |
| Mesma resposta | `e-mail ou senha não conferem` | Ninguém descobre quais e-mails têm conta, nem pelo texto nem pelo tempo |
| Origem | `pedido.headers.origin` | Outro site não consegue comprar em nome de quem está logado |
| Cookie | `HttpOnly; Secure; SameSite=Lax` | O código da página não lê, e ele não viaja sem HTTPS |

A senha é guardada com `scrypt`, que é **lento de propósito**. Se o banco vazar, cada tentativa custa caro para quem quiser adivinhar.

> [!nao] Esconder o botão
>
> Tirar o link “Vendas” da tela do cliente não protege nada. O endereço continua respondendo. A tela é cortesia, e **a regra mora no servidor**.

> [!atencao] O que falta numa loja real
>
> Aviso de entrada em aparelho novo, segundo fator para a gerência, e um freio melhor: o nosso mora na memória de uma cópia só, e quem troca de e-mail a cada tentativa escapa dele. Falta um limite por endereço. Para a maioria dos times, vale usar um serviço de identidade pronto e gastar a energia na regra do **dono**, que ninguém fará por você.
