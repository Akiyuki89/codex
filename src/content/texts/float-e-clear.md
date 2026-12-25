`float` encosta o elemento em um lado, e o **texto contorna** o que sobrou. É para isso que ele foi criado, como em uma revista.

```css-vivo
.foto { float: left; width: 90px; margin: 0 14px 6px 0; }
```

```html-vivo
<img class="foto" src="/exemplos/vale.png" alt="Montanhas ao pôr do sol">
<p>A foto fica à esquerda, e este texto passa pelo lado dela. Quando a foto acaba,
as linhas voltam a ocupar toda a largura, como em uma revista impressa. É assim que
jornais encaixam imagens no meio das colunas há mais de um século, sem deixar um
vazio ao lado de cada uma.</p>
```

## Parar de contornar

- **`clear: both`:** este elemento desce para baixo dos flutuantes.
- **`display: flow-root` no pai:** o pai cresce para envolver os flutuantes.

```css-vivo
.solto    { background: #fecaca; }
.contido  { background: #bbf7d0; display: flow-root; }
.solto img, .contido img { float: left; width: 60px; }
.depois   { clear: both; }
```

```html-oculto
<div class="solto">O fundo não acompanha <img src="/exemplos/vale.png" alt=""></div><p class="depois">&nbsp;</p><div class="contido">O fundo envolve a imagem <img src="/exemplos/vale.png" alt=""></div>
```

> [!atencao] O antigo clearfix
>
> Em códigos antigos, você verá `.clearfix::after { content: ""; display: table; clear: both; }`. O `flow-root` faz o mesmo em uma linha.

## Contornar uma forma

```css-vivo
.circulo {
  float: left; width: 120px; height: 120px; margin-right: 12px;
  border-radius: 50%; background: #7c3aed;
  shape-outside: circle();
}
```

```html-oculto
<div class="circulo"></div>As linhas acompanham a curva do círculo, e não o quadrado em volta dele. O começo de cada linha muda conforme a forma, até o texto passar da altura do círculo e voltar ao normal.
```

> [!nao] Colunas com float
>
> Antes do Flexbox e do Grid, era o único jeito. Hoje só dá trabalho: alturas diferentes e contas de largura. Use [Flexbox](/conceitos/flexbox) ou [Grid](/conceitos/css-grid).
