> [!definicao]
>
> Três **papéis** usam o painel. O *telão* fica na parede e só mostra. O *despachante* cuida dos chamados. O *supervisor* também muda a gravidade e vê o resumo por bairro. Cada um precisa ver o seu, e **nada além**.

> [!analogia] As chaves do zelador
>
> O morador tem a chave do apartamento e do portão. O zelador tem também a da casa de máquinas. Não adianta só **pôr uma placa** “não entre” na casa de máquinas: a porta precisa estar trancada. A placa é a tela. A fechadura é o servidor.

```animacao
chaves-do-zelador-angular
```

## Três camadas, três serviços

| Camada | O que faz | Protege de verdade? |
| --- | --- | --- |
| Botão que não aparece | Evita um clique inútil | Não |
| `canMatch` na rota | Não baixa nem mostra a tela | Não: o código está no servidor público |
| Conferência no servidor | Recusa a ação e omite o dado | **Sim** |

## As rotas

```ts src/ui/rotas.ts
import { inject } from '@angular/core'
import { Router, type CanMatchFn, type Routes } from '@angular/router'
import { Entrar } from './entrar.ts'
import { Painel } from './painel.ts'
import { pessoa } from './pecas.ts'

const entrou: CanMatchFn = () => pessoa() !== null || inject(Router).parseUrl('/entrar')

export const rotas: Routes = [
  { path: 'entrar', component: Entrar, title: 'Entrar' },
  {
    path: 'supervisao',
    title: 'Supervisão',
    // Quem não é supervisor nem baixa o código desta tela.
    canMatch: [() => pessoa()?.papel === 'supervisor'],
    loadComponent: () => import('./supervisao.ts').then((m) => m.Supervisao),
  },
  { path: '', pathMatch: 'full', component: Painel, title: 'Central de emergências', canMatch: [entrou] },
  { path: '**', redirectTo: '' },
]
```

O `canMatch` responde “esta rota existe para você?”. Se não, o Angular segue procurando e cai na última, que volta ao início. Como o `loadComponent` só roda depois do sim, **o arquivo nem é pedido**.

## Quando adiar o carregamento

| Jeito | Onde usamos | O que rendeu |
| --- | --- | --- |
| `loadComponent` | Tela da supervisão | 0,6 KB comprimido |
| `@defer (when ...)` | Detalhes do chamado | 1,4 KB comprimido |

Sejamos honestos: num total de 72 KB, é quase nada. O adiamento brilha quando a parte adiada é **pesada**, como um mapa ou um editor. Aqui ele vale como lugar pronto: no dia em que o detalhe ganhar um mapa, a abertura do painel não fica mais lenta.

## A moldura

```ts src/ui/raiz.ts
import { Component, computed, effect, inject } from '@angular/core'
import { Router, RouterLink, RouterOutlet } from '@angular/router'
import { pessoa, usarCentral } from './pecas.ts'

const FRASES = { ligando: 'Conectando…', 'ao-vivo': 'Ao vivo', 'sem-sinal': 'Sem conexão. Os dados podem estar velhos.', 'sem-login': 'Entre de novo.' }

@Component({
  selector: 'app-raiz',
  imports: [RouterOutlet, RouterLink],
  template: `
    <header>
      <h1><a routerLink="/">Central de emergências</a></h1>
      @if (pessoa(); as p) {
        <output [class]="central.sinal()">{{ frase() }}</output>
        @if (p.papel === 'supervisor') {
          <a routerLink="/supervisao">Supervisão</a>
        }
        <span>{{ p.nome }}</span>
        <button (click)="sair()">Sair</button>
      }
    </header>
    <main><router-outlet /></main>
  `,
})
export class Raiz {
  readonly pessoa = pessoa
  readonly central = usarCentral()
  readonly frase = computed(() => FRASES[this.central.sinal()])
  readonly #rotas = inject(Router)

  constructor() {
    effect((aoTrocar) => {
      if (!pessoa()) return
      this.central.ligar()
      aoTrocar(() => this.central.desligar())
    })
    effect(() => {
      if (this.central.sinal() === 'sem-login') this.#esquecer()
    })
  }
  async sair() {
    await fetch('/api/sair', { method: 'POST' }).catch(() => {})
    this.#esquecer()
  }
  #esquecer() {
    pessoa.set(null)
    void this.#rotas.navigateByUrl('/entrar')
  }
}
```

O primeiro `effect` liga a central quando alguém entra e a desliga quando sai. O `aoTrocar` roda **antes da próxima vez**, e é ali que a memória é esvaziada. Num computador dividido entre turnos, o próximo não pode encontrar os dados do anterior.

## O servidor

