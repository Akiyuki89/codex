> [!definicao]
>
> O **`<NuxtLink>`** é o link do Nuxt: troca de página **sem recarregar o site**. O **`navigateTo()`** faz a mesma troca **por código**, como depois de salvar um formulário.

> [!analogia] Porta interna ou porta da rua
>
> Para ir da sala à cozinha, você usa a **porta interna**: um passo, e a luz já estava acesa. A tag `<a>` comum sai pela porta da rua, dá a volta no quarteirão e toca a campainha para entrar na própria casa. Chega no mesmo lugar, mas **apaga e reacende tudo**.

```animacao
porta-interna-nuxtjs
```

## O link

```vue app/pages/index.vue
<template>
  <main>
    <NuxtLink to="/quartos">Ver quartos</NuxtLink>
    <NuxtLink :to="{ path: '/quartos', query: { vista: 'mar' } }">Com vista para o mar</NuxtLink>
    <NuxtLink to="https://nuxt.com">Site do Nuxt</NuxtLink>
    <NuxtLink to="/tarifas.pdf" external>Baixar tarifas</NuxtLink>
  </main>
</template>
```

```vue app/pages/quartos.vue
<template>
  <main>
    <h1>Quartos</h1>
  </main>
</template>
```

```bash
curl -s http://localhost:3000/ | grep -o '<a [^>]*>'
```

```html Resposta
<a href="/quartos">
<a href="/quartos?vista=mar">
<a href="https://nuxt.com" rel="noopener noreferrer">
<a href="/tarifas.pdf">
```

No fim, tudo é uma tag `<a>` de verdade. Buscadores e leitores de tela entendem, e o Ctrl+clique abre em outra aba. Veja o que o Nuxt cuidou:

- O **endereço de fora** ganhou o `rel` de proteção.
- O **`external`** avisa que aquilo é um arquivo, e não uma página. Sem ele, o roteador procuraria uma página chamada `tarifas.pdf`.

## Mais rápido que o clique

Quando um `NuxtLink` **aparece na tela**, o Nuxt baixa em segundo plano o código daquela página. Isso se chama *prefetch*. Quando você clica, quase tudo já chegou.

Numa lista com duzentos links, isso pode ser demais. Troque o gatilho para quando a pessoa passa o mouse ou foca o link:

```vue app/components/LinkDaLista.vue
<template>
  <NuxtLink to="/quartos" prefetch-on="interaction">Quartos</NuxtLink>
</template>
```

Para desligar num link só, use `no-prefetch`.

## Marcar onde a pessoa está

O link da página atual ganha a classe `router-link-active`. Quando o endereço é exatamente o mesmo, ganha também `router-link-exact-active` e o atributo `aria-current="page"`:

```vue app/components/MenuPrincipal.vue
<template>
  <nav>
    <NuxtLink to="/">Início</NuxtLink>
    <NuxtLink to="/quartos">Quartos</NuxtLink>
  </nav>
</template>

<style scoped>
.router-link-exact-active {
  font-weight: bold;
}
</style>
```

## Navegar por código

```vue app/pages/buscar.vue
<script setup lang="ts">
const cidade = ref('')

async function buscar() {
  await navigateTo({ path: '/quartos', query: { cidade: cidade.value } })
}
</script>

<template>
  <form @submit.prevent="buscar">
    <input v-model="cidade" aria-label="Cidade">
    <button>Buscar</button>
  </form>
</template>
```

| Chamada | O que faz |
| --- | --- |
| `navigateTo('/quartos')` | Vai para a página |
| `navigateTo('/quartos', { replace: true })` | Vai sem deixar a atual no histórico |
| `navigateTo('/novo', { redirectCode: 301 })` | No servidor, redireciona de vez |
| `navigateTo('https://…', { external: true })` | Sai do site |

Sem o `external: true`, um endereço de fora **causa erro**. É uma proteção: ela evita que um endereço vindo de um usuário leve o visitante a um site falso.

Durante a renderização no servidor, o `navigateTo` vira um redirecionamento HTTP:

```vue app/pages/ofertas.vue
<script setup lang="ts">
await navigateTo('/quartos')
</script>

<template>
  <main>Redirecionando</main>
</template>
```

```bash
curl -s -o /dev/null -w '%{http_code} %{redirect_url}\n' http://localhost:3000/ofertas
```

```text Resposta
302 http://localhost:3000/quartos
```

## A barra de carregamento

O **`<NuxtLoadingIndicator />`**, posto no `app.vue`, mostra uma barrinha no topo enquanto a próxima página carrega:

```vue app/app.vue
<template>
  <div>
    <NuxtLoadingIndicator color="#0f766e" />
    <NuxtPage />
  </div>
</template>
```

## Quando usar cada um

> [!sim] NuxtLink
>
> Tudo em que a pessoa clica **para ir** a algum lugar.

> [!nao] Botão com navigateTo no lugar de link
>
> Quem usa leitor de tela não sabe que aquilo leva a outra página, e abrir em nova aba deixa de funcionar.

> [!atencao] `await` ou `return`, sempre
>
> O `navigateTo` devolve uma promessa. Dentro de um [middleware](/conceitos/middleware-de-rota-no-nuxt), esquecer o `return` faz a página protegida abrir mesmo assim.
