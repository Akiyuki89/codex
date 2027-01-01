> [!definicao]
>
> O navegador já sabe recusar campo vazio, e-mail sem arroba e número fora da faixa. Você escreve as regras no **HTML** e usa o JavaScript para o que é **só seu**, como "a hora precisa ser de quando a loja está aberta".

> [!analogia] O porteiro e o caixa
>
> O porteiro na entrada avisa com gentileza: "falta a data". Isso poupa a viagem até o balcão. Mas quem quiser pode **entrar pela janela**. Por isso o caixa, lá dentro, confere **tudo de novo**. O porteiro é o navegador; o caixa é o servidor.

```animacao
porteiro-e-caixa-js
```

## O que o HTML já faz

```html regras.html
<form>
  <input name="email" type="email" required value="leo.com">
  <input name="bolas" type="number" min="1" max="5" value="9">
  <input name="cep" pattern="[0-9]{5}-[0-9]{3}" value="01310-100">
</form>
<script>
  for (const campo of document.forms[0].elements) {
    const v = campo.validity
    const motivo = ['valueMissing', 'typeMismatch', 'rangeOverflow', 'patternMismatch'].find((k) => v[k])
    console.log(campo.name, v.valid ? 'ok' : motivo)
  }
  console.log('formulário:', document.forms[0].checkValidity())
</script>
```

O resultado:

```text saída
email typeMismatch
bolas rangeOverflow
cep ok
formulário: false
```

Com um formulário inválido, o evento `submit` **nem acontece**: o navegador mostra o aviso no primeiro campo errado.

## A sua regra

```html minha.html
<form id="f">
  <input id="hora" type="time" required value="09:00">
  <button>Agendar</button>
</form>
<script>
  function conferir() {
    const aberta = hora.value >= '10:00' && hora.value <= '22:00'
    hora.setCustomValidity(aberta ? '' : 'A loja abre das 10h às 22h')
  }
  hora.addEventListener('input', conferir)
  conferir()
  console.log(f.checkValidity(), hora.validationMessage)

  hora.value = '15:00'
  hora.dispatchEvent(new Event('input'))
  console.log(f.checkValidity(), JSON.stringify(hora.validationMessage))
</script>
```

O resultado:

```text saída
false A loja abre das 10h às 22h
true ""
```

O texto **vazio** é o sinal de "está certo". Esquecer de limpar deixa o campo errado para sempre.

## Mostrar o erro na hora certa

```css
input:user-invalid { border-color: crimson; }
```

`:invalid` pinta de vermelho um formulário que a pessoa **acabou de abrir**. `:user-invalid` espera ela mexer e sair do campo.

Para mensagens com o seu visual, escreva em um elemento ligado ao campo:

```html
<input id="email" type="email" aria-describedby="erro-email">
<p id="erro-email"></p>
```

| Método | Faz |
| --- | --- |
| `checkValidity()` | Responde sim ou não, em silêncio |
| `reportValidity()` | Responde e mostra o aviso |
| `setCustomValidity(texto)` | Liga ou desliga o seu erro |
| `novalidate` no `<form>` | Desliga os avisos do navegador, para usar os seus |

> [!atencao] Nunca confie só nisso
>
> Qualquer pessoa apaga o `required` nas ferramentas do navegador, ou manda o pedido direto ao servidor. A conferência da página é **conforto**. A do servidor é **segurança**.
