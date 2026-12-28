> [!definicao]
>
> **Limite de pedidos**, *rate limit*, é dizer “devagar” a quem pede demais. Sem ele, um robô testa senhas o dia inteiro. E um erro num aplicativo, repetindo o mesmo pedido, derruba a escola para todos.

> [!analogia] O chuveiro do acampamento
>
> Cada campista recebe **cinco fichas** para o chuveiro. Gastou as cinco? Espera, porque a recepção dá uma nova a cada tanto. Quem toma um banho por dia nunca percebe a regra. Quem tenta passar a tarde lá dentro percebe logo.

```animacao
ficha-do-chuveiro-nuxtjs
```

## A conta das fichas

```ts shared/dominio/limite.ts
export type Regra = { fichas: number; porSegundo: number }
export type Balde = { fichas: number; em: number }

/** Cada pedido gasta uma ficha, e o balde se enche com o tempo. Devolve quantos segundos esperar: zero é “pode passar”. */
export function gastar(balde: Balde | undefined, regra: Regra, agora: number): { balde: Balde; esperar: number } {
  const cheio = balde ? Math.min(regra.fichas, balde.fichas + ((agora - balde.em) / 1000) * regra.porSegundo) : regra.fichas
  if (cheio < 1) return { balde: { fichas: cheio, em: agora }, esperar: Math.ceil((1 - cheio) / regra.porSegundo) }
  return { balde: { fichas: cheio - 1, em: agora }, esperar: 0 }
}
```

Ninguém enche balde nenhum de tempos em tempos. A função olha **quanto tempo passou** desde o último pedido e calcula quantas fichas entraram. O nome da técnica é *token bucket*.

```ts server/infra/limitador.ts
import { gastar, type Balde, type Regra } from '../../shared/dominio/limite.ts'

/** Os baldes moram na memória deste processo. Com vários processos, eles vão para um Redis. */
export function criarLimitador(agora = Date.now) {
  const baldes = new Map<string, Balde>()
  setInterval(() => {
    for (const [chave, balde] of baldes) if (agora() - balde.em > 600_000) baldes.delete(chave)
  }, 60_000).unref()
  return (chave: string, regra: Regra) => {
    const { balde, esperar } = gastar(baldes.get(chave), regra, agora())
    baldes.set(chave, balde)
    return esperar
  }
}
```

A limpeza de minuto em minuto existe por um motivo: sem ela, cada endereço novo ocuparia memória para sempre, e o próprio limite viraria o ataque.

## O porteiro

Um arquivo em `server/middleware` roda antes de toda página e de toda rota da API. Os arquivos prontos não passam por ele.

```ts server/middleware/porteiro.ts
import type { Aluno } from '../../shared/dominio/escola.ts'

declare module 'h3' {
  interface H3EventContext {
    aluno?: Aluno | null
  }
}

const GERAL = { fichas: 120, porSegundo: 20 }
const LOGIN = { fichas: 5, porSegundo: 1 / 12 } // cinco seguidas, depois uma a cada 12 segundos

export default defineEventHandler((event) => {
  event.context.aluno = usarEscola().quem(getCookie(event, 'sessao'))
  const ip = enderecoDe(event)
  if (!ip) return // chamada de dentro do próprio servidor, ao montar uma página

  // Quem entrou tem o seu próprio balde. Cookie inventado não vale: sem sessão de verdade, conta o endereço.
  const { aluno } = event.context
  let esperar = limitador(aluno ? `aluno ${aluno.id}` : `ip ${ip}`, GERAL)
  if (event.path.startsWith('/api/entrar')) esperar = Math.max(esperar, limitador(`login ${ip}`, LOGIN))
  if (esperar > 0) {
    setResponseHeader(event, 'retry-after', esperar)
    throw createError({ statusCode: 429, statusMessage: 'devagar' })
  }
})
```

A escolha do balde é a parte delicada:

| Situação | Balde | Por quê |
| --- | --- | --- |
| Aluno com sessão válida | O dele | Trinta alunos no wi-fi da mesma escola não se atrapalham |
| Visitante | O do endereço | É o que temos |
| Cookie inventado | O do endereço | Senão, bastaria inventar um cookie por pedido |
| Tentativa de login | Um segundo balde, menor | Ninguém erra a senha vinte vezes por minuto |

## De onde veio o pedido

```ts server/utils/endereco.ts
import type { H3Event } from 'h3'

/**
 * Atrás de um proxy, o endereço de verdade é o último da lista, posto pelo nosso proxy.
 * Os anteriores foram escritos por quem fez o pedido, e podem ser mentira.
 */
export function enderecoDe(event: H3Event) {
  const lista = useRuntimeConfig().atrasDeProxy ? getHeader(event, 'x-forwarded-for') : undefined
  return lista?.split(',').at(-1)?.trim() ?? event.node.req.socket?.remoteAddress
}
```

