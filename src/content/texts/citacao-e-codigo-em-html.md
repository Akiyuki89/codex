> [!definicao]
>
> `<blockquote>` e `<q>` marcam a **fala de outra pessoa ou obra**. `<code>` e `<pre>` marcam **código** e texto em que os espaços importam.

## Citações

### Longa

`<blockquote>` cria um bloco separado, com recuo dos dois lados.

### Curta

`<q>` fica no meio da frase. O navegador coloca as aspas, no estilo do idioma da página.

---

```html-vivo
<blockquote cite="https://www.exemplo.com/entrevista">
  <p>Programas devem ser escritos para as pessoas lerem.</p>
</blockquote>
<p>— Prefácio de <cite>Structure and Interpretation of Computer Programs</cite></p>

<p>Shakespeare escreveu que <q>o mundo inteiro é um palco</q>.</p>
```

- **O atributo `cite`:** guarda o endereço da fonte, mas **não aparece** na página. Se a pessoa precisa ver a fonte, crie um link.
- **O elemento `<cite>`:** marca o **título de uma obra**, não o nome do autor.

## Código

```html-vivo
<p>Use o comando <code>ls -l</code> para listar os arquivos.</p>
<pre><code>if (x === 0) {
    console.log("É zero");
}</code></pre>
```

Sozinho, `<code>` só troca a fonte. É o `<pre>` que **preserva** espaços e quebras de linha. Para um bloco de código, use os dois juntos.

> [!atencao] O pre não protege as tags
>
> Para mostrar HTML dentro de `<pre>`, troque `<` por `&lt;`. Sem isso, o navegador cria os elementos em vez de exibi-los.

## Teclas e saída do programa

```html-vivo
<p>Aperte <kbd>Ctrl</kbd> + <kbd>S</kbd> para salvar.</p>
<p>O programa respondeu <samp>Arquivo não encontrado</samp>.</p>
```

```css-vivo
kbd {
  padding: 2px 8px;
  border: 1px solid #999;
  border-bottom-width: 3px;
  border-radius: 6px;
}
```
