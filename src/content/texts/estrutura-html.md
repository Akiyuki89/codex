> [!definicao]
>
> Todo documento HTML tem o mesmo esqueleto: a declaração `<!DOCTYPE html>`, o elemento `<html>`, o `<head>`, com **informações sobre a página**, e o `<body>`, com o **conteúdo visível**.

```html
<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Título da página</title>
</head>
<body>
  <h1>Este é um título de primeiro nível</h1>
  <p>Este é um parágrafo de texto.</p>
  <a href="https://www.exemplo.com">Este é um link para outro site.</a>
</body>
</html>
```

## O que cada parte faz

- **`<!DOCTYPE html>`:** avisa que o documento segue o padrão atual. Vem sempre na primeira linha.
- **`<html>`:** envolve a página inteira. O `lang` informa o idioma.
- **`<head>`:** guarda os metadados. Nada aqui aparece no corpo da página.
- **`<title>`:** o texto da aba do navegador e do resultado de busca.
- **`<body>`:** tudo o que a pessoa vê: textos, links, imagens.

```ramos
html
head: informações para o navegador e os buscadores
body: conteúdo que a pessoa vê
```

## Três linhas que muita gente esquece

### lang

Com `lang="pt-BR"`, o leitor de tela pronuncia em português, e o navegador não oferece tradução à toa.

### charset

Diz que o arquivo está em **UTF-8**. Sem ele, os acentos podem virar símbolos estranhos.

### viewport

Faz a página usar a largura real do celular. Sem ela, o celular mostra uma versão encolhida do site de computador.

### title

É o nome da página na aba, nos favoritos e na busca. Cada página merece um título próprio.

---

> [!nao] Página sem DOCTYPE
>
> O navegador entra no **quirks mode**, que imita erros de navegadores dos anos 1990. As medidas das caixas mudam, e o CSS se comporta de um jeito imprevisível.

> [!sim] “HTML5” hoje é só HTML
>
> A linguagem não tem mais versões numeradas. O padrão, mantido pelo WHATWG, é atualizado continuamente, e o `<!DOCTYPE html>` vale para sempre.
