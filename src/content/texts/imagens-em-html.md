> [!definicao]
>
> `<img>` mostra uma imagem. O atributo `src` diz **onde está o arquivo**, e o `alt` traz um **texto que a substitui**.

```html-vivo
<img src="/exemplos/paisagem.svg" alt="Montanhas verdes à beira de um lago"
     width="300" height="200">
```

É um elemento vazio: não tem tag de fechamento.

- **`src`:** o caminho do arquivo. Segue as mesmas [regras dos links](/conceitos/links-internos-e-externos).
- **`alt`:** o texto para quem não vê a imagem. Tem um [artigo só dele](/conceitos/texto-alternativo).
- **`width` e `height`:** a largura e a altura, em pixels e sem a unidade. Reservam o espaço antes de a imagem chegar.

## Com legenda

`<figure>` junta a imagem e a legenda em um conjunto só.

```html-vivo
<figure>
  <img src="/exemplos/paisagem.svg" alt="Montanhas verdes à beira de um lago"
       width="300" height="200">
  <figcaption>Foto 1. Vista do mirante, no verão.</figcaption>
</figure>
```

```css-oculto
figure { margin: 0; }
img { max-width: 100%; height: auto; }
```

O `alt` **descreve** a imagem. A legenda **acrescenta** informação. Não repita o mesmo texto nos dois.

`<figure>` também serve para um gráfico, uma tabela ou um trecho de código com legenda.

> [!nao] Usar a imagem do site dos outros
>
> Colocar no `src` o endereço de um arquivo alheio gasta a banda do dono, e a foto pode mudar ou sumir a qualquer momento. Salve uma cópia no seu servidor, **se a licença permitir**.

> [!atencao] title não é legenda
>
> O texto do `title` só aparece ao parar o mouse em cima. No celular, ninguém vê.

## Imagem de conteúdo ou de decoração?

Se a página perde informação sem a imagem, ela é conteúdo e vai no HTML. Se é só fundo ou enfeite, prefira o CSS, com `background-image`.
