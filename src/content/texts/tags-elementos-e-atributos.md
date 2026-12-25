> [!definicao]
>
> **Tag** é a marca. **Elemento** é o conjunto: tag de abertura, conteúdo e tag de fechamento. **Atributo** é uma configuração do elemento.

```html-vivo
<a href="https://www.exemplo.com" class="link-externo">Isto é um link externo</a>
```

Nesse exemplo:

- **`<a>`:** é a tag de abertura.
- **`href`:** é um atributo. Diz para onde o link vai.
- **`class`:** é outro atributo. Dá um nome para o CSS usar.
- **O texto:** é o conteúdo.
- **`</a>`:** é a tag de fechamento, com a barra.

Do primeiro `<` até o último `>`, tudo junto é o **elemento**.

## Tag ou elemento?

### Tag

Só o que está entre `<` e `>`. Um parágrafo tem **duas tags**: `<p>` e `</p>`.

### Elemento

A tag de abertura, o que está dentro e a tag de fechamento. É **uma unidade** de conteúdo.

---

No dia a dia, muita gente chama tudo de “tag”, e todo mundo se entende. A diferença importa quando você lê uma documentação ou escreve CSS: o que se estiliza é o elemento.

## Elementos vazios

Alguns elementos não têm conteúdo. Por isso, **não têm tag de fechamento**.

```html
<img src="gato.jpg" alt="Gato dormindo">
<br>
<input type="text" name="nome">
```

Você vai encontrar também `<br />`, com a barra no fim. Em HTML ela é ignorada: os dois jeitos funcionam.

## Elementos dentro de elementos

Um elemento pode conter outros. Feche-os **na ordem inversa** em que abriu.

> [!sim] Bem aninhado
>
> ```html
> <p>Texto <strong>importante</strong></p>
> ```

> [!nao] Tags cruzadas
>
> ```html
> <p>Texto <strong>importante</p></strong>
> ```

## Atributos

Ficam na tag de abertura, no formato `nome="valor"`. Alguns servem para qualquer elemento:

- **`id`:** um identificador **único** na página.
- **`class`:** um ou mais nomes, separados por espaço. Podem se repetir em vários elementos.
- **`lang`:** o idioma do conteúdo.
- **`hidden`:** esconde o elemento.

Outros só fazem sentido em certos elementos, como `src` em uma imagem.

### Atributos booleanos

São ligados só por estarem ali, sem valor. Para desligar, **remova** o atributo.

```html
<input type="text" disabled>
<input type="text" disabled="false">  <!-- continua desativado! -->
```