Atrás de um proxy, o endereço chega num cabeçalho em forma de lista. Muita gente usa **o primeiro** da lista, e é justamente o que o visitante pode escrever. O nosso proxy acrescenta o dele no fim. Ligue `NUXT_ATRAS_DE_PROXY=true` só se houver mesmo um proxy na frente.

## Entrar e sair

```ts server/api/entrar.post.ts
export default atender(async (event) => {
  const { email, senha } = (await readBody<Record<string, unknown> | undefined>(event)) ?? {}
  const { chave, nome } = await usarEscola().entrar(String(email), String(senha))
  // httpOnly: nenhum script lê. sameSite: outro site não manda formulário em nome do aluno.
  setCookie(event, 'sessao', chave, { httpOnly: true, secure: true, sameSite: 'lax', path: '/', maxAge: 30 * 86_400 })
  return { nome }
})
```

```ts server/api/sair.post.ts
export default atender((event) => {
  usarEscola().sair(getCookie(event, 'sessao') ?? '')
  deleteCookie(event, 'sessao')
  return null
})
```

```ts server/api/eu.get.ts
export default atender(({ context }): { nome: string | null } => ({ nome: context.aluno?.nome ?? null }))
```

O cookie leva uma chave sorteada. O banco guarda **o resumo** dela, e não a chave: quem copiar o banco não consegue entrar com o que achou.

A tela traduz os números para frases:

```vue app/pages/entrar.vue
<script setup lang="ts">
const email = ref('')
const senha = ref('')
const aviso = ref('')
const FRASES: Record<number, string> = { 401: 'E-mail ou senha não conferem.', 429: 'Muitas tentativas. Espere um pouco.' }

async function entrar() {
  aviso.value = ''
  try {
    await $fetch('/api/entrar', { method: 'POST', body: { email: email.value, senha: senha.value } })
    await refreshNuxtData('eu')
    await navigateTo('/aluno')
  } catch (erro) {
    aviso.value = FRASES[(erro as { statusCode?: number }).statusCode ?? 0] ?? 'Não deu certo. Tente de novo.'
  }
}
useSeoMeta({ title: 'Entrar', robots: 'noindex' })
</script>

<template>
  <h1>Entrar</h1>
  <form class="entrar" method="post" @submit.prevent="entrar">
    <label>E-mail <input v-model="email" type="email" autocomplete="username" required /></label>
    <label>Senha <input v-model="senha" type="password" autocomplete="current-password" required /></label>
    <button>Entrar</button>
    <p role="alert">{{ aviso }}</p>
  </form>
</template>
```

E este desvio leva ao login quem ainda não entrou:

```ts app/middleware/so-aluno.ts
/** Conforto, e não segurança: leva ao login quem ainda não entrou. Quem protege de verdade é a API. */
export default defineNuxtRouteMiddleware(async () => {
  const { nome } = await useRequestFetch()('/api/eu')
  if (!nome) return navigateTo('/entrar')
})
```

O `useRequestFetch` leva o cookie do visitante junto quando a página é montada no servidor. Com o `$fetch` comum, a chamada sairia sem cookie, e todo aluno pareceria um desconhecido.

## O estilo das páginas

```css app/assets/escola.css
:root { color-scheme: light dark; font-family: system-ui, sans-serif; --linha: light-dark(#ddd8cc, #3b382f); --papel: light-dark(#fff, #211f1a); --tom: light-dark(#a16207, #facc15) }
* { box-sizing: border-box }
body { margin: 0; background: light-dark(#faf8f3, #161511); line-height: 1.5 }
header { display: flex; gap: 1.25rem; align-items: baseline; padding: 1rem 1.5rem; border-bottom: 1px solid var(--linha) }
header strong { margin-right: auto }
header button { margin-left: .75rem }
a { color: var(--tom); text-underline-offset: .2em }
main { max-width: 68rem; margin: 0 auto; padding: 1.5rem }
.cursos { display: grid; grid-template-columns: repeat(auto-fill, minmax(15rem, 1fr)); gap: 1rem; padding: 0; list-style: none }
.cartao { display: block; text-decoration: none; color: inherit; height: 100%; padding: 1rem; background: var(--papel); border: 1px solid var(--linha); border-radius: .75rem }
.filtros { display: flex; flex-wrap: wrap; gap: 1rem }
input, select, button { font: inherit; padding: .4rem .7rem }
progress { width: 8rem; accent-color: var(--tom) }
video { width: 100%; height: 14rem; background: #000; border-radius: .75rem }
form.entrar { display: grid; gap: 1rem; max-width: 20rem }
```

> [!nao] Contar por endereço e mais nada
>
> Uma escola inteira, um prédio ou uma operadora de celular podem sair pela **mesma porta** da internet. Um limite apertado por endereço bloqueia gente honesta. Por isso ele é folgado para visitantes e só aperta no login.

> [!atencao] Um processo só
>
> Os baldes moram na memória. Com quatro processos, o limite na prática fica quatro vezes maior, e reiniciar esvazia tudo. Aí o `criarLimitador` vira um adaptador de Redis, e a conta das fichas continua a mesma.
