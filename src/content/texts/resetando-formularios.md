## Depende de quem guarda o valor

### Campos controlados

O valor está no estado. Volte o **estado** ao inicial.

### Campos não controlados

O valor está no navegador. Chame o **`reset()`** do formulário.

---

```tsx Controlado
const inicial = { nome: "", email: "" };

function Contato() {
  const [dados, setDados] = useState(inicial);

  async function aoEnviar(evento: SubmitEvent<HTMLFormElement>) {
    evento.preventDefault();
    await enviarContato(dados);
    setDados(inicial); // limpa só depois de dar certo
  }

  return <form onSubmit={aoEnviar}>{/* campos com value */}</form>;
}
```

```tsx Não controlado
function Contato() {
  async function aoEnviar(evento: SubmitEvent<HTMLFormElement>) {
    evento.preventDefault();
    const formulario = evento.currentTarget; // guarde antes do await
    await enviarContato(new FormData(formulario));
    formulario.reset();
  }

  return <form onSubmit={aoEnviar}>{/* campos com defaultValue */}</form>;
}
```

> [!atencao] O currentTarget some depois do await
>
> Quando o evento termina, `evento.currentTarget` vira `null`. Guarde o formulário em uma constante no começo da função. Assim, você também não precisa de uma ref.

> [!nao] reset() em campos controlados
>
> Ele muda o que está no DOM, mas o estado continua com o valor antigo. No próximo envio, o dado velho vai junto.

## Recomeçar tudo com key

Mudar a `key` faz o React jogar fora o componente e criar outro, com o estado inicial. É a melhor saída quando o formulário edita um item, e o item muda:

```tsx
<EditarProduto key={produto.id} produto={produto} />
```

Sem a `key`, trocar de produto deixaria na tela os dados do anterior.

## O botão de limpar

O HTML tem `<button type="reset">`, que limpa os campos não controlados. Pense duas vezes antes de usá-lo: ao lado do “Enviar”, ele apaga por engano tudo que a pessoa escreveu.

> [!sim] No React 19
>
> Com uma função na prop `action`, o formulário limpa sozinho os campos não controlados quando ela termina sem erro. É o assunto do próximo tópico.
