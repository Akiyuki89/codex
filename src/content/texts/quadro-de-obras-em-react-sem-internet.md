> [!definicao]
>
> Uma **fila de sincronização** guarda no aparelho o que ainda não chegou ao servidor. Sem sinal, ela cresce. Com sinal, ela esvazia, **na ordem em que as coisas aconteceram**.

> [!analogia] O diário de bordo do navio
>
> Em alto-mar não há correio. O capitão escreve **tudo no diário**, com data, e a viagem segue. No porto, ele entrega as páginas na ordem. Se o correio fechou mais cedo, as páginas continuam no diário até o próximo porto. Nada depende da memória do capitão.

```animacao
diario-de-bordo-react
```

## O que precisa ser guardado

| O quê | Onde | Para quê |
| --- | --- | --- |
| HTML, JavaScript e CSS | Cache do *service worker* | A página abrir |
| Cartões e versão | IndexedDB, o banco do navegador | O quadro aparecer |
| Operações não entregues | IndexedDB | Nada se perder |

## O caderno

```ts src/infra/caderno-indexeddb.ts
import type { Caderno } from '../aplicacao/portas.ts'
import type { Cartao, Operacao } from '../dominio/quadro.ts'

const pronto = <T>(pedido: IDBRequest<T>) =>
  new Promise<T>((resolve, reject) => {
    pedido.onsuccess = () => resolve(pedido.result)
    pedido.onerror = () => reject(pedido.error)
  })

/** Guardar 10 mil de uma vez prenderia a tela. De 200 em 200, o navegador respira no meio. */
function porPartes(gaveta: IDBObjectStore, cartoes: Cartao[], de = 0) {
  const parte = cartoes.slice(de, de + 200)
  const pedidos = parte.map((cartao) => gaveta.put(cartao))
  // Continuar dentro do onsuccess mantém a mesma transação aberta: ainda é tudo ou nada.
  if (parte.length) pedidos.at(-1)!.onsuccess = () => porPartes(gaveta, cartoes, de + 200)
}

export async function cadernoIndexedDb(nome = 'quadro-de-obras'): Promise<Caderno> {
  const abrir = indexedDB.open(nome, 1)
  abrir.onupgradeneeded = () => {
    abrir.result.createObjectStore('cartoes', { keyPath: 'id' })
    abrir.result.createObjectStore('fila', { keyPath: 'id' }) // o id começa pela hora: a ordem sai de graça
    abrir.result.createObjectStore('versao')
  }
  const banco = await pronto(abrir)

  function gravar(fazer: (gaveta: (nome: string) => IDBObjectStore) => void) {
    return new Promise<void>((resolve, reject) => {
      // "strict" espera o disco: a tela só diz que guardou depois de guardar mesmo.
      const transacao = banco.transaction(['cartoes', 'fila', 'versao'], 'readwrite', { durability: 'strict' })
      transacao.oncomplete = () => resolve()
      transacao.onabort = () => reject(transacao.error)
      fazer((nome) => transacao.objectStore(nome))
    })
  }

  return {
    async ler() {
      const transacao = banco.transaction(['cartoes', 'fila', 'versao'])
      const [cartoes, fila, versao] = await Promise.all([
        pronto<Cartao[]>(transacao.objectStore('cartoes').getAll()),
        pronto<Operacao[]>(transacao.objectStore('fila').getAll()),
        pronto<number | undefined>(transacao.objectStore('versao').get('atual')),
      ])
      return { quadro: { versao: versao ?? 0, cartoes }, fila }
    },
    anotar: (op) => gravar((gaveta) => gaveta('fila').put(op)),
    confirmar: ({ versao, cartoes }, respondidas) =>
      gravar((gaveta) => {
        porPartes(gaveta('cartoes'), cartoes)
        for (const id of respondidas) gaveta('fila').delete(id)
        gaveta('versao').put(versao, 'atual')
      }),
  }
}
```

Uma **transação** é um pacote de gravações que vale inteiro ou não vale. Ao confirmar, o cartão novo entra e a operação sai da fila no mesmo pacote. Se a luz acabar no meio, não sobra um sem o outro.

A função `porPartes` nasceu de uma medição. Gravar dez mil cartões de uma vez prendia a tela logo na abertura: cerca de 800 ms até o quadro aparecer, contra 360 ms de duzentos em duzentos.

## A entrega

