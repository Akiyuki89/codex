> [!definicao]
>
> No Nuxt, **criar uma página é criar um arquivo**. O arquivo `app/pages/contato.vue` responde em `/contato`. O Nuxt lê a pasta `app/pages` e monta a lista de rotas do [Vue Router](/conceitos/vue-router) por você.

> [!analogia] As placas dos quartos
>
> Na pousada, ninguém mantém um caderno dizendo "o quarto 12 fica depois do 11". A **placa na porta** já é o endereço. Construiu um quarto e pregou a placa? Ele já pode receber hóspedes. Em `app/pages`, o nome do arquivo é a placa.

```animacao
placa-na-porta-nuxtjs
```

## Do arquivo ao endereço

| Arquivo em `app/pages` | Endereço |
| --- | --- |
| `index.vue` | `/` |
| `contato.vue` | `/contato` |
| `quartos/index.vue` | `/quartos` |
| `quartos/promocoes.vue` | `/quartos/promocoes` |

O nome `index` significa "a entrada desta pasta".

```vue app/pages/index.vue
<template>
  <main>
    <h1>Pousada Vento Sul</h1>
  </main>
</template>
```

```vue app/pages/quartos/index.vue
<template>
  <main>
    <h1>Nossos quartos</h1>
  </main>
</template>
```

```vue app/pages/contato.vue
<template>
  <main>
    <h1>Fale conosco</h1>
  </main>
</template>
```

Peça as três e uma que não existe:

```bash
for r in / /quartos /contato /piscina; do
  curl -s -o /dev/null -w "%{http_code} $r\n" http://localhost:3000$r
done
```

```text Resposta
200 /
200 /quartos
200 /contato
404 /piscina
```

O 404 também veio de graça.

## Onde a página aparece

O `app.vue` é o prédio, e o **`<NuxtPage />`** é o vão onde a página da vez se encaixa. O que estiver em volta aparece em todas:

```vue app/app.vue
<template>
  <div>
    <header>Vento Sul</header>
    <NuxtPage />
    <footer>Aberta o ano todo</footer>
  </div>
</template>
```

Se você apagar o `app.vue`, o Nuxt usa um padrão que já contém o `NuxtPage`. Para molduras diferentes por página, use os [layouts](/conceitos/layouts-no-nuxt).

## Agrupar sem mudar o endereço

Uma pasta **entre parênteses** some da URL. Ela só organiza:

```arvore
app/pages/
├── (institucional)/
│   ├── sobre.vue       # /sobre
│   └── historia.vue    # /historia
└── index.vue           # /
```

## Um elemento só na raiz

Cada página deve ter **um único elemento** no topo do template:

```vue app/pages/ruim.vue
<template>
  <!-- comentário também conta -->
  <h1>Quartos</h1>
  <p>Escolha o seu</p>
</template>
```

Se o visitante abre esse endereço direto, parece tudo certo. Quando chega por um link, a transição entre páginas pode falhar, e a tela fica vazia. Embrulhe tudo em um `<main>` ou `<div>`, e deixe os comentários do lado de dentro.

## Quando usar

> [!sim] Use páginas
>
> Sempre que a tela merece um endereço que alguém possa salvar, compartilhar ou achar na busca.

> [!nao] Página para cada janelinha
>
> Um aviso que abre por cima da tela é um componente. Ele não precisa de rota.

> [!atencao] Sem páginas, sem roteador
>
> Se a pasta `app/pages` não existe, o Nuxt nem inclui o Vue Router no pacote. Uma página única de divulgação pode viver só com o `app.vue`, e fica mais leve.
