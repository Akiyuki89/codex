> [!definicao]
>
> Uma **sessão** é o que faz o servidor lembrar de você entre um clique e outro. A nossa cabe num cookie: a pessoa, o vencimento e uma **assinatura**. Mudou uma letra, a assinatura não bate.

> [!analogia] O hotel e as três portas
>
> O porteiro sorri para quem tem **a pulseira**. O elevador pede o cartão. A porta do quarto confere se o cartão é **daquele quarto**. Se alguém passa pelo porteiro com uma pulseira de papel, ainda não entrou em lugar nenhum.

```animacao
hotel-tres-portas-next
```

## As três portas

| Porta | Arquivo | O que confere |
| --- | --- | --- |
| Porteiro | `proxy.ts` | Existe um cookie? |
| Elevador | `sessao.ts` | O cookie foi feito por nós e está no prazo? |
| Quarto | `aplicacao/guia.ts` | Este restaurante é desta pessoa? |

## Senhas e crachás

```ts src/infra/senhas.ts
import { createHmac, randomBytes, scrypt, timingSafeEqual } from 'node:crypto'
import { promisify } from 'node:util'

const embaralhar = promisify(scrypt) as (senha: string, sal: Buffer, tamanho: number) => Promise<Buffer>
const iguais = (a: Buffer, b: Buffer) => a.length === b.length && timingSafeEqual(a, b)

export async function guardarSenha(senha: string) {
  const sal = randomBytes(16)
  return `${sal.toString('hex')}:${(await embaralhar(senha, sal, 32)).toString('hex')}`
}

export async function conferirSenha(senha: string, guardada: string) {
  const [sal, resumo] = guardada.split(':').map((parte) => Buffer.from(parte, 'hex'))
  return iguais(await embaralhar(senha, sal, 32), resumo)
}

/** Um crachá que qualquer um lê e só quem tem o segredo consegue escrever. */
export function criarCracha(segredo = '', agora = Date.now) {
  if (segredo.length < 32) throw new Error('Defina SEGREDO com 32 letras ou mais')
  const assinar = (texto: string) => createHmac('sha256', segredo).update(texto).digest('base64url')
  return {
    emitir(pessoa: string, duracao: number) {
      const corpo = `${Buffer.from(pessoa).toString('base64url')}.${agora() + duracao}`
      return `${corpo}.${assinar(corpo)}`
    },
    ler(cracha: string): string | null {
      const [pessoa = '', vence = '', assinatura = ''] = cracha.split('.')
      if (!iguais(Buffer.from(assinatura), Buffer.from(assinar(`${pessoa}.${vence}`)))) return null
      return Number(vence) > agora() ? Buffer.from(pessoa, 'base64url').toString() : null
    },
  }
}
```

- **`scrypt`** é lento de propósito. Para você, são alguns centésimos de segundo. Para quem tenta milhões de senhas, são meses.
- **`timingSafeEqual`** compara em tempo fixo. Uma comparação comum para na primeira letra diferente, e o tempo dela dá pistas.
- **A assinatura** é um HMAC: mistura o texto com o segredo do servidor. O cookie pode ser lido, mas não refeito.

```ts src/infra/limite.ts
import type { Limite } from '../aplicacao/portas.ts'

/** Até `max` passagens por minuto para cada chave. Vale para um processo só. */
export function criarLimite(max: number, agora = Date.now): Limite {
  const passagens = new Map<string, number[]>()
  return {
    deixaPassar(chave) {
      const minutoAtras = agora() - 60_000
      const recentes = (passagens.get(chave) ?? []).filter((quando) => quando > minutoAtras)
      if (recentes.length >= max) return false
      passagens.set(chave, [...recentes, agora()])
      if (passagens.size > 10_000) passagens.delete(passagens.keys().next().value!) // a mais antiga sai
      return true
    },
  }
}
```

## A sessão no Next.js

```ts src/sessao.ts
import 'server-only'
import { io } from 'next/cache'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { cracha } from './montar.ts'

const SEMANA = 7 * 24 * 60 * 60 * 1000

export async function quemEstaAqui(): Promise<string | null> {
  const valor = (await cookies()).get('sessao')?.value
  if (!valor) return null
  await io() // ler o crachá olha o relógio, e isso só vale na hora do pedido
  return cracha.ler(valor)
}

export async function exigirPessoa(): Promise<string> {
  return (await quemEstaAqui()) ?? redirect('/entrar')
}

export async function abrirSessao(pessoa: string) {
  const opcoes = { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', path: '/', maxAge: SEMANA / 1000 } as const
  ;(await cookies()).set('sessao', cracha.emitir(pessoa, SEMANA), opcoes)
}
```

