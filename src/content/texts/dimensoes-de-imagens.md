> [!definicao]
>
> Dimensionar é dizer **quanto espaço** a imagem ocupa. Isso evita distorção, evita que ela estoure a tela e evita que o texto **pule** quando ela termina de carregar.

## Sempre informe width e height

```html
<img src="lago.jpg" alt="Lago entre montanhas" width="600" height="400">
```

Use as medidas **do arquivo**. O navegador calcula a proporção, aqui 3 por 2, e reserva o lugar antes de a imagem chegar.

```animacao
deslocamento-de-layout
```

Esse pulo tem nome: **CLS** (Cumulative Layout Shift). É uma das medidas de qualidade que o Google acompanha.

## Faça caber na tela

```css-vivo
img { max-width: 100%; height: auto; }
```

```html-vivo redimensionar
<img src="/exemplos/paisagem.svg" alt="Lago entre montanhas" width="600" height="400">
```

- **`max-width: 100%`:** a imagem encolhe em telas estreitas, mas nunca passa do tamanho original.
- **`height: auto`:** a altura acompanha a largura. Sem isso, a imagem estica.

## Quando o espaço tem outra proporção

```html-vivo
<img src="/exemplos/paisagem-esticavel.svg" alt="Lago"
     width="220" height="70">
<img src="/exemplos/paisagem-esticavel.svg" alt="Lago"
     width="220" height="70" class="capa">
```

```css-vivo
.capa { object-fit: cover; }
```

A primeira ficou achatada, porque 220 por 70 não é a proporção do arquivo. Na segunda, `object-fit: cover` **corta as sobras** em vez de esticar.

## Telas de alta resolução

Em uma tela **2x**, cada pixel do CSS usa quatro da tela. Uma imagem de 300 pixels exibida com 300 fica um pouco borrada. Ofereça duas versões:

```html
<img src="logo.png" srcset="logo.png 1x, logo@2x.png 2x"
     alt="Padaria da Ana" width="300" height="100">
```

> [!atencao] CSS não emagrece o arquivo
>
> Uma foto de 4.000 pixels exibida com 300 continua sendo baixada inteira. Para isso existem as [imagens responsivas](/conceitos/imagens-responsivas).
