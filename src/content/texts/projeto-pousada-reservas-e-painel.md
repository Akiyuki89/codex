> [!definicao]
>
> Nesta parte a pousada passa a **receber reservas**: o hóspede escolhe as datas, o banco guarda, e a equipe vê tudo em um painel com login.

> [!analogia] O livro da recepção
>
> Dois hóspedes podem pedir o mesmo quarto ao mesmo tempo, um em cada telefone. Só há **um livro e uma caneta**: quem escreve primeiro fica com a data. O segundo ouve "essas noites já foram". O banco é esse livro.

## O que entra de novo

```arvore
pousada/
├── app/
│   ├── components/quarto/Reserva.vue
│   ├── middleware/equipe.ts
│   ├── pages/entrar.vue
│   └── pages/painel.vue
├── server/
│   ├── api/entrar.post.ts
│   ├── api/reservas.post.ts
│   ├── api/painel/reservas/index.get.ts
│   ├── api/painel/reservas/[id].delete.ts
│   ├── utils/banco.ts
│   └── utils/equipe.ts
├── shared/
│   ├── types/auth.d.ts
│   └── utils/reserva.ts
└── .env
```

## Passo 1: preparar

```bash
npm install nuxt-auth-utils
```

```ts nuxt.config.ts
export default defineNuxtConfig({
  compatibilityDate: '2026-12-01',
  modules: ['nuxt-auth-utils'],
  css: ['~/assets/css/base.css'],
  app: {
    head: {
      htmlAttrs: { lang: 'pt-BR' },
      titleTemplate: '%s | Vento Sul',
    },
  },
  runtimeConfig: {
    equipe: { email: '', senha: '' },
  },
  nitro: {
    experimental: { database: true },
  },
})
```

```ini .env
NUXT_APP_SECRET=troque-por-um-valor-longo-e-aleatorio-aqui
NUXT_EQUIPE_EMAIL=equipe@ventosul.example
NUXT_EQUIPE_SENHA=mar-azul-2026
```

> [!sim] Fora do Git
>
> Confira se `.env` e `.data` estão no `.gitignore`. O primeiro tem segredos. O segundo é o banco, com dados de pessoas.

## Passo 2: a regra, uma vez só

Em `shared/utils`, o mesmo código vale para o navegador e para o servidor:

```ts shared/utils/reserva.ts
import { z } from 'zod'

export function hoje() {
  return new Date().toLocaleDateString('sv-SE', { timeZone: 'America/Sao_Paulo' })
}

export function contarNoites(entrada: string, saida: string) {
  return Math.round((Date.parse(saida) - Date.parse(entrada)) / 86_400_000)
}

export const NovaReserva = z.object({
  quarto: z.string().min(1),
  nome: z.string().trim().min(2, 'Escreva o seu nome').max(80),
  entrada: z.iso.date('Escolha a entrada').refine(d => d >= hoje(), 'A entrada já passou'),
  saida: z.iso.date('Escolha a saída'),
}).refine(r => contarNoites(r.entrada, r.saida) >= 1, {
  path: ['saida'],
  message: 'A saída vem depois da entrada',
}).refine(r => contarNoites(r.entrada, r.saida) <= 30, {
  path: ['saida'],
  message: 'O limite é de 30 noites',
})
```

O idioma `sv-SE` (sueco) escreve a data como `2030-01-10`, o formato que o campo de data usa. Datas nesse formato podem ser comparadas como texto.

## Passo 3: o banco

```ts server/utils/banco.ts
import { useDatabase } from 'nitropack/runtime'

let pronta: Promise<unknown> | undefined

export async function banco() {
  const db = useDatabase()
  pronta ??= db.sql`CREATE TABLE IF NOT EXISTS reservas (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    quarto TEXT NOT NULL,
    nome TEXT NOT NULL,
    entrada TEXT NOT NULL,
    saida TEXT NOT NULL,
    total INTEGER NOT NULL
  )`
  await pronta
  return db
}
```

## Passo 4: reservar

