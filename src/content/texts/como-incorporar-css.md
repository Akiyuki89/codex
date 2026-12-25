Há três lugares para escrever CSS. O que muda é o **alcance** de cada um.

## Externo — o padrão

Um arquivo `.css` separado, ligado à página com `<link>` dentro do `<head>`.

```css estilos.css
p {
  color: blue;
  font-size: 16px;
}
```

```html index.html
<!DOCTYPE html>
<html lang="pt-BR">
  <head>
    <meta charset="UTF-8" />
    <title>Minha página</title>
    <link rel="stylesheet" href="estilos.css" />
  </head>
  <body>
    <p>Este parágrafo usa CSS externo.</p>
  </body>
</html>
```

O mesmo arquivo serve para o site todo, e o navegador o guarda em cache: a segunda página abre mais rápido.

## Interno

A tag `<style>`, também no `<head>`. Vale **só para aquela página**.

```html
<head>
  <style>
    p { color: blue; }
  </style>
</head>
```

Bom para uma página isolada, um teste ou um e-mail.

## Inline

O atributo `style`, direto no elemento. Vale **só para ele**.

```html-vivo
<p style="color: blue; font-size: 20px;">Só este parágrafo muda.</p>
<p>Este continua igual.</p>
```

## Qual usar?

| Forma | Alcance | Quando |
| --- | --- | --- |
| Externo | O site todo | Quase sempre |
| Interno | Uma página | Página única, protótipo, e-mail |
| Inline | Um elemento | Valor calculado, como a largura de uma barra de progresso |

> [!atencao] Inline demais vira dor de cabeça
>
> Ele se repete em cada elemento, não aceita `:hover` nem media queries e ganha de quase toda regra do arquivo. Para mudar depois, só caçando um por um.
