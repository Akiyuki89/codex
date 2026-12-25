## Os quatro mais usados

> [!definicao]
>
> São os eventos ligados aos campos e ao envio de um formulário. Com eles, você lê o que foi digitado, valida e envia.

### onSubmit — o envio

Fica no `<form>`, e não no botão. Assim, também funciona quando a pessoa aperta **Enter** em um campo.

```tsx
import type { SubmitEvent } from "react";

export function Contato() {
  function aoEnviar(evento: SubmitEvent<HTMLFormElement>) {
    evento.preventDefault(); // não recarrega a página

    const dados = new FormData(evento.currentTarget);
    console.log(dados.get("email"));
  }

  return (
    <form onSubmit={aoEnviar}>
      <label htmlFor="email">E-mail</label>
      <input id="email" name="email" type="email" required />
      <button type="submit">Enviar</button>
    </form>
  );
}
```

### onChange — cada alteração

Dispara a cada tecla. Junto com o estado, mantém o campo sob controle do React.

```tsx
const [nome, setNome] = useState("");

<input value={nome} onChange={(evento) => setNome(evento.target.value)} />;
```

Em uma caixa de seleção, leia `evento.target.checked`, e não `value`.

### onBlur — saiu do campo

Bom momento para validar. Mostrar o erro enquanto a pessoa ainda digita incomoda.

```tsx
<input
  name="cep"
  onBlur={(evento) => setErro(validarCep(evento.target.value))}
/>
```

### onFocus — entrou no campo

Serve para mostrar uma dica ou abrir sugestões.

```tsx
<input name="senha" type="password" onFocus={() => setMostrarDica(true)} />
```

---

Repare que o `onSubmit` só dispara se os campos passarem na validação do HTML, como o `required` e o `type="email"`.

> [!atencao] Todo botão envia
>
> Dentro de um `<form>`, um `<button>` sem `type` age como `submit`. Em botões de cancelar ou de mostrar a senha, escreva `type="button"`.

> [!nao] value sem onChange
>
> O campo fica travado, e o React avisa no console. Para só definir o valor inicial, use `defaultValue`.
