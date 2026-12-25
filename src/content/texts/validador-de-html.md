> [!definicao]
>
> O **validador** lê o seu HTML e aponta o que foge do padrão: tags sem fechar, `id` repetido, elementos onde não poderiam estar.

O navegador não reclama de nada, e é por isso que ele não serve de prova. A página pode parecer certa e estar quebrada para outra pessoa.

## Como validar

- **No site:** `validator.w3.org/nu`. Cole o código ou informe o endereço.
- **No editor:** há extensões para o VS Code que marcam o erro enquanto você digita.
- **No projeto:** pacotes como o `html-validate` rodam junto com os testes.

## Ache os erros

```html
<div id="menu">
  <a href="/"><button>Início</button></a>
  <img src="logo.png">
</div>
<p id="menu">Texto com uma <div>caixa</div></p>
```

- **Botão dentro de link:** um elemento interativo não pode conter outro.
- **Imagem sem `alt`:** quem usa leitor de tela não sabe o que é.
- **`id` repetido:** `menu` aparece duas vezes, e o link `#menu` só acha o primeiro.
- **`div` dentro de `p`:** o parágrafo se fecha antes dela, e sobra um `</p>` perdido.

## Hábitos que evitam problemas

> [!sim] Faça
>
> - Tags e atributos em minúsculas
> - Valores entre aspas duplas
> - Código indentado pelo editor
> - O elemento com o significado certo

> [!nao] Evite
>
> - `<div>` para tudo
> - Estilo em atributos `style`
> - `onclick` no meio do HTML
> - Copiar código sem entender

## Antes de publicar

- [ ] O arquivo começa com `<!DOCTYPE html>`.
- [ ] O `<html>` tem `lang`.
- [ ] Há `charset`, `viewport` e um `<title>` próprio.
- [ ] Existe um `<h1>`, e os níveis não pulam.
- [ ] Toda imagem tem `alt`, `width` e `height`.
- [ ] Todo campo tem um `<label>`.
- [ ] Dá para usar tudo só com o teclado.
- [ ] Funciona no celular e com zoom de 200%.
- [ ] Nenhum link está quebrado.
- [ ] O validador não mostra erros.

> [!atencao] Válido não quer dizer bom
>
> Uma página feita só de `<div>` passa no validador. Ele confere as regras, e não se você escolheu o elemento certo.
