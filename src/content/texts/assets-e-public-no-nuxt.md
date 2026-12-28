> [!definicao]
>
> O Nuxt tem duas pastas para arquivos. **`public/`** entrega cada arquivo como ele é, no endereço da raiz. **`app/assets/`** entrega ao Vite, que pode reduzir, embutir ou renomear.

> [!analogia] A vitrine e a oficina
>
> O que vai para a **vitrine** (public) fica exposto do jeito que chegou, com a etiqueta original. O que vai para a **oficina** (assets) é ajustado e ganha um número de série. A oficina só cuida do que está na lista de trabalho dela, e a lista é o seu código.

```animacao
vitrine-e-oficina-nuxtjs
```

## Na prática

```arvore
app/
  assets/
    img/selo.svg     # passa pelo build
public/
  favicon.ico        # /favicon.ico
  fotos/mar.svg      # /fotos/mar.svg
```

```vue app/pages/index.vue
<template>
  <main>
    <img src="/fotos/mar.svg" alt="Suíte Mar" width="40" height="40">
    <img src="~/assets/img/selo.svg" alt="Selo de qualidade" width="40" height="40">
  </main>
</template>
```

```xml public/fotos/mar.svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><rect width="10" height="10" fill="teal"/></svg>
```

O caminho de `public` não leva a palavra "public". O de `assets` começa com `~`, que é a pasta `app/`.

## O que muda

| | `public/` | `app/assets/` |
|---|---|---|
| Endereço | `/fotos/mar.svg` | `/_nuxt/selo.a1b2c3.svg` |
| Nome com código | Não | Sim |
| Cache do navegador | Curto, por cautela | Longo e seguro |
| Arquivo que ninguém usa | Vai junto | Fica de fora |
| Nome com variável | Funciona | Não funciona direto |

> [!sim] Para que serve o código no nome
>
> Se o arquivo mudar, o nome muda. O navegador pode guardar o antigo para sempre, sem risco de mostrar a versão velha.

> [!sim] Arquivo pequeno
>
> Até 4 KB, o Vite costuma embutir o conteúdo no próprio código, e não há um pedido a mais.

## A imagem que não aparece

```vue Não funciona
<img :src="`~/assets/img/${quarto}.jpg`">
```

O build lê o seu código como texto e procura caminhos completos. Um caminho que só existe na hora em que a página roda passa despercebido. Se o nome vem de uma variável, use `public`:

```vue app/pages/fotos.vue
<script setup lang="ts">
const quarto = ref('mar')
const { app } = useRuntimeConfig()
</script>

<template>
  <img :src="`${app.baseURL}fotos/${quarto}.svg`" :alt="quarto">
</template>
```

```bash
curl -s http://localhost:3000/fotos | grep -o '<img[^>]*>'
curl -s -o /dev/null -w '%{http_code}\n' http://localhost:3000/fotos/mar.svg
```

```text Resposta
<img src="/fotos/mar.svg" alt="mar">
200
```

O `app.baseURL` costuma ser `/`. Ele importa se o site for publicado em uma subpasta, como `empresa.com/pousada/`: nos caminhos fixos o Nuxt acerta sozinho, e nos montados com variável, não.

## Escolha rápida

```ramos
Que arquivo é?
- favicon, robots.txt, PDF para baixar -> public
- Foto com nome vindo da API -> public ou um serviço externo
- Ícone fixo do layout, CSS, fonte -> app/assets
- Modelo que só o servidor lê -> server/assets
```

> [!nao] public é público
>
> Tudo o que está ali pode ser aberto por qualquer pessoa que descubra o endereço. Planilha de clientes e cópia de banco não entram.

> [!atencao] Fotos grandes
>
> Para reduzir e converter, use o [Nuxt Image](/conceitos/nuxt-image), que lê de `public`.
