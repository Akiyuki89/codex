> [!definicao]
>
> Com alguns atributos, o próprio navegador **confere os campos** e impede o envio enquanto houver erro.

## Os atributos

- **`required`:** precisa ser preenchido.
- **`type`:** `email` e `url` conferem o formato.
- **`minlength` e `maxlength`:** o tamanho do texto.
- **`min`, `max` e `step`:** o limite de números e datas.
- **`pattern`:** uma expressão regular que o valor **inteiro** precisa atender.

Preencha errado e passe para o próximo campo com Tab:

```html-vivo
<label for="email">E-mail</label>
<input type="email" id="email" name="email" required>
<p class="erro">Digite um e-mail, como ana@exemplo.com.</p>

<label for="cep">CEP</label>
<input id="cep" name="cep" required pattern="\d{5}-?\d{3}"
       title="8 números, como 11010-000">
<p class="erro">São 8 números, como 11010-000.</p>
```

```css-vivo
.erro { visibility: hidden; margin: 4px 0 12px; color: #b3261e; }

input:user-invalid { border-color: #b3261e; }
input:user-invalid + .erro { visibility: visible; }
input:user-valid { border-color: #1f7a4d; }
```

```css-oculto
label { display: block; margin-bottom: 4px; }
input { padding: 8px; border: 2px solid #8a97a6; border-radius: 6px; font: inherit; }
```

> [!sim] user-invalid em vez de invalid
>
> `:invalid` pinta o campo de vermelho **antes** de a pessoa começar. `:user-invalid` espera ela terminar de mexer. Funciona em todos os navegadores desde o fim de 2023.

## pattern

A expressão já vale para o valor todo: não precisa de `^` nem de `$`. O `title` entra na mensagem de erro do navegador, então descreva o formato nele.

> [!nao] pattern para e-mail
>
> `[a-z0-9._%+-]+@…` recusa endereços válidos, como `Ana@Exemplo.com`, por causa das maiúsculas. Use `type="email"` e confirme com uma mensagem.

## O servidor confere de novo — sempre

```animacao
validacao-no-servidor
```

Qualquer pessoa pode remover o `required` nas ferramentas do navegador ou enviar a requisição sem abrir a página.

> [!atencao] Mensagens próprias
>
> O texto do balão vem do navegador, no idioma dele. Para trocar, use `setCustomValidity()` no JavaScript, ou `novalidate` no `<form>` e mostre as suas mensagens.
