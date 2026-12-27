> [!definicao]
>
> **Autenticar** é descobrir quem é a pessoa. Ela manda e-mail e senha, o servidor confere e abre uma [sessão](/conceitos/sessoes-no-nuxt). O módulo **`nuxt-auth-utils`** traz as peças prontas.

> [!analogia] A chapelaria do teatro
>
> Você entrega o casaco e recebe uma ficha. O funcionário não decora o seu rosto: ele confere a **ficha**. E a pousada não guarda a sua senha: guarda uma marca feita por ela, como a de um carimbo na cera. Com a senha se refaz a marca, mas com a marca não se descobre a senha.

```animacao
ficha-da-chapelaria-nuxtjs
```

## Instalar

```bash
npm install nuxt-auth-utils
```

```ts nuxt.config.ts
export default defineNuxtConfig({
  modules: ['nuxt-auth-utils'],
})
```

```ini .env
NUXT_APP_SECRET=troque-por-um-valor-longo-e-aleatorio-aqui
```

> [!atencao] Tutoriais antigos
>
> Até a versão 0.5 do módulo, a variável era `NUXT_SESSION_PASSWORD`. Hoje ele usa o segredo do próprio Nuxt.

## Quem é a pessoa

Diga ao TypeScript o que a sessão guarda:

```ts shared/types/auth.d.ts
declare module '#auth-utils' {
  interface User {
    id: number
    nome: string
    papel: 'hospede' | 'equipe'
  }
}

export {}
```

## Contas

Para caber no exemplo, há uma conta só, em memória. Em um projeto, é uma tabela no [banco](/conceitos/banco-de-dados-no-nuxt):

```ts server/utils/contas.ts
interface Conta { id: number, email: string, nome: string, papel: 'hospede' | 'equipe', senha: string }

let contas: Promise<Conta[]> | undefined

async function criar(): Promise<Conta[]> {
  // hashPassword vem do módulo
  const senha = await hashPassword('mar-azul-2026')
  return [{ id: 1, email: 'ana@ventosul.example', nome: 'Ana', papel: 'equipe', senha }]
}

export async function acharConta(email: string) {
  contas ??= criar()
  return (await contas).find((c) => c.email === email.toLowerCase())
}
```

> [!sim] hashPassword
>
> Transforma a senha em um texto que não volta atrás, com o método scrypt. Ele é **lento de propósito**, para atrapalhar quem tenta adivinhar milhões de senhas.

## Entrar

```ts server/api/entrar.post.ts
import { createError, defineHandler, readValidatedBody } from 'nuxt/server'
import { z } from 'zod'

const dados = z.object({ email: z.email(), senha: z.string().min(1).max(200) })

export default defineHandler(async (event) => {
  const { email, senha } = await readValidatedBody(event, dados)
  const conta = await acharConta(email)

  if (!conta || !(await verifyPassword(conta.senha, senha))) {
    throw createError({ status: 401, message: 'E-mail ou senha incorretos' })
  }

  await setUserSession(event, {
    user: { id: conta.id, nome: conta.nome, papel: conta.papel },
  })
  return { ok: true }
})
```

```bash
curl -s -o /dev/null -w '%{http_code}\n' http://localhost:3000/api/entrar -H 'content-type: application/json' -d '{"email":"ana@ventosul.example","senha":"errada"}'
curl -s -w '\n' http://localhost:3000/api/entrar -H 'content-type: application/json' -d '{"email":"ana@ventosul.example","senha":"mar-azul-2026"}'
```

```text Resposta
401
{"ok":true}
```

> [!nao] Uma mensagem só
>
> "E-mail não cadastrado" conta a um estranho quem tem conta. Responda o mesmo nos dois casos.

## A página

```vue app/pages/entrar.vue
<script setup lang="ts">
const { fetch: atualizarSessao } = useUserSession()
const form = reactive({ email: '', senha: '' })
const erro = ref('')

async function entrar() {
  erro.value = ''
  try {
    await $fetch('/api/entrar', { method: 'POST', body: form })
    await atualizarSessao()
    await navigateTo('/')
  } catch {
    erro.value = 'E-mail ou senha incorretos'
  }
}
</script>

<template>
  <form @submit.prevent="entrar">
    <label>E-mail <input v-model="form.email" type="email" autocomplete="username" required></label>
    <label>Senha <input v-model="form.senha" type="password" autocomplete="current-password" required></label>
    <p v-if="erro" role="alert">{{ erro }}</p>
    <button>Entrar</button>
  </form>
</template>
```

```vue app/pages/index.vue
<script setup lang="ts">
const { loggedIn, user, clear } = useUserSession()
</script>

<template>
  <main>
    <p v-if="loggedIn">Olá, {{ user?.nome }} <button @click="clear()">Sair</button></p>
    <p v-else><NuxtLink to="/entrar">Entrar</NuxtLink></p>
  </main>
</template>
```

`useUserSession` já vale no servidor, então o "Olá, Ana" sai no HTML, sem piscar.

## Entrar com GitHub, Google e outros

O **OAuth** é o "Entrar com…". A pessoa se identifica no outro serviço, e ele avisa ao seu site quem ela é:

**Entrar com o GitHub**

```fluxo
Seu site [/auth/github]
GitHub [a pessoa autoriza]
Seu site [recebe nome e e-mail]
Sessão [aberta]
```

```ts server/routes/auth/github.get.ts
import { sendRedirect } from 'nuxt/server'

export default defineOAuthGitHubEventHandler({
  config: { emailRequired: true },
  async onSuccess(event, { user }) {
    await setUserSession(event, {
      user: { id: user.id, nome: user.name ?? user.login, papel: 'hospede' },
    })
    return sendRedirect(event, '/')
  },
})
```

Cadastre o aplicativo no GitHub, com o endereço de retorno `https://seu-site/auth/github`, e preencha `NUXT_OAUTH_GITHUB_CLIENT_ID` e `NUXT_OAUTH_GITHUB_CLIENT_SECRET`. O botão é um link comum: `<a href="/auth/github">`. O módulo traz dezenas de serviços com o mesmo formato, e também *passkeys*.

## Antes de abrir ao público

- Limite as tentativas por minuto, como em [segurança](/conceitos/seguranca-no-nuxt).
- Ofereça "esqueci a senha", com um link que vale uma vez e vence.
- Entrar não é poder tudo: falta [proteger as rotas](/conceitos/proteger-rotas-no-nuxt).