```ts servidor/servidor.ts
import { randomBytes } from 'node:crypto'
import { createServer, type ServerResponse } from 'node:http'
import type { Acao, Pessoa } from '../src/dominio/acoes.ts'
import { entregar } from './arquivos.ts'
import type { Plantao } from './plantao.ts'

const EQUIPE: Record<string, Pessoa> = {
  telao: { nome: 'Telão', papel: 'telao' },
  dora: { nome: 'Dora', papel: 'despachante' },
  davi: { nome: 'Davi', papel: 'despachante' },
  sofia: { nome: 'Sofia', papel: 'supervisor' },
}
const ACOES = ['assumir', 'enviar-viatura', 'encerrar', 'reclassificar']

function acaoValida(x: Record<string, unknown>): x is Acao {
  return ACOES.includes(x.tipo as string) && (x.tipo !== 'reclassificar' || [1, 2, 3, 4].includes(x.gravidade as number))
}

export function criarServidor(plantao: Plantao, pasta = 'dist/browser') {
  const sessoes = new Map<string, Pessoa>()
  const json = (res: ServerResponse, codigo: number, corpo: unknown) =>
    res.writeHead(codigo, { 'content-type': 'application/json', 'cache-control': 'no-store' }).end(JSON.stringify(corpo))

  return createServer(async (req, res) => {
    const url = new URL(req.url!, 'http://central')
    const chave = /(?:^|; )sessao=([\w-]+)/.exec(req.headers.cookie ?? '')?.[1] ?? ''
    const quem = sessoes.get(chave)
    try {
      if (!url.pathname.startsWith('/api/')) return await entregar(res, pasta, url.pathname)

      let corpo: Record<string, unknown> = {}
      if (req.method === 'POST') {
        const partes = await Array.fromAsync(req as AsyncIterable<Buffer>)
        corpo = JSON.parse(Buffer.concat(partes).toString() || '{}')
      }
      if (url.pathname === '/api/entrar' && req.method === 'POST') {
        const pessoa = corpo.senha === 'plantao123' && Object.hasOwn(EQUIPE, String(corpo.nome)) && EQUIPE[String(corpo.nome)]
        if (!pessoa) return json(res, 401, null)
        const nova = randomBytes(32).toString('base64url')
        sessoes.set(nova, pessoa)
        res.setHeader('set-cookie', `sessao=${nova}; HttpOnly; SameSite=Strict; Path=/`)
        return json(res, 200, pessoa)
      }
      if (!quem) return json(res, 401, null)
      if (url.pathname === '/api/eu') return json(res, 200, quem)
      if (url.pathname === '/api/sair' && req.method === 'POST') return json(res, 200, sessoes.delete(chave))

      if (url.pathname === '/api/eventos') {
        res.writeHead(200, { 'content-type': 'text/event-stream', 'cache-control': 'no-store', 'x-accel-buffering': 'no' })
        const dizer = (texto: string) => {
          // Quem não acompanha é desligado: ele volta sozinho, com uma fotografia nova.
          if (res.writableLength > 20_000_000) res.destroy()
          else res.write(`data: ${texto}\n\n`)
        }
        return res.on('close', plantao.ouvir({ papel: quem.papel, dizer }, url.searchParams.get('desde') ?? ''))
      }
      const [, id] = /^\/api\/chamados\/([\w-]+)$/.exec(url.pathname) ?? []
      if (id && req.method === 'POST') {
        if (!acaoValida(corpo)) return json(res, 400, null)
        const r = plantao.agir(id, corpo, quem)
        return json(res, !r ? 404 : r.recusa === 'sem-permissao' ? 403 : r.recusa ? 409 : 200, r)
      }
      json(res, 404, null)
    } catch (erro) {
      if (res.headersSent) return res.destroy()
      json(res, erro instanceof SyntaxError ? 400 : 500, null)
    }
  })
}
```

Os pontos de segurança:

1. **O papel vem da sessão**, e nunca do pedido. Mandar `"papel": "supervisor"` no corpo não muda nada.
2. **`verComo` apaga o telefone antes de enviar.** Se ele chegasse ao telão escondido por CSS, qualquer um o leria nas ferramentas do navegador.
3. **403 e 409 levam o chamado de volta**, para a tela mostrar como ele está de fato.
4. **Quem não acompanha é desligado.** Sem esse limite, um painel lento faria o servidor guardar notícias até acabar a memória.

## O teste que provoca

O telão tenta abrir a supervisão, e conferimos **tudo o que o navegador baixou**:

```ts testes/navegador.test.ts
test('cada papel vê o seu, e o código da supervisão nem é baixado', async () => {
  const telao = await entrar('telao')
  await telao.locator('app-linha').first().click()
  await telao.getByText('Telefone escondido').waitFor()
  assert.equal(await telao.getByRole('button', { name: 'Assumir' }).count(), 0)
  const baixados: string[] = []
  telao.on('response', async (r) => baixados.push(await r.text().catch(() => '')))
  await telao.goto(`${site}/supervisao`)
  await telao.locator('app-linha').first().waitFor()
  assert.ok(!baixados.some((t) => t.includes('Chamados abertos por bairro')))

  const sofia = await entrar('sofia')
  await sofia.getByRole('link', { name: 'Supervisão' }).click()
  await sofia.getByText('Chamados abertos por bairro').waitFor()
```

> [!nao] Papel guardado no navegador
>
> Pôr `papel` no `localStorage` e confiar nele deixa qualquer pessoa virar supervisora em dez segundos. Use para desenhar a tela, se quiser. **Nunca** para decidir.

> [!atencao] O login daqui é um brinquedo
>
> Uma senha só, escrita no código, e sessões na memória. Troque pelo sistema de identidade da organização, com segundo fator. E registre **quem viu e quem mudou** cada chamado: numa central, isso é exigência.
