> [!definicao]
>
> Uma **rota aninhada** é uma página que aparece **dentro de outra página**. O pai fica parado, com o menu e o título, e só o miolo muda conforme o endereço.

> [!analogia] O fichário
>
> A capa e as abas coloridas do fichário **não mudam**. Você puxa a aba "Reservas" e troca só a folha que está à vista. Ninguém compra um fichário novo para virar uma folha. A página pai é a capa, e as filhas são as folhas.

```animacao
capa-e-folhas-nuxtjs
```

## A dupla: arquivo e pasta

```arvore
app/pages/
├── conta/
│   ├── index.vue       # /conta
│   └── reservas.vue    # /conta/reservas
└── conta.vue           # a capa das duas
```

O segredo está no nome repetido: **`conta.vue`** ao lado da pasta **`conta/`**. A capa tem o seu próprio `NuxtPage`:

```vue app/pages/conta.vue
<template>
  <main>
    <h1>Minha conta</h1>
    <nav>
      <NuxtLink to="/conta">Dados</NuxtLink>
      <NuxtLink to="/conta/reservas">Reservas</NuxtLink>
    </nav>
    <NuxtPage />
  </main>
</template>
```

```vue app/pages/conta/index.vue
<template>
  <section>Nome e telefone</section>
</template>
```

```vue app/pages/conta/reservas.vue
<template>
  <section>Suas próximas estadias</section>
</template>
```

A capa aparece nas duas, e o miolo muda:

```bash
for r in /conta /conta/reservas; do
  curl -s http://localhost:3000$r | grep -o '<h1>.*</h1>\|<section>.*</section>'
done
```

```html Resposta
<h1>Minha conta</h1>
<section>Nome e telefone</section>
<h1>Minha conta</h1>
<section>Suas próximas estadias</section>
```

Ao clicar de uma aba para outra, o Vue **não recria** a capa. Um texto digitado num campo de busca dela continua lá.

## Mandar dados para a filha

O `NuxtPage` aceita props e as repassa:

```vue app/pages/painel.vue
<script setup lang="ts">
const hoje = '27/12'
</script>

<template>
  <main>
    <NuxtPage :data="hoje" />
  </main>
</template>
```

```vue app/pages/painel/chegadas.vue
<script setup lang="ts">
defineProps<{ data?: string }>()
</script>

<template>
  <section>Chegadas de {{ data }}</section>
</template>
```

```bash
curl -s http://localhost:3000/painel/chegadas | grep -o '<section>.*</section>'
```

```html Resposta
<section>Chegadas de 27/12</section>
```

## Aninhar ou usar layout?

| Situação | Melhor |
| --- | --- |
| Cabeçalho e rodapé do site | [Layout](/conceitos/layouts-no-nuxt) |
| Abas de uma mesma tela, como conta ou ajustes | Rota aninhada |
| Filha que precisa de dados do pai | Rota aninhada |
| Mesma moldura em páginas sem relação | Layout |

## O erro clássico: a filha que não aparece

> [!nao] Criar o arquivo pai sem o NuxtPage
>
> Você tinha `quartos/[slug].vue` funcionando e criou `quartos.vue` para a lista. Agora `/quartos/mar` mostra a **lista**. O arquivo virou pai da pasta, e não há vão para a filha aparecer.

A saída depende da intenção. Se a lista e o detalhe são telas separadas, mova a lista para `quartos/index.vue`. Se o detalhe deve abrir dentro da lista, some um `<NuxtPage />`.

> [!atencao] Recriar de propósito
>
> De `/quartos/mar` para `/quartos/serra`, o `NuxtPage` já recria a página filha, porque o parâmetro mudou. Para controlar isso, use a prop `page-key` do `NuxtPage` ou a opção `key` do [`definePageMeta`](/conceitos/definepagemeta).
