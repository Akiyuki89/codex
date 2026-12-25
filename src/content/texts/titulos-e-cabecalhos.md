> [!definicao]
>
> O `<title>` é o **nome da página**, mostrado na aba e na busca. Os cabeçalhos, de `<h1>` a `<h6>`, são os **títulos do conteúdo**, visíveis na página.

## O title

Fica no `<head>` e não aparece no corpo da página. Escreva algo que faça sentido fora do site, porque ele é lido em uma lista de abas ou de resultados.

> [!nao] Vago
>
> ```html
> <title>Página inicial</title>
> ```

> [!sim] Diz o que é e de quem é
>
> ```html
> <title>Cardápio | Padaria da Ana</title>
> ```

## Os cabeçalhos

```html-vivo
<h1>Título de nível 1</h1>
<h2>Título de nível 2</h2>
<h3>Título de nível 3</h3>
<h4>Título de nível 4</h4>
<h5>Título de nível 5</h5>
<h6>Título de nível 6</h6>
```

Eles funcionam como o **sumário** de um livro. Quem usa leitor de tela salta de título em título para achar o que procura.

```ramos
h1: Padaria da Ana
h2: Cardápio
h2: Como chegar
h2: Encomendas
```

## Como usar bem

- **Um `h1` por página:** com o assunto dela. O padrão permite mais de um, mas um só deixa o sumário claro.
- **Sem pular níveis:** depois de um `h2`, a parte interna é um `h3`, e não um `h4`.
- **Texto que descreve:** “Formas de pagamento” ajuda mais que “Informações”.

> [!nao] Escolher pelo tamanho
>
> Usar `h4` porque a letra ficou bonita quebra o sumário. Escolha o nível pela hierarquia e ajuste o tamanho com CSS.

> [!atencao] h1 e header não são a mesma coisa
>
> “Cabeçalho” também traduz o elemento `<header>`, que é uma **região** da página. Um `<header>` costuma conter o `<h1>`.
