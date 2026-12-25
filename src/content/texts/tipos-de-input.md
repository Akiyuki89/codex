> [!definicao]
>
> O atributo `type` do `<input>` diz **que tipo de dado** o campo recebe. Com isso, o navegador escolhe o teclado, a validação e o visual.

```html-vivo
<label>E-mail <input type="email" name="email"></label>
<label>Telefone <input type="tel" name="telefone"></label>
<label>Quantidade <input type="number" name="quantidade" min="1" max="20"></label>
<label>Site <input type="url" name="site"></label>
<label>Busca <input type="search" name="q"></label>
<label>Cor <input type="color" name="cor" value="#1f9d7f"></label>
```

```css-oculto
label { display: grid; grid-template-columns: 100px minmax(0, 220px); align-items: center; margin-bottom: 10px; }
input { box-sizing: border-box; width: 100%; padding: 6px; font: inherit; }
input[type="color"] { width: 60px; height: 36px; padding: 2px; }
```

## O que cada tipo oferece

| Tipo | No celular | Validação automática |
| --- | --- | --- |
| `text` | Teclado comum | Nenhuma |
| `email` | Teclado com @ | Formato de e-mail |
| `url` | Teclado com / | Endereço completo, com `https://` |
| `tel` | Teclado de telefone | Nenhuma |
| `number` | Teclado de números | Número, mínimo e máximo |
| `search` | Botão de busca | Nenhuma |
| `file` | Câmera e galeria | Nenhuma |

Há também `date`, `time` e `range`, que estão em [Datalist, range e data](/conceitos/formularios-avancados), e `password`, em [Campos de senha](/conceitos/campos-de-senha).

## Número ou texto?

> [!nao] CPF em type="number"
>
> O campo pode perder o zero da esquerda, mostra setinhas de somar e muda o valor com a roda do mouse.

> [!sim] CPF como texto
>
> ```html
> <input type="text" name="cpf"
>        inputmode="numeric">
> ```

A pergunta é simples: **faz sentido somar 1?** Quantidade, sim. CPF, CEP, cartão e telefone, não.

O `inputmode` só troca o **teclado do celular**. Os valores mais úteis são `numeric`, para algarismos, e `decimal`, que inclui a vírgula ou o ponto.

> [!atencao] Validar não é formatar
>
> `type="email"` confere só o formato. Para saber se o endereço existe, envie uma mensagem de confirmação.
