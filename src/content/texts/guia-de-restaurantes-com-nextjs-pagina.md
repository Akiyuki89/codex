> [!definicao]
>
> **Pré-renderização parcial** é montar a página em dois tempos. A parte igual para todos sai pronta. Nos buracos que dependem da visita, vai um aviso de espera, e o conteúdo chega **no mesmo pedido**, assim que existe.

> [!analogia] O prato feito e o ovo na hora
>
> No restaurante da esquina, arroz, feijão e salada já estão no balcão. Você senta e o prato **chega**. Só o ovo é frito na hora, e ele vem depois, direto para o seu prato. Se faltar ovo, você almoça mesmo assim.

```animacao
prato-feito-next
```

## As leituras

```ts src/consultas.ts
import 'server-only'
import { cacheLife, cacheTag } from 'next/cache'
import { guia } from './montar.ts'
import type { Filtros } from './dominio/restaurante.ts'

export async function verRestaurante(slug: string) {
  'use cache'
  cacheTag(`restaurante:${slug}`)
  cacheLife('days')
  const ficha = guia.ficha(slug)
  return ficha ? { ficha, opinioes: guia.opinioes(slug) } : null
}

async function buscaPronta(filtros: Filtros) {
  'use cache'
  cacheTag('lista')
  cacheLife('minutes')
  return guia.buscar(filtros)
}

/** Texto livre tem combinações sem fim: guardar cada uma encheria a memória com o que ninguém repete. */
export const buscar = async (filtros: Filtros) => (filtros.texto ? guia.buscar(filtros) : buscaPronta(filtros))

/** Pergunta ao sistema de reservas, que é de outra empresa. Uma resposta serve a todos por 30 segundos. */
export async function mesasLivres(slug: string): Promise<number> {
  'use cache'
  cacheLife({ stale: 30, revalidate: 30, expire: 60 })
  const res = await fetch(`${process.env.RESERVAS_URL}/${slug}`, { signal: AbortSignal.timeout(1_500) })
  if (!res.ok) throw new Error(`O sistema de reservas respondeu ${res.status}`)
  return ((await res.json()) as { livres: number }).livres
}
```

São três prazos, porque são três tipos de dado:

| Função | Muda quando | Guardada por |
| --- | --- | --- |
| `verRestaurante` | Alguém avalia ou edita | Dias, e cai na hora pela etiqueta |
| `buscaPronta` | Qualquer nota muda | Minutos |
| `mesasLivres` | O tempo todo | 30 segundos |

O `cacheTag` cola uma etiqueta na cópia. Depois basta dizer “jogue fora tudo o que tem a etiqueta `restaurante:r5`”.

## A ficha

```tsx app/r/[slug]/page.tsx
import type { Metadata } from 'next'
import { io } from 'next/cache'
import Image from 'next/image'
import { notFound } from 'next/navigation'
import { Suspense } from 'react'
import { mesasLivres, verRestaurante } from '../../../src/consultas.ts'
import { guia } from '../../../src/montar.ts'
import { quemEstaAqui } from '../../../src/sessao.ts'
import { Avaliar } from './Avaliar.tsx'

type Props = PageProps<'/r/[slug]'>

/** Os cem mais procurados ficam prontos no build. Os outros ficam prontos na primeira visita. */
export const generateStaticParams = () => guia.famosos(100)

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const achado = await verRestaurante((await params).slug)
  if (!achado) return { title: 'Não encontrado', robots: { index: false } }
  const { nome, descricao, foto } = achado.ficha
  return { title: nome, description: descricao, openGraph: { images: [foto] } }
}

export default function Pagina({ params }: Props) {
  return (
    <main>
      <Suspense fallback={<div className="espera" aria-busy="true" />}>
        <Ficha params={params} />
      </Suspense>
    </main>
  )
}

async function Ficha({ params }: Pick<Props, 'params'>) {
  const { slug } = await params
  const achado = await verRestaurante(slug)
  if (!achado) notFound()
  const { ficha, opinioes } = achado
  return (
    <>
      <h1>{ficha.nome}</h1>
      <div className="foto">
        <Image src={ficha.foto} alt={`Salão do ${ficha.nome}`} fill sizes="(max-width: 1088px) 100vw, 1088px" preload fetchPriority="high" />
      </div>
      <p>{ficha.descricao}</p>
      <p>
        <strong>{ficha.nota.toLocaleString('pt-BR')}</strong> de 5, em {ficha.votos} avaliações. {'$'.repeat(ficha.preco)}
      </p>
      <Suspense fallback={<p className="caixa">Vendo se há mesa agora…</p>}>
        <Mesas slug={slug} />
      </Suspense>
      <Suspense fallback={<div className="caixa" aria-busy="true" />}>
        <Minha slug={slug} dono={ficha.dono} />
      </Suspense>
      <h2>Quem foi, contou</h2>
      {opinioes.map((o) => (
        <blockquote key={o.quando + o.autor}>
          {o.texto} <cite>{o.autor}, nota {o.nota}</cite>
        </blockquote>
      ))}
    </>
  )
}

async function Mesas({ slug }: { slug: string }) {
  await io() // só na hora do pedido: a página pronta não pode carregar um "casa cheia" de ontem
  // O erro é tratado fora do "use cache": assim uma falha nunca fica guardada.
  const livres = await mesasLivres(slug).catch(() => null)
  if (livres === null) return <p className="caixa">Não conseguimos ver as mesas. Ligue para confirmar.</p>
  return <p className="caixa">{livres ? `${livres} mesas livres agora` : 'Casa cheia agora'}</p>
}

async function Minha({ slug, dono }: { slug: string; dono: string }) {
  const pessoa = await quemEstaAqui()
  if (!pessoa) return <p className="caixa"><a href="/entrar">Entre</a> para avaliar.</p>
  if (pessoa === dono) return <p className="caixa">Este restaurante é seu.</p>
  return <Avaliar slug={slug} antes={guia.minhaAvaliacao(slug, pessoa)} />
}
```

