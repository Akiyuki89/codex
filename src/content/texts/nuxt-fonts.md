> [!definicao]
>
> O módulo **Nuxt Fonts** lê o seu CSS, encontra o nome da fonte, **baixa o arquivo no build** e o serve do seu próprio endereço. Você não escreve `@font-face` nem um `<link>` para o Google.

> [!analogia] O figurino da peça
>
> Se o figurino vem de outra cidade no dia da estreia, o ator entra de roupa comum e **troca no meio da cena**: a plateia vê a troca. O módulo busca o figurino no dia anterior. E a roupa reserva tem as mesmas medidas, para ninguém tropeçar se houver atraso.

```animacao
figurino-da-peca-nuxtjs
```

## Instalar e usar

```bash
npm install @nuxt/fonts
```

```ts nuxt.config.ts
export default defineNuxtConfig({
  modules: ['@nuxt/fonts'],
  css: ['~/assets/css/fontes.css'],
})
```

```css app/assets/css/fontes.css
body {
  font-family: 'Inter', sans-serif;
}
```

```vue app/pages/index.vue
<template>
  <h1>Vento Sul</h1>
</template>
```

É tudo. No build, o módulo procura `Inter` em serviços como Google Fonts, Bunny e Fontsource. O endereço dela no resultado é do seu site:

```bash
curl -s http://localhost:3000/ | grep -o 'url([^)]*woff2)' | head -1 | cut -c1-10
```

```text Resposta
url(/_nuxt
```

## Por que não usar o link do Google

| | `<link>` do Google | Nuxt Fonts |
|---|---|---|
| Pedido a outro site | Sim, em cada visita nova | Não |
| O Google recebe o IP do visitante | Sim | Não |
| Texto pula ao carregar | Costuma | Pouco |
| Precisa de internet | Na visita | No build |

A segunda linha interessa à LGPD: o IP é um dado pessoal.

## O pulo do texto

Enquanto a fonte não chega, o navegador mostra uma do sistema. Se ela for mais larga, as linhas quebram em outro lugar, e a página **se mexe** quando a certa aparece. O módulo cria uma fonte reserva ajustada: Arial com as medidas da Inter. Por isso a troca quase não se nota.

## Escolher pesos

Por padrão, vêm os pesos de 400 a 700, normal e itálico. Para outros:

```ts nuxt.config.ts
export default defineNuxtConfig({
  fonts: {
    families: [{ name: 'Inter', weights: ['100 900'], styles: ['normal'] }],
  },
})
```

Cada peso a mais pode ser um arquivo a mais. A Inter é uma fonte *variável*: um arquivo só atende a todos.

## Uma fonte sua

Ponha os arquivos em `public/fonts`, com o peso no nome:

```arvore
public/fonts/
  vento-sul.woff2        # peso 400
  vento-sul-bold.woff2   # peso 700
```

E use pelo nome, com espaço: `font-family: 'Vento Sul'`. Prefira o formato `woff2`, o mais leve.

## Com Tailwind

Declare no tema, e o módulo também encontra:

```css
@theme {
  --font-sans: 'Inter', sans-serif;
}
```

> [!nao] Fonte não encontrada
>
> O módulo só lê CSS. Uma fonte escrita em `style=""` ou definida por JavaScript passa despercebida. Declare em um arquivo de estilo.

> [!nao] Duas famílias bastam
>
> Uma para títulos, outra para texto. A terceira custa mais tempo de espera do que acrescenta.
