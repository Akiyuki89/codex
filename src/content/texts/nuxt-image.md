> [!definicao]
>
> Uma foto do celular tem 4000 pixels de largura e vários megabytes. Na tela, ela ocupa 400. O **Nuxt Image** entrega uma versão **do tamanho certo e em formato leve**, gerada na primeira vez que alguém pede.

> [!analogia] O laboratório de fotos
>
> Ninguém carrega o negativo para mostrar as férias. O laboratório **revela no tamanho do porta-retratos** e guarda uma cópia para o próximo pedido igual. O negativo continua no arquivo, intacto.

```animacao
laboratorio-de-fotos-nuxtjs
```

## Instalar

```bash
npm install @nuxt/image
```

```ts nuxt.config.ts
export default defineNuxtConfig({
  modules: ['@nuxt/image'],
})
```

## Usar

As fotos ficam em `public/`:

```vue app/pages/index.vue
<template>
  <main>
    <NuxtImg
      src="/mar.jpg"
      alt="Suíte Mar com vista para a praia"
      width="400"
      height="300"
      format="webp"
    />
  </main>
</template>
```

```bash
curl -s http://localhost:3000/ | grep -o 'src="/_ipx[^"]*"'
```

```text Resposta
src="/_ipx/f_webp&amp;s_400x300/mar.jpg"
```

O endereço `/_ipx/` é o laboratório: ele lê a foto original, reduz para 400 por 300, converte para WebP e responde. O programa por trás se chama IPX.

A foto de teste deste artigo tem 1600 por 1200 pixels. Veja a diferença:

```bash
curl -s -o /dev/null -w '%{content_type}\n' http://localhost:3000/mar.jpg
curl -s -o /dev/null -w '%{content_type}\n' 'http://localhost:3000/_ipx/f_webp&s_400x300/mar.jpg'
```

```text Resposta
image/jpeg
image/webp
```

> [!nao] Sempre com width e height
>
> Com as medidas, o navegador reserva o espaço antes de a foto chegar. Sem elas, o texto pula quando a imagem aparece.

## Uma foto, várias telas

O celular não precisa da foto do monitor. Com `sizes`, o módulo gera várias, e o [navegador escolhe](/conceitos/imagens-responsivas):

```vue app/pages/capa.vue
<template>
  <NuxtImg
    src="/mar.jpg"
    alt="Vista da pousada"
    width="1600"
    height="900"
    sizes="100vw md:50vw"
  />
</template>
```

Leia assim: tela inteira no celular, metade a partir do tamanho `md` (768 pixels).

## O melhor formato para cada navegador

```vue app/pages/formatos.vue
<template>
  <NuxtPicture src="/mar.jpg" alt="Suíte Mar" width="400" height="300" format="avif,webp" />
</template>
```

AVIF é o mais leve, WebP vem depois, e o JPEG fica para navegadores antigos.

## Quando carregar

| Foto | O que usar |
|---|---|
| Mais abaixo na página | `loading="lazy"`: carrega quando chega perto |
| A principal, no topo | `preload` e `loading="eager"` |
| De fundo, em CSS | O composable `useImage()` monta o endereço |

> [!nao] Não ponha lazy na foto principal
>
> Ela é a que mais pesa na nota de velocidade. Adiar essa foto deixa o site mais lento.

## Fotos de outro site

Por segurança, só endereços autorizados são reduzidos:

```ts nuxt.config.ts
export default defineNuxtConfig({
  image: { domains: ['fotos.exemplo.com'] },
})
```

Sem isso, qualquer pessoa usaria o seu servidor para tratar as fotos dela.

## Onde o trabalho acontece

| Publicação | Quem reduz |
|---|---|
| Servidor Node | O próprio Nuxt, com IPX |
| `nuxt generate` | O build, uma vez, para os tamanhos que achar no HTML |
| Cloudflare e parecidos | O IPX não roda. Configure um `provider`, como `cloudflare` ou `vercel` |
