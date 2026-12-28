> [!definicao]
>
> **Cache** é guardar uma resposta pronta para usar de novo. No Nuxt, a regra é escrita por endereço, em `routeRules`. Escolher errado para um lado deixa o site lento. Para o outro, entrega a página de um aluno a outro.

> [!analogia] O jornal, o painel e a carta
>
> O **jornal** é impresso uma vez, e a cidade inteira lê o mesmo. O **painel** da rodoviária também é um só para todos, mas troca de minuto em minuto. A **carta** tem o seu nome no envelope: ninguém tira cópia para deixar no balcão.

```animacao
jornal-painel-e-carta-nuxtjs
```

## As três regras

```ts nuxt.config.ts
export default defineNuxtConfig({
  compatibilityDate: '2026-12-01',
  runtimeConfig: {
    segredo: '', // NUXT_SEGREDO
    pasta: 'dados', // NUXT_PASTA
    atrasDeProxy: false, // NUXT_ATRAS_DE_PROXY
    validadeDoLink: 120, // segundos
  },
  routeRules: {
    // Igual para todos e muda pouco: pronto no build.
    '/': { prerender: true },
    '/cursos/**': { prerender: true },
    // Igual para todos, mas muda: refaz no máximo uma vez por minuto, sem ninguém esperar.
    // O `prerender: false` impede o build de seguir o link e congelar a página para sempre.
    '/agenda': { swr: 60, prerender: false },
    '/api/agenda': { swr: 60 },
    // De uma pessoa só: não pode parar em cache nenhum.
    '/aluno/**': { prerender: false, headers: { 'cache-control': 'private, no-store' } },
    '/api/aluno/**': { headers: { 'cache-control': 'private, no-store' } },
  },
  nitro: {
    compressPublicAssets: true, // guarda cada arquivo já comprimido, em gzip e brotli
    prerender: { crawlLinks: true, failOnError: true },
  },
  app: { head: { htmlAttrs: { lang: 'pt-BR' }, title: 'Escola de música' } },
})
```

| Página | Regra | Quem trabalha na visita |
| --- | --- | --- |
| `/` e `/cursos/**` | `prerender` | Ninguém: é um arquivo |
| `/agenda` | `swr: 60` | O servidor, uma vez por minuto |
| `/aluno/**` | `private, no-store` | O servidor, toda vez |

*SWR* quer dizer “entregue o velho enquanto busca o novo”. Passado o minuto, o próximo visitante ainda recebe a página guardada, na hora, e a nova é feita por trás.

## A armadilha que nos pegou

No *build*, um robô abre `/` e **segue todos os links**. Na primeira versão deste projeto, ele seguiu também “Ao vivo” e “Meus cursos”:

- A agenda virou um arquivo, e ficaria **congelada para sempre**. A regra `swr` nem era consultada, porque o arquivo pronto vem antes.
- A área do aluno foi visitada sem login. O robô guardou o que viu: um **desvio para a tela de entrada**. A Ana entraria com a senha certa e seria mandada de volta, sem parar.

O `prerender: false` nessas rotas resolve, e um teste confere que elas não viram arquivo.

## A página inicial

```vue app/pages/index.vue
<script setup lang="ts">
const { data: cursos } = await useFetch('/api/cursos', { default: () => [] })
const instrumentos = computed(() => [...new Set(cursos.value.map((c) => c.instrumento))])

const instrumento = ref('')
const busca = ref('')
const visiveis = computed(() => {
  const texto = busca.value.toLocaleLowerCase()
  return new Set(cursos.value.filter((c) => (!instrumento.value || c.instrumento === instrumento.value) && c.nome.toLocaleLowerCase().includes(texto)).map((c) => c.slug))
})
useSeoMeta({ title: 'Cursos de música on-line', description: 'Aulas de violão, piano, canto e mais nove instrumentos.' })
</script>

<template>
  <h1>Aprenda um instrumento</h1>
  <div class="filtros">
    <label>Instrumento
      <select v-model="instrumento">
        <option value="">Todos</option>
        <option v-for="i in instrumentos" :key="i">{{ i }}</option>
      </select>
    </label>
    <label>Buscar <input v-model="busca" type="search" /></label>
    <output>{{ visiveis.size }} cursos</output>
  </div>
  <ul class="cursos">
    <li v-for="c in cursos" v-show="visiveis.has(c.slug)" :key="c.slug">
      <LazyCartaoCurso :curso="c" hydrate-never />
    </li>
  </ul>
</template>
```

