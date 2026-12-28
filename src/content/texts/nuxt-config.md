> [!definicao]
>
> O **`nuxt.config.ts`** é o arquivo onde você **muda o comportamento do Nuxt**. Ele fica na raiz do projeto e é lido quando você liga o servidor ou faz o build. Não é código das páginas: é a lista de escolhas.

> [!analogia] O quadro de disjuntores
>
> Todo prédio tem um painel com chaves etiquetadas: *cozinha*, *garagem*, *aquecedor*. No dia a dia ninguém mexe ali, porque o padrão já acende tudo. Você abre o painel quando quer **ligar algo novo** ou **mudar** um setor inteiro de uma vez.

```animacao
quadro-de-disjuntores-nuxtjs
```

## O mínimo

```ts nuxt.config.ts
export default defineNuxtConfig({
  compatibilityDate: '2026-12-01',
  devtools: { enabled: true },
})
```

O `defineNuxtConfig` não precisa de `import`. Ele também dá ao editor a lista de opções, com sugestões enquanto você digita.

A **`compatibilityDate`** é uma data combinada: "comporte-se como em 1º de dezembro de 2026". Uma mudança de comportamento posterior a essa data só vale quando você avançar a data, por decisão sua.

## As chaves que você mais vai usar

```ts nuxt.config.ts
export default defineNuxtConfig({
  css: ['~/assets/css/base.css'],

  app: {
    head: {
      htmlAttrs: { lang: 'pt-BR' },
      title: 'Pousada Vento Sul',
    },
  },

  routeRules: {
    '/antigo': { redirect: '/' },
  },

  vite: {
    build: { sourcemap: false },
  },
})
```

```css app/assets/css/base.css
body {
  font-family: system-ui, sans-serif;
  color: #1f2a37;
}
```

| Chave | Serve para |
| --- | --- |
| `modules` | Ligar [módulos](/conceitos/modulos-do-nuxt) prontos |
| `css` | Estilos do site inteiro |
| `app.head` | O `<head>` padrão, como idioma e título |
| `routeRules` | [Regras por endereço](/conceitos/route-rules): cache, redirecionamento |
| `runtimeConfig` | [Valores do ambiente](/conceitos/runtime-config), inclusive segredos |
| `vite` | Opções do Vite |
| `nitro` | Opções do [servidor](/conceitos/nitro) |

Com o servidor ligado, confira duas delas:

```bash
curl -s http://localhost:3000/ | grep -o 'lang="[^"]*"\|<title>.*</title>'
curl -s -o /dev/null -w '%{http_code} %{redirect_url}\n' http://localhost:3000/antigo
```

```text Resposta
lang="pt-BR"
<title>Pousada Vento Sul</title>
307 http://localhost:3000/
```

## Um valor para cada ambiente

As chaves `$development` e `$production` valem só naquele momento e se somam ao resto:

```ts nuxt.config.ts
export default defineNuxtConfig({
  $development: {
    app: { head: { title: '[dev] Pousada Vento Sul' } },
  },
})
```

No `npm run dev`, a aba mostra `[dev]`. No build de produção, fica o título normal. Isso evita mexer na página errada com duas abas abertas.

## O que não vai aqui

> [!nao] Senha escrita no arquivo
>
> O `nuxt.config.ts` vai para o Git. Uma chave escrita ali fica no histórico para sempre. Declare o nome em `runtimeConfig` e passe o valor por [variável de ambiente](/conceitos/runtime-config).

> [!nao] Um vite.config.ts ao lado
>
> O Nuxt não lê esse arquivo. Ponha as opções na chave `vite`.

Também não vai aqui o que muda enquanto o site roda, como o usuário logado ou o tema escolhido. Este arquivo é lido **uma vez**, no começo.

> [!atencao] Mudou e não aconteceu nada?
>
> Em desenvolvimento, salvar o arquivo reinicia o Nuxt sozinho. Em produção, o que está em `nuxt.config.ts` já foi **gravado dentro do build**. Para mudar ali, é preciso fazer o build de novo.
