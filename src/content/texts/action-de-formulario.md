## O que é?

> [!definicao]
>
> No React 19, a prop **`action`** do `<form>` aceita uma função. O React a chama no envio e entrega os campos prontos, em um `FormData`.

```tsx Antes
<form
  onSubmit={async (evento) => {
    evento.preventDefault();
    const dados = new FormData(evento.currentTarget);
    await inscrever(String(dados.get("email")));
  }}
>
```

```tsx Com action
async function aoInscrever(dados: FormData) {
  await inscrever(String(dados.get("email")));
}

<form action={aoInscrever}>
  <label>
    E-mail
    <input name="email" type="email" required />
  </label>
  <button>Inscrever</button>
</form>
```

## O que você ganha

- **Sem `preventDefault`:** a página não recarrega.
- **Sem estado por campo:** os valores vêm pelo `name`.
- **Estado de envio pronto:** o React acompanha a função até o fim.
- **Limpeza automática:** os campos não controlados voltam ao início quando dá certo.

> [!atencao] A limpeza também acontece com erro devolvido
>
> Para o React, “dar certo” é a função terminar sem lançar erro. Se ela devolve `{ erro: "E-mail inválido" }`, os campos são limpos do mesmo jeito. O `useActionState`, no próximo tópico, mostra como manter o que foi digitado.

## Dois botões, duas ações

```tsx
<form action={publicar}>
  <textarea name="texto" aria-label="Texto" />
  <button>Publicar</button>
  <button formAction={salvarRascunho}>Salvar rascunho</button>
</form>
```

O `formAction` do botão vale no lugar do `action`.

## E se a função falhar?

Um erro lançado vai para o **error boundary** mais próximo, e a tela do formulário some. Reserve isso para o inesperado. O que você já espera, como um campo inválido, devolva como resultado.

## Action ou onSubmit?

> [!sim] Use action
>
> Quando o envio é assíncrono e você só precisa dos valores no final. Com Server Functions, como no Next.js, é o caminho natural.

> [!sim] Continue com onSubmit
>
> Quando precisa do evento ou quando uma biblioteca como o React Hook Form controla o envio.
