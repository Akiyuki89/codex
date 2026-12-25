> [!definicao]
>
> `<input>` recebe **uma linha** de texto ou outro valor curto. `<textarea>` recebe **várias linhas**. `<select>` oferece **opções prontas**.

```html-vivo
<label for="nome">Nome</label>
<input type="text" id="nome" name="nome">

<label for="recado">Recado</label>
<textarea id="recado" name="recado" rows="3"></textarea>

<label for="cor">Cor da cobertura</label>
<select id="cor" name="cor">
  <option value="">Escolha uma cor</option>
  <option value="branco">Branco</option>
  <option value="chocolate">Chocolate</option>
</select>
```

```css-oculto
label { display: block; margin: 12px 0 4px; font-weight: 600; }
label:first-child { margin-top: 0; }
input, textarea, select { box-sizing: border-box; width: 100%; max-width: 340px; padding: 8px; font: inherit; }
```

## Detalhes de cada um

### input

É vazio: não tem fechamento. O `type` muda o comportamento, como você vê em [Tipos de input](/conceitos/tipos-de-input). O valor inicial vai em `value`.

### textarea

Tem fechamento, e o valor inicial fica **entre as tags**. Até um espaço ali dentro conta como texto.

### select

O `value` do `<option>` é o que o servidor recebe. Use `selected` para marcar uma opção e `<optgroup>` para agrupar.

---

> [!sim] Poucas opções? Mostre todas
>
> Com até cinco, botões de rádio são mais rápidos que um menu: a pessoa vê tudo sem abrir nada.

## Atributos que servem para quase todos

- **`required`:** o preenchimento é obrigatório.
- **`placeholder`:** um **exemplo** que some ao digitar.
- **`maxlength`:** o limite de caracteres.
- **`readonly`:** não dá para editar, mas o valor **é enviado**.
- **`disabled`:** desativado. O valor **não é enviado**.
- **`autofocus`:** recebe o foco ao abrir a página. Use em um campo só.

> [!nao] placeholder no lugar do rótulo
>
> Ele some na primeira letra, e a pessoa esquece o que era para escrever. O contraste também costuma ser baixo. Use sempre um [rótulo](/conceitos/rotulos-e-grupos).

> [!atencao] type="radio" não é uma tag
>
> Rádio, caixa de seleção, arquivo e envio são **tipos de `<input>`**. Não existem os elementos `<radio>` nem `<checkbox>`.