```vue app/components/CartaoCurso.vue
<script setup lang="ts">
defineProps<{ curso: { slug: string; nome: string; nivel: number; preco: number; resumo: string } }>()
</script>

<template>
  <NuxtLink class="cartao" :to="`/cursos/${curso.slug}`">
    <strong>{{ curso.nome }}</strong>
    <p>{{ curso.resumo }}</p>
    <small>Nível {{ curso.nivel }} · R$ {{ curso.preco }} por mês</small>
  </NuxtLink>
</template>
```

O `Lazy` com `hydrate-never` diz: este cartão já veio pronto no HTML, e **não precisa de JavaScript**. Ele é um link, e links funcionam sozinhos. O filtro continua vivo porque age no `<li>` em volta, com `v-show`.

Medimos três jeitos, com o processador quatro vezes mais lento:

| Cartões | Trabalho na tela ao abrir |
| --- | --- |
| Hidratados de uma vez | 178 ms |
| Hidratados ao aparecer | 198 ms |
| Nunca hidratados | cerca de 146 ms |

Hidratar ao aparecer foi **pior** aqui: são 120 vigias para 120 cartões pequenos.

## O curso e a agenda

```vue app/pages/cursos/[slug].vue
<script setup lang="ts">
const { slug } = useRoute('cursos-slug').params
const { data: curso, error } = await useFetch(`/api/cursos/${slug}`)
if (error.value || !curso.value) throw createError({ statusCode: 404, message: 'Curso não encontrado', fatal: true })
useSeoMeta({ title: () => curso.value!.nome, description: () => curso.value!.resumo })
</script>

<template>
  <article v-if="curso">
    <h1>{{ curso.nome }}</h1>
    <p>{{ curso.descricao }}</p>
    <ol>
      <li v-for="a in curso.aulas" :key="a.id">{{ a.titulo }} · {{ Math.round(a.duracao / 60) }} min</li>
    </ol>
  </article>
</template>
```

```vue app/pages/agenda.vue
<script setup lang="ts">
const { data: aulas } = await useFetch('/api/agenda', { default: () => [] })
const dia = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'full', timeZone: 'America/Sao_Paulo' })
useSeoMeta({ title: 'Aulas ao vivo' })
</script>

<template>
  <h1>Aulas ao vivo</h1>
  <ul>
    <li v-for="a in aulas" :key="a.curso">{{ dia.format(a.inicio) }}: {{ a.nome }}, {{ a.vagas }} vagas</li>
  </ul>
</template>
```

As rotas da API que elas chamam têm uma linha cada:

```ts server/api/cursos/index.get.ts
export default atender(() => usarEscola().catalogo())
```

```ts server/api/cursos/[slug].get.ts
export default atender((event) => usarEscola().curso(getRouterParam(event, 'slug')!))
```

```ts server/api/agenda.get.ts
export default atender(() => usarEscola().agenda())
```

## O nome do aluno na página de todos

O cabeçalho mostra “Olá, Ana”, mas a página é a mesma para todos. Então o nome **não pode vir no HTML**. Ele chega depois, pedido pelo navegador:

```vue app/app.vue
<template>
  <NuxtRouteAnnouncer />
  <header>
    <strong><NuxtLink to="/">Escola de música</NuxtLink></strong>
    <NuxtLink to="/agenda">Ao vivo</NuxtLink>
    <QuemEntrou />
  </header>
  <main><NuxtPage /></main>
</template>

<style src="./assets/escola.css"></style>
```

```vue app/components/QuemEntrou.vue
<script setup lang="ts">
// Esta parte está em páginas prontas no build, iguais para todos. O nome só pode chegar depois, no navegador.
const { data: eu } = useFetch('/api/eu', { key: 'eu', server: false, lazy: true })
async function sair() {
  await $fetch('/api/sair', { method: 'POST' })
  reloadNuxtApp({ path: '/' }) // recomeça do zero: nada do aluno fica na memória da página
}
</script>

<template>
  <span v-if="eu?.nome">
    <NuxtLink to="/aluno">Olá, {{ eu.nome }}</NuxtLink>
    <button type="button" @click="sair">Sair</button>
  </span>
  <NuxtLink v-else to="/entrar">Entrar</NuxtLink>
</template>
```

O `server: false` é a peça-chave. Sem ele, o nome de quem visitasse na hora errada ficaria gravado para o mundo.

> [!nao] Cache na área do aluno
>
> Pusemos `swr: 60` em `/aluno/**` para ver. O Nitro esconde o cookie nas rotas com cache, e todo aluno foi mandado para a tela de entrada. Um cache externo, na frente do servidor, pode não ter esse cuidado: aí a página de um chega a outro. Comece pelas rotas privadas.

> [!atencao] O preço de deixar pronto
>
> Mudou o preço de um curso? A página só muda no próximo *build*. Se a escola edita o catálogo todo dia, troque `prerender` por `swr: 3600`: perde um pouco de velocidade e ganha uma hora como atraso máximo.
