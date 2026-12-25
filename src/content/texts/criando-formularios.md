## Um campo com rótulo

```tsx Com htmlFor
<label htmlFor="nome">Nome</label>
<input id="nome" name="nome" />
```

```tsx Label envolvendo o input
<label>
  Nome
  <input name="nome" />
</label>
```

As duas formas ligam o rótulo ao campo: clicar no texto dá foco, e o leitor de tela anuncia o nome. No JSX, o atributo `for` se chama **`htmlFor`**, e o valor dele é o **`id`** do campo, e não o `name`.

Quando a `label` **envolve** o `input`, o `htmlFor` se torna opcional.

> [!nao] Placeholder no lugar do rótulo
>
> O placeholder some quando a pessoa começa a digitar, e ela esquece o que o campo pedia. Use os dois ou só a `label`.

## Lendo o que foi digitado

```tsx Função separada
function Formulario() {
  const [nome, setNome] = useState("");

  function aoMudar(evento: ChangeEvent<HTMLInputElement>) {
    setNome(evento.target.value);
  }

  return <input aria-label="Nome" value={nome} onChange={aoMudar} />;
}
```

```tsx Função inline
<input
  aria-label="Nome"
  value={nome}
  onChange={(evento) => setNome(evento.target.value)}
/>
```

O `onChange` roda a cada tecla. Com vários campos, a forma inline evita escrever uma função para cada um.

## Enviando

```tsx
function Contato() {
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");

  function aoEnviar(evento: SubmitEvent<HTMLFormElement>) {
    evento.preventDefault(); // não recarrega a página
    enviarContato({ nome, email });
  }

  return (
    <form onSubmit={aoEnviar}>
      <label>
        Nome
        <input
          name="nome"
          autoComplete="name"
          required
          value={nome}
          onChange={(evento) => setNome(evento.target.value)}
        />
      </label>

      <label>
        E-mail
        <input
          name="email"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(evento) => setEmail(evento.target.value)}
        />
      </label>

      <button type="submit">Enviar</button>
    </form>
  );
}
```

Os tipos `ChangeEvent` e `SubmitEvent` vêm do pacote `react`.

## Boas práticas

- **Envio:** use `onSubmit` no formulário, e não `onClick` no botão. Assim, a tecla Enter também envia.
- **Outros botões:** use `type="button"` nos que não enviam. O padrão dentro de um formulário é `submit`.
- **Nome:** ponha `name` em todos os campos. O navegador o usa para preencher sozinho, e o `FormData` para ler.
- **Tipo:** escolha o certo, como `email`, `tel` ou `number`. O celular mostra o teclado adequado.
