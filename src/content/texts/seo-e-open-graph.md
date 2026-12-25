> [!definicao]
>
> **SEO** é deixar a página fácil de **encontrar e entender** pelos buscadores. **Open Graph** são as meta tags que montam a **prévia** quando alguém compartilha o link.

## O que ajuda na busca

- **Um `<title>` por página:** diz o assunto e o nome do site.
- **Uma `description` útil:** pode virar o texto do resultado.
- **Títulos em ordem:** `h1` com o assunto, `h2` com as partes.
- **Links com `<a href>`:** o robô segue links, e não cliques em `<div>`.
- **Texto no HTML:** conteúdo que só aparece com JavaScript demora mais para ser lido, ou nem é.
- **Página rápida:** abre logo e funciona bem no celular.

> [!nao] Truques que não funcionam
>
> Repetir a palavra-chave no texto inteiro, encher a tag `keywords` e esconder texto da cor do fundo. O melhor que acontece é nada, e o pior é uma punição.

## O endereço oficial

A mesma página pode abrir em `/bolos`, `/bolos?ordem=preco` e `/bolos/`. Diga qual vale:

```html
<link rel="canonical" href="https://padaria.com/bolos">
```

Em um site com vários idiomas, ligue as versões:

```html
<link rel="alternate" hreflang="pt-BR" href="https://padaria.com/bolos">
<link rel="alternate" hreflang="en" href="https://padaria.com/en/cakes">
```

## A prévia do link

```html
<meta property="og:title" content="Bolos por encomenda">
<meta property="og:description" content="Fubá, cenoura e chocolate.">
<meta property="og:image" content="https://padaria.com/previa.jpg">
<meta property="og:url" content="https://padaria.com/bolos">
<meta name="twitter:card" content="summary_large_image">
```

- **`og:image`:** precisa do **endereço completo**, com `https://`. O tamanho mais comum é 1200 × 630.
- **`twitter:card`:** pede a imagem grande no X, que lê também as tags `og:`.

> [!atencao] Mudei e a prévia continua velha
>
> WhatsApp, Facebook e LinkedIn guardam a prévia. O Facebook e o LinkedIn têm uma página de teste que força a atualização.

## Dados estruturados

Descrevem o conteúdo em um formato que o buscador entende sem adivinhar. Com eles, uma receita **pode** aparecer com foto, nota e tempo de preparo.

```html
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "Recipe",
  "name": "Bolo de fubá",
  "totalTime": "PT50M",
  "image": "https://padaria.com/bolo.jpg"
}
</script>
```

Descreva só o que está **visível** na página. Confira no Teste de Pesquisa Aprimorada, do Google.

## Arquivos na raiz do site

- **`robots.txt`:** diz quais caminhos os robôs não devem visitar. Não protege nada: é um pedido, e público.
- **`sitemap.xml`:** a lista das suas páginas, para o buscador não depender só dos links.