```ts src/aplicacao/sincronia.ts
import type { Loja } from './loja.ts'
import type { Caderno, Servidor } from './portas.ts'

const LOTE = 50

type Pecas = {
  loja: Loja
  servidor: Servidor
  caderno: Caderno
  /** Espera um tempo, ou menos se a internet voltar antes. */
  esperar: (ms: number) => Promise<void>
}

/** Entrega a fila ao servidor, na ordem, quantas vezes for preciso. */
export function criarSincronia({ loja, servidor, caderno, esperar }: Pecas) {
  let entregando = false
  let buscando = false
  let buscarDeNovo = false

  /** Anota o que a loja tem agora, e não a resposta, que pode ter chegado atrasada. */
  const guardar = (cartoes: string[], respondidas: string[]) =>
    caderno.confirmar({ versao: loja.versao(), cartoes: loja.confirmados(cartoes) }, respondidas)

  async function entregar() {
    if (entregando) return // um carteiro só: dois trocariam a ordem das cartas
    entregando = true
    let falhas = 0
    while (loja.pendentes().length > 0) {
      const lote = loja.pendentes().slice(0, LOTE)
      try {
        const respostas = await servidor.enviar(lote)
        falhas = 0
        loja.resolver(respostas)
        await guardar([...new Set(lote.map((op) => op.cartao))], respostas.map((r) => r.op))
      } catch {
        const teto = Math.min(30_000, 500 * 2 ** falhas++)
        await esperar(teto / 2 + (Math.random() * teto) / 2)
      }
    }
    entregando = false
  }

  async function atualizar(): Promise<void> {
    if (buscando) return void (buscarDeNovo = true)
    buscando = true
    try {
      const novidades = await servidor.buscar(loja.versao())
      loja.receber(novidades)
      await guardar(novidades.cartoes.map((c) => c.id), [])
    } catch {
      // Sem internet, a tela segue com o que está no caderno.
    }
    buscando = false
    if (!buscarDeNovo) return
    buscarDeNovo = false
    return atualizar()
  }

  return { entregar, atualizar }
}
```

- **Lote de 50.** Trezentas mudanças feitas no subsolo viram seis viagens, e não trezentas.
- **Espera que cresce e é sorteada.** Meio segundo, um, dois, até trinta. O sorteio evita que a obra inteira volte ao mesmo tempo quando o sinal retorna.
- **O laço não desiste.** A operação só sai da fila com uma resposta do servidor na mão.

## A casca

O *service worker* é um programa que fica entre a página e a rede. Este guarda os arquivos do aplicativo:

```js public/sw.js
// Guarda a casca do aplicativo (HTML, JS e CSS) para abrir sem internet. Os dados ficam no IndexedDB.
const CAIXA = 'casca'

async function guardarCasca() {
  const pagina = await fetch('/', { cache: 'no-store' })
  const html = await pagina.clone().text()
  const arquivos = [...html.matchAll(/(?:src|href)="(\/assets\/[^"]+)"/g)].map((m) => m[1])
  const caixa = await caches.open(CAIXA)
  await caixa.addAll(arquivos)
  await caixa.put('/', pagina)
  for (const velho of await caixa.keys()) {
    const { pathname } = new URL(velho.url)
    if (pathname !== '/' && !arquivos.includes(pathname)) await caixa.delete(velho)
  }
}

self.addEventListener('install', (e) => e.waitUntil(guardarCasca().then(() => self.skipWaiting())))
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()))
self.addEventListener('fetch', (e) => {
  const { pathname, origin } = new URL(e.request.url)
  if (origin !== location.origin || e.request.method !== 'GET') return
  if (e.request.mode === 'navigate') {
    // A versão nova tem preferência; a guardada só aparece sem internet.
    e.respondWith(fetch(e.request).catch(() => caches.match('/')))
    e.waitUntil(guardarCasca().catch(() => {}))
  } else if (pathname.startsWith('/assets/')) {
    e.respondWith(caches.match(e.request).then((achado) => achado ?? fetch(e.request)))
  }
})
```

## A prova

O teste abre um navegador de verdade e deixa a casca ser guardada. Depois corta a rede, muda um cartão, **fecha a página** e abre de novo:

```ts testes/navegador.test.ts
await contexto.setOffline(true)

await pagina.locator('#lista-vistoriar input').first().fill('Escrito sem sinal')
await pagina.keyboard.press('Enter')
await pagina.getByText('1 para enviar').waitFor()
await pagina.close()

pagina = await abrir(Promise.resolve(contexto)) // a casca vem do service worker; os cartões, do IndexedDB
await pagina.locator('input[value="Escrito sem sinal"]').waitFor()
await pagina.getByText('1 para enviar').waitFor()

const outra = await abrir()
await contexto.setOffline(false)
await outra.locator('input[value="Escrito sem sinal"]').waitFor({ timeout: 10_000 }) // e a tela do lado fica sabendo
await pagina.getByText('Tudo salvo').waitFor()
```

> [!nao] Dizer “salvo” cedo demais
>
> A nossa primeira versão mostrava “1 para enviar” antes de o IndexedDB terminar. O teste fechou a página nesse instante, e a mudança sumiu. Por isso existe o “Guardando…”: a tela só promete o que já está no diário.

> [!atencao] O navegador pode limpar o diário
>
> Com o disco cheio, ele tem o direito de apagar os dados de um site. O pedido `navigator.storage.persist()` diminui esse risco. E lembre que *service worker* só funciona em HTTPS ou em `localhost`.