O cookie é `httpOnly`, e nenhum script da página consegue lê-lo. O `sameSite: 'lax'` impede que ele acompanhe um formulário enviado por outro site.

O `await io()` nasceu de um erro real no nosso teste: *“encountered the unstable value `Date.now()` while prerendering”*. O Next.js tenta preparar páginas antes do clique, e o vencimento do crachá depende do relógio **da hora do pedido**. A linha diz isso a ele.

## As páginas

```tsx app/entrar/page.tsx
import { entrar } from '../../src/acoes.ts'
import { Formulario } from '../../src/Formulario.tsx'

export const metadata = { title: 'Entrar', robots: { index: false } }

export default function Entrar() {
  return (
    <main>
      <h1>Entrar</h1>
      <Formulario acao={entrar} botao="Entrar">
        <label>Pessoa <input name="pessoa" autoComplete="username" required /></label>
        <label>Senha <input name="senha" type="password" autoComplete="current-password" required /></label>
      </Formulario>
    </main>
  )
}
```

```tsx app/painel/page.tsx
import Link from 'next/link'
import { Suspense } from 'react'
import { mudarFicha } from '../../src/acoes.ts'
import { Formulario } from '../../src/Formulario.tsx'
import { guia } from '../../src/montar.ts'
import { exigirPessoa } from '../../src/sessao.ts'

export const metadata = { title: 'Painel', robots: { index: false } }

export default function Painel() {
  return (
    <main>
      <h1>Meus restaurantes</h1>
      <Suspense fallback={<div className="espera" aria-busy="true" />}>
        <Meus />
      </Suspense>
    </main>
  )
}

async function Meus() {
  const meus = guia.doDono(await exigirPessoa())
  if (meus.length === 0) return <p>Nenhum restaurante no seu nome.</p>
  return meus.map((r) => (
    <section key={r.slug}>
      <h2><Link href={`/r/${r.slug}`}>{r.nome}</Link></h2>
      <Formulario acao={mudarFicha} botao="Salvar">
        <input type="hidden" name="slug" value={r.slug} />
        <textarea name="descricao" aria-label="Descrição" maxLength={300} defaultValue={r.descricao} />
        <label>
          Preço{' '}
          <select name="preco" defaultValue={r.preco}>
            {[1, 2, 3, 4].map((n) => <option key={n} value={n}>{'$'.repeat(n)}</option>)}
          </select>
        </label>
      </Formulario>
    </section>
  ))
}
```

O título aparece na hora, e a lista entra depois que o cookie foi lido. `exigirPessoa` está **dentro** do componente que mostra os dados: não há como mostrar sem conferir.

## O porteiro

```ts proxy.ts
import { NextResponse, type NextRequest } from 'next/server'

/** Uma cortesia: quem não tem crachá nem chega ao painel. Quem confere de verdade é a página. */
export function proxy(pedido: NextRequest) {
  if (!pedido.cookies.has('sessao')) return NextResponse.redirect(new URL('/entrar', pedido.url))
}

export const config = { matcher: '/painel/:path*' }
```

Ele evita trabalho e dá uma resposta mais educada. Se alguém apagar este arquivo, o site continua seguro.

## A prova

Uma dona troca, no navegador, o campo escondido do formulário pelo de outro restaurante:

```ts testes/navegador.test.ts
const pagina = await entrarComo('p1')
await pagina.locator('input[name=slug]').first().evaluate((campo: HTMLInputElement) => (campo.value = 'r9'))
await pagina.getByLabel('Descrição').first().fill('Fechado para sempre, não venha.')
await pagina.getByRole('button', { name: 'Salvar' }).first().click()
await pagina.getByText('Esse restaurante não é seu.').waitFor()
```

> [!nao] Proteger só no layout
>
> O layout não roda de novo a cada navegação, e uma Server Action nem passa por ele. A conferência tem de ficar junto do dado.

> [!atencao] O crachá não volta atrás
>
> Um cookie assinado vale até vencer, mesmo que a pessoa troque a senha. Para expulsar alguém na hora, guarde as sessões no banco e confira a cada pedido, como em [sessões no Next.js](/conceitos/sessoes-no-nextjs). Aqui, um roubo valeria no máximo uma semana.