```ts server/api/reservas.post.ts
import { createError, defineHandler, readValidatedBody, setResponseStatus } from 'nuxt/server'

export default defineHandler(async (event) => {
  const r = await readValidatedBody(event, NovaReserva)

  const quarto = acharQuarto(r.quarto)
  if (!quarto) throw createError({ status: 404, message: 'Quarto não encontrado' })

  const total = quarto.preco * contarNoites(r.entrada, r.saida)
  const db = await banco()
  const { rows } = await db.sql`
    INSERT INTO reservas (quarto, nome, entrada, saida, total)
    SELECT ${r.quarto}, ${r.nome}, ${r.entrada}, ${r.saida}, ${total}
    WHERE NOT EXISTS (
      SELECT 1 FROM reservas
      WHERE quarto = ${r.quarto} AND entrada < ${r.saida} AND saida > ${r.entrada}
    )
    RETURNING id`

  const id = rows?.[0]?.id
  if (!id) throw createError({ status: 409, message: 'Estas noites já estão reservadas' })

  setResponseStatus(event, 201)
  return { id: Number(id), total }
})
```

Três decisões importam aqui:

- O **total** é calculado no servidor. Se viesse do navegador, alguém reservaria por R$ 1.
- Conferir e gravar são **um comando só**. Em dois passos, dois pedidos juntos passariam pela conferência antes de qualquer um gravar.
- Duas estadias se cruzam quando cada uma começa antes de a outra acabar. Sair no dia em que o próximo entra é permitido.

```bash
curl -s -w ' %{http_code}\n' http://localhost:3000/api/reservas -H 'content-type: application/json' -d '{"quarto":"suite-mar","nome":"Ana","entrada":"2030-01-10","saida":"2030-01-13"}'
curl -s -o /dev/null -w '%{http_code}\n' http://localhost:3000/api/reservas -H 'content-type: application/json' -d '{"quarto":"suite-mar","nome":"Beto","entrada":"2030-01-12","saida":"2030-01-15"}'
curl -s -w ' %{http_code}\n' http://localhost:3000/api/reservas -H 'content-type: application/json' -d '{"quarto":"suite-mar","nome":"Beto","entrada":"2030-01-13","saida":"2030-01-15"}'
curl -s -o /dev/null -w '%{http_code}\n' http://localhost:3000/api/reservas -H 'content-type: application/json' -d '{"quarto":"suite-mar","nome":"Bia","entrada":"2030-02-10","saida":"2030-02-09"}'
```

```text Resposta
{"id":1,"total":1260} 201
409
{"id":2,"total":840} 201
400
```

## Passo 5: o formulário

```vue app/components/quarto/Reserva.vue
<script setup lang="ts">
import { FetchError } from 'ofetch'

const props = defineProps<{ quarto: Quarto }>()

const form = reactive({ nome: '', entrada: '', saida: '' })
const erros = ref<Record<string, string>>({})
const recado = ref('')
const enviando = ref(false)

const total = computed(() => {
  const noites = contarNoites(form.entrada, form.saida)
  return noites > 0 ? noites * props.quarto.preco : 0
})

async function reservar() {
  recado.value = ''
  erros.value = {}
  const conferido = NovaReserva.safeParse({ ...form, quarto: props.quarto.slug })
  if (!conferido.success) {
    for (const p of conferido.error.issues) erros.value[String(p.path[0])] ??= p.message
    return
  }

  enviando.value = true
  try {
    const r = await $fetch('/api/reservas', { method: 'POST', body: conferido.data })
    recado.value = `Reserva ${r.id} feita. Total: ${dinheiro(r.total)}`
    Object.assign(form, { nome: '', entrada: '', saida: '' })
  } catch (e) {
    recado.value = e instanceof FetchError && e.status === 409
      ? 'Estas noites já estão reservadas. Tente outras datas.'
      : 'Não conseguimos reservar agora. Tente de novo.'
  } finally {
    enviando.value = false
  }
}
</script>

<template>
  <form novalidate @submit.prevent="reservar">
    <h2>Reservar</h2>
    <p>
      <label>Nome <input v-model="form.nome" autocomplete="name"></label>
      <small v-if="erros.nome" role="alert">{{ erros.nome }}</small>
    </p>
    <p>
      <label>Entrada <input v-model="form.entrada" type="date"></label>
      <small v-if="erros.entrada" role="alert">{{ erros.entrada }}</small>
    </p>
    <p>
      <label>Saída <input v-model="form.saida" type="date" :min="form.entrada"></label>
      <small v-if="erros.saida" role="alert">{{ erros.saida }}</small>
    </p>
    <p v-if="total">Total previsto: {{ dinheiro(total) }}</p>
    <button :disabled="enviando">{{ enviando ? 'Reservando…' : 'Reservar' }}</button>
    <p role="status">{{ recado }}</p>
  </form>
</template>
```

Na página do quarto, acrescente uma linha antes do link de voltar:

```vue app/pages/quartos/[slug].vue (trecho)
<QuartoReserva :quarto="quarto" />
```

