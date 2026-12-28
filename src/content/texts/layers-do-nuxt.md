> [!definicao]
>
> Uma **layer** (camada) é um projeto Nuxt feito para **servir de base a outro**. Ela traz componentes, páginas, composables e configuração. O seu projeto recebe tudo e troca só o que quiser.

> [!analogia] A planta da rede
>
> A rede de pousadas tem uma planta padrão: recepção, café, quartos. Cada cidade **parte dela** e muda o que precisa. Paraty quer outra recepção? Desenha a sua por cima, e o resto continua vindo da planta. Se a planta ganhar uma saída de incêndio, todas ganham.

```animacao
planta-da-rede-nuxtjs
```

## Uma layer dentro do projeto

```arvore
app/
  pages/index.vue
layers/
  base/
    nuxt.config.ts
    app/
      app.config.ts
      components/
        MarcaDoSite.vue
        RodapePadrao.vue
```

```ts layers/base/nuxt.config.ts
export default defineNuxtConfig({})
```

```ts layers/base/app/app.config.ts
export default defineAppConfig({
  site: { nome: 'Rede Vento', telefone: '(00) 0000-0000' },
})
```

```vue layers/base/app/components/MarcaDoSite.vue
<template>
  <strong>{{ useAppConfig().site.nome }}</strong>
</template>
```

```vue layers/base/app/components/RodapePadrao.vue
<template>
  <footer>Rodapé da rede, {{ useAppConfig().site.telefone }}</footer>
</template>
```

O projeto usa sem importar nada, e troca o nome:

```ts app/app.config.ts
export default defineAppConfig({
  site: { nome: 'Vento Sul Paraty' },
})
```

```vue app/pages/index.vue
<template>
  <main>
    <MarcaDoSite />
    <RodapePadrao />
  </main>
</template>
```

E troca um componente inteiro, criando outro com o mesmo nome:

```vue app/components/RodapePadrao.vue
<template>
  <footer>Rodapé de Paraty</footer>
</template>
```

```bash
curl -s http://localhost:3000/ | grep -oE '<strong>[^<]*</strong>|<footer>[^<]*</footer>'
```

```text Resposta
<strong>Vento Sul Paraty</strong>
<footer>Rodapé de Paraty</footer>
```

## Quem vence

1. Os arquivos do seu projeto.
2. As pastas em `layers/`, da última para a primeira em ordem alfabética. Numere: `1.base`, `2.reservas`.
3. As layers listadas em `extends`, da primeira para a última.

As configurações são **somadas**, e não trocadas: no exemplo, `telefone` continuou existindo.

## De fora do projeto

```ts nuxt.config.ts
export default defineNuxtConfig({
  extends: [
    '../base-da-rede', // outra pasta
    '@rede-vento/base', // pacote do npm
    'github:rede-vento/base#v2', // repositório, com versão
  ],
})
```

> [!nao] Prenda a versão
>
> Sem `#v2`, um repositório traz sempre o último estado. Uma mudança na base quebraria o seu site sem você ter mexido em nada. Para layers remotas, instale também o pacote `giget`.

## Dividir um projeto grande

Layers também organizam **um site só**. Cada assunto vira uma pasta com tudo o que é dele:

```arvore
layers/
  1.base/       # botões, cores, layout
  2.reservas/   # páginas, componentes e API de reserva
  3.painel/     # área da equipe
app/            # só o que junta tudo
```

Quem mexe no painel trabalha em `3.painel` e não esbarra no resto. Cuidado com o til: mesmo dentro de uma layer, `~` aponta para o projeto principal. Para alcançar um arquivo dela, use um caminho relativo.

## Layer ou módulo?

> [!sim] Layer
>
> Você quer reaproveitar **partes visíveis**: páginas, componentes, layout.

> [!sim] Módulo
>
> Você quer **automatizar** a montagem, com opções. Veja [criar um módulo](/conceitos/criar-um-modulo-nuxt).

> [!atencao] Uma layer pode usar módulos
>
> Liste-os no `nuxt.config` dela, e o projeto recebe junto.
