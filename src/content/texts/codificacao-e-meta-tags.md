> [!definicao]
>
> **Codificação** é a regra que transforma letras em bytes. **Meta tags** são informações sobre a página, no `<head>`, lidas por navegadores, buscadores e redes sociais.

## Codificação — por que o ç vira Ã§

O arquivo é gravado em bytes. Se ele foi salvo de um jeito e lido de outro, os acentos quebram: `ação` vira `aÃ§Ã£o`.

```html
<head>
  <meta charset="UTF-8">
</head>
```

O **UTF-8** representa praticamente todos os idiomas e emojis, e é a única codificação aceita pelo padrão atual. Coloque essa linha no começo do `<head>`: o navegador só a procura nos primeiros 1.024 bytes.

## As meta tags que valem a pena

```html
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="description" content="Pães artesanais assados todo dia em Santos.">
<meta name="robots" content="noindex">
<meta name="theme-color" content="#0b6b57">
```

- **`viewport`:** ajusta a página à largura do aparelho. Sem ela, nenhum layout responsivo funciona no celular.
- **`description`:** um resumo curto. O buscador **pode** usá-lo no resultado.
- **`robots`:** controla a indexação. `noindex` tira a página da busca.
- **`theme-color`:** pinta a barra do navegador em alguns celulares.

As redes sociais leem outras tags para montar a prévia do link. Elas estão em [SEO e Open Graph](/conceitos/seo-e-open-graph).

> [!nao] Bloquear o zoom
>
> `user-scalable=no` e `maximum-scale=1` impedem que uma pessoa com baixa visão aumente o texto. Não use.

> [!atencao] Três que você pode pular
>
> `keywords` é ignorada pelo Google há muitos anos. `robots` com `index, follow` só repete o padrão. E `author` não muda nada na busca.
