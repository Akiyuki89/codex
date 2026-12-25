## O que são eventos?

> [!definicao]
>
> **Eventos** são avisos de que algo aconteceu na tela: um clique, uma tecla, o envio de um formulário. A função que responde a eles se chama **manipulador de evento**.

```tsx
export function Saudacao() {
  function aoClicar() {
    console.log("Botão clicado!");
  }

  return <button onClick={aoClicar}>Clique em mim</button>;
}
```

No React, você **declara** no JSX o que cada elemento faz. Não é preciso procurar o elemento e chamar `addEventListener`.

## Diferenças em relação ao HTML

| | HTML | React |
| --- | --- | --- |
| Nome | `onclick` | `onClick` |
| Valor | Um texto com código | Uma função |
| Cancelar o padrão | `return false` | `evento.preventDefault()` |

## Passe a função, não a chamada

> [!nao] Chama na hora de renderizar
>
> `<button onClick={aoClicar()}>`

> [!sim] Entrega a função para depois
>
> `<button onClick={aoClicar}>`

Com os parênteses, a função roda durante a renderização, sem ninguém clicar. Se ela mudar o estado, o componente entra em um ciclo sem fim, e o React interrompe com o erro **Too many re-renders**.

## Os eventos mais usados

| Evento | Quando acontece |
| --- | --- |
| `onClick` | Clique, toque ou Enter em um botão com foco |
| `onChange` | O valor de um campo mudou |
| `onSubmit` | O formulário foi enviado |
| `onKeyDown` | Uma tecla foi pressionada |
| `onFocus` e `onBlur` | O elemento ganhou ou perdeu o foco |
| `onPointerEnter` | O ponteiro entrou no elemento |

## O que pode ir dentro de um evento

Eventos são **o lugar certo para efeitos colaterais**: mudar estado, enviar dados, navegar, gravar no `localStorage`. Diferente da renderização, eles não precisam ser puros, porque só rodam quando algo acontece.

> [!atencao] Use o elemento certo
>
> Uma `div` com `onClick` não recebe foco e ignora o teclado. Para uma ação, use `<button>`. Para ir a outra página, use `<a>`.