> [!nao] Conferir duas vezes não é repetição
>
> Na tela, a conferência é para ajudar a pessoa. No servidor, é para proteger o banco, porque o pedido pode vir de fora do seu formulário.

## Passo 6: a porta da equipe

```ts shared/types/auth.d.ts
declare module '#auth-utils' {
  interface User {
    email: string
    papel: 'equipe'
  }
}

export {}
```

```ts server/utils/equipe.ts
import { createError, useRuntimeConfig } from 'nuxt/server'
import type { RequestEvent } from 'nuxt/server'

let marca: Promise<string> | undefined

export async function conferirEquipe(email: string, senha: string) {
  const { equipe } = useRuntimeConfig()
  if (!equipe.email || !equipe.senha) return false
  marca ??= hashPassword(String(equipe.senha))
  const senhaCerta = await verifyPassword(await marca, senha)
  return senhaCerta && email.toLowerCase() === equipe.email.toLowerCase()
}

export async function exigirEquipe(event: RequestEvent) {
  const { user } = await requireUserSession(event)
  if (user.papel !== 'equipe') throw createError({ status: 403, message: 'Área da equipe' })
  return user
}
```

```ts server/api/entrar.post.ts
import { z } from 'zod'
import { createError, defineHandler, readValidatedBody } from 'nuxt/server'

const Dados = z.object({ email: z.email(), senha: z.string().min(1).max(200) })

export default defineHandler(async (event) => {
  const { email, senha } = await readValidatedBody(event, Dados)
  if (!(await conferirEquipe(email, senha))) {
    throw createError({ status: 401, message: 'E-mail ou senha incorretos' })
  }
  await setUserSession(event, { user: { email, papel: 'equipe' } })
  return { ok: true }
})
```

Uma conta única, vinda do ambiente, serve para começar. Com mais pessoas, crie uma tabela e guarde o resultado do `hashPassword` de cada uma.

```vue app/pages/entrar.vue
<script setup lang="ts">
const { fetch: atualizarSessao } = useUserSession()
const form = reactive({ email: '', senha: '' })
const erro = ref('')

useHead({ title: 'Entrar' })

async function entrar() {
  erro.value = ''
  try {
    await $fetch('/api/entrar', { method: 'POST', body: form })
  } catch {
    erro.value = 'E-mail ou senha incorretos'
    return
  }
  await atualizarSessao()
  await navigateTo('/painel')
}
</script>

<template>
  <form @submit.prevent="entrar">
    <h1>Entrar</h1>
    <p><label>E-mail <input v-model="form.email" type="email" autocomplete="username" required></label></p>
    <p><label>Senha <input v-model="form.senha" type="password" autocomplete="current-password" required></label></p>
    <p v-if="erro" role="alert">{{ erro }}</p>
    <button>Entrar</button>
  </form>
</template>
```

## Passo 7: o painel

```ts app/middleware/equipe.ts
export default defineNuxtRouteMiddleware(() => {
  const { loggedIn } = useUserSession()
  if (!loggedIn.value) return navigateTo('/entrar')
})
```

```ts server/api/painel/reservas/index.get.ts
import { defineHandler } from 'nuxt/server'

export default defineHandler(async (event) => {
  await exigirEquipe(event)
  const db = await banco()
  const { rows } = await db.sql`
    SELECT id, quarto, nome, entrada, saida, total FROM reservas ORDER BY entrada`
  return (rows ?? []).map(r => ({
    id: Number(r.id),
    quarto: acharQuarto(String(r.quarto))?.nome ?? String(r.quarto),
    nome: String(r.nome),
    entrada: String(r.entrada),
    saida: String(r.saida),
    total: Number(r.total),
  }))
})
```

```ts server/api/painel/reservas/[id].delete.ts
import { z } from 'zod'
import { createError, defineHandler, getRouterParam, setResponseStatus } from 'nuxt/server'

export default defineHandler(async (event) => {
  await exigirEquipe(event)
  const id = z.coerce.number().int().positive().safeParse(getRouterParam(event, 'id'))
  if (!id.success) throw createError({ status: 400, message: 'Número inválido' })

  const db = await banco()
  const { rows } = await db.sql`DELETE FROM reservas WHERE id = ${id.data} RETURNING id`
  if (!rows?.length) throw createError({ status: 404, message: 'Reserva não encontrada' })
  setResponseStatus(event, 204)
  return null
})
```

