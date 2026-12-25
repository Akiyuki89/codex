> [!definicao]
>
> `loading` decide **quando** a imagem é baixada. `fetchpriority` decide **com que urgência**, em relação aos outros arquivos.

Uma página longa pode ter 40 fotos, e a maioria das pessoas não rola até o fim. Baixar todas de uma vez atrasa justamente a que está à vista.

```animacao
carregamento-de-imagens
```

## loading — adiar o que está longe

```html
<img src="foto-30.jpg" alt="Bolo de cenoura" width="400" height="300"
     loading="lazy">
```

O navegador só baixa quando a imagem está **chegando perto** da tela, um pouco antes de aparecer. O padrão é `eager`: baixar logo.

Informe sempre `width` e `height`. Sem o espaço reservado, a página pula a cada foto que chega.

## fetchpriority — adiantar a principal

```html
<img src="capa.jpg" alt="Vitrine da padaria" width="1200" height="600"
     fetchpriority="high">
```

O navegador começa tratando as imagens como pouco urgentes, porque ainda não sabe quais vão aparecer. Com `high`, a principal entra na frente. O valor `low` faz o contrário.

Essa imagem costuma ser o **LCP** (Largest Contentful Paint), o maior elemento da primeira tela, usado para medir a velocidade da página.

> [!sim] A receita
>
> - Imagem principal: `fetchpriority="high"`
> - Outras do topo: nada
> - Abaixo da dobra: `loading="lazy"`

> [!nao] O erro mais comum
>
> Pôr `loading="lazy"` em **todas** as imagens. A principal passa a esperar o layout ficar pronto e aparece mais tarde.

> [!atencao] Suporte
>
> `loading` funciona em todos os navegadores atuais, em imagens e em `<iframe>`. `fetchpriority` funciona em todos desde outubro de 2024. Onde não houver suporte, o atributo é ignorado, sem quebrar nada.