Siga os `<Suspense>`:

1. **`Ficha`** só lê dados guardados. Para os cem restaurantes do `generateStaticParams`, ela já está pronta. Para os outros, a primeira visita prepara e a segunda aproveita.
2. **`Mesas`** depende de outra empresa. Se ela não responder em 1,5 segundo, aparece “Ligue para confirmar”.
3. **`Minha`** lê o cookie, que é diferente em cada pessoa.

## O parceiro que some

Este programa faz o papel do sistema de reservas. Ele demora 200 ms e, quando mandamos, fica mudo:

```ts ferramentas/reservas.ts
import { createServer } from 'node:http'

/** Faz o papel do sistema de reservas, que é de outra empresa: demora um pouco e, às vezes, some. */
export function criarReservas(demora = 200) {
  const estado = { mudo: false, consultas: 0 }
  const servidor = createServer((_, res) => {
    estado.consultas++
    if (estado.mudo) return // aceita a conexão e nunca responde
    setTimeout(() => res.setHeader('content-type', 'application/json').end('{"livres":4}'), demora)
  })
  return { servidor, estado }
}

if (import.meta.main) criarReservas().servidor.listen(4101, '127.0.0.1')
```

Um servidor mudo é pior que um servidor caído. O caído responde “não” na hora. O mudo **aceita a conexão e não diz nada**, e quem espera sem prazo espera para sempre.

Repare onde está o `.catch`: fora do `"use cache"`. Dentro, a resposta “não sei” seria guardada, e todos veriam o erro por 30 segundos.

## A moldura e o estilo

```tsx app/layout.tsx
import type { Metadata } from 'next'
import { Bricolage_Grotesque } from 'next/font/google'
import Link from 'next/link'
import './guia.css'

// O arquivo da fonte é baixado no build e servido por nós. A letra provisória já nasce do mesmo tamanho.
const fonte = Bricolage_Grotesque({ subsets: ['latin'], variable: '--fonte' })

export const metadata: Metadata = {
  metadataBase: new URL(process.env.SITE ?? 'http://localhost:4100'),
  title: { default: 'Guia de restaurantes', template: '%s | Guia de restaurantes' },
  description: 'Onde comer bem, com avaliações de quem já foi.',
}

export default function Layout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="pt-BR" className={fonte.variable}>
      <body>
        <nav>
          <Link href="/">Guia de restaurantes</Link>
          <Link href="/painel" prefetch={false}>Meu restaurante</Link>
        </nav>
        {children}
      </body>
    </html>
  )
}
```

```css app/guia.css
:root { color-scheme: light dark; --papel: light-dark(#fff, #1e1b18); --linha: light-dark(#e4dcd3, #3a342e); --forte: light-dark(#a8321a, #ff9a7a) }
* { box-sizing: border-box }
body { margin: 0; font-family: var(--fonte), sans-serif; background: light-dark(#faf6f1, #141210) }
nav { display: flex; justify-content: space-between; padding: 1rem clamp(1rem, 4vw, 3rem) }
a { color: var(--forte) }
main { max-width: 68rem; margin: auto; padding: 0 1rem 4rem }
form { display: flex; flex-wrap: wrap; gap: .5rem; align-items: end; margin: 1rem 0 }
input, select, textarea, button { font: inherit; padding: .5rem .75rem; border: 1px solid var(--linha); border-radius: 8px; background: var(--papel); color: inherit }
textarea { width: 100%; min-height: 6rem }
.lista { display: grid; grid-template-columns: repeat(auto-fill, minmax(230px, 1fr)); gap: 1rem; padding: 0; list-style: none; min-height: 60rem }
.lista li, .caixa { background: var(--papel); border: 1px solid var(--linha); border-radius: 12px; overflow: hidden }
.lista p { margin: .25rem .75rem .75rem }
.caixa { padding: 1rem; margin: 1rem 0 }
/* A proporção reserva o espaço antes de a foto chegar: nada pula. */
.foto { position: relative; aspect-ratio: 3 / 2; background: var(--linha) }
.foto img { object-fit: cover }
.espera { min-height: 24rem }
```

O `aspect-ratio` reserva o lugar da foto. O `next/font` ajusta a letra provisória para ocupar o mesmo espaço da definitiva. O link do painel tem `prefetch={false}`: a maioria dos visitantes não tem restaurante, e preparar essa página para todos era trabalho jogado fora.

> [!nao] Dado vivo na parte pronta
>
> Sem o `await io()` em `Mesas`, o build pode gravar “casa cheia” dentro da página, e ela diria isso por dias. O `io()` avisa: daqui para baixo, só na hora do pedido.

> [!atencao] Página inexistente responde 200
>
> Quando `notFound()` acontece depois do primeiro pedaço enviado, o código HTTP já foi. O Next.js acrescenta a marca `noindex` para os buscadores ignorarem a página. Se você precisa de um 404 de verdade, confira o endereço antes, no [`proxy.ts`](/conceitos/proxy-no-nextjs).