```vue app/pages/painel.vue
<script setup lang="ts">
definePageMeta({ middleware: 'equipe' })
useHead({ title: 'Painel' })

const { clear } = useUserSession()
const { data: reservas, refresh } = await useFetch('/api/painel/reservas')
const recado = ref('')

function dia(data: string) {
  return data.split('-').reverse().join('/')
}

async function cancelar(id: number) {
  if (!confirm(`Cancelar a reserva ${id}?`)) return
  try {
    await $fetch(`/api/painel/reservas/${id}`, { method: 'DELETE' })
    recado.value = `Reserva ${id} cancelada`
  } catch {
    recado.value = 'Não foi possível cancelar'
  }
  await refresh()
}

async function sair() {
  await clear()
  await navigateTo('/')
}
</script>

<template>
  <div>
    <h1>Reservas</h1>
    <button @click="sair">Sair</button>
    <p role="status">{{ recado }}</p>
    <p v-if="!reservas?.length">Nenhuma reserva ainda.</p>
    <table v-else>
      <thead>
        <tr><th>Quarto</th><th>Hóspede</th><th>Período</th><th>Total</th><th>Ação</th></tr>
      </thead>
      <tbody>
        <tr v-for="r in reservas" :key="r.id">
          <td>{{ r.quarto }}</td>
          <td>{{ r.nome }}</td>
          <td>{{ dia(r.entrada) }} a {{ dia(r.saida) }}</td>
          <td>{{ dinheiro(r.total) }}</td>
          <td><button :aria-label="`Cancelar a reserva de ${r.nome}`" @click="cancelar(r.id)">Cancelar</button></td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
```

Sem entrar, nem a página nem a API contam nada:

```bash
curl -s -o /dev/null -w '%{http_code} %{redirect_url}\n' http://localhost:3000/painel
curl -s -o /dev/null -w '%{http_code}\n' http://localhost:3000/api/painel/reservas
curl -s -o /dev/null -w '%{http_code}\n' -X DELETE http://localhost:3000/api/painel/reservas/1
```

```text Resposta
302 http://localhost:3000/entrar
401
401
```

## Passo 8: um teste para a regra

A regra das datas é o coração do sistema e não depende do Nuxt. Dá para testar sozinha:

```bash
npm install -D vitest
```

```ts test/reserva.test.ts
import { describe, expect, it } from 'vitest'
import { contarNoites, NovaReserva } from '../shared/utils/reserva'

const boa = { quarto: 'suite-mar', nome: 'Ana', entrada: '2030-01-10', saida: '2030-01-13' }

describe('reserva', () => {
  it('conta as noites, mesmo virando o mês', () => {
    expect(contarNoites('2030-01-30', '2030-02-02')).toBe(3)
  })

  it('aceita uma reserva certa', () => {
    expect(NovaReserva.safeParse(boa).success).toBe(true)
  })

  it.each([
    ['saída no mesmo dia', { saida: '2030-01-10' }],
    ['entrada no passado', { entrada: '2020-01-10', saida: '2020-01-12' }],
    ['nome vazio', { nome: ' ' }],
  ])('recusa %s', (_caso, troca) => {
    expect(NovaReserva.safeParse({ ...boa, ...troca }).success).toBe(false)
  })
})
```

```bash
npx vitest run
```

```text Terminal (trecho)
 Test Files  1 passed (1)
      Tests  5 passed (5)
```

## Antes de colocar no ar

- [ ] Troque o segredo e a senha, e cadastre os dois no servidor.
- [ ] Limite as tentativas em `/api/entrar` e `/api/reservas`, como em [segurança](/conceitos/seguranca-no-nuxt).
- [ ] Guarde a pasta `.data` fora da pasta trocada a cada versão, e faça cópia dela.
- [ ] Registre os erros, como em [observabilidade](/conceitos/observabilidade-no-nuxt).
- [ ] Publique em um [servidor Node](/conceitos/deploy-do-nuxt-em-servidor-node). Em função na nuvem, troque o SQLite por um banco com endereço próprio.

## Para ir além

1. Mostre no calendário os dias já ocupados.
2. Mande um e-mail de confirmação por uma [tarefa](/conceitos/tarefas-no-nitro).
3. Avise o painel na hora em que chegar uma reserva, com [tempo real](/conceitos/tempo-real-no-nuxt).
4. Escreva o teste do caminho completo com [Playwright](/conceitos/testes-de-ponta-a-ponta-no-nuxt).

> [!atencao] Leia o que você fez
>
> O projeto usa quase todos os módulos da trilha. Escolha um arquivo, explique em voz alta cada linha e volte ao artigo do que ainda travar.
