## O que é?

> [!definicao]
>
> Alguns eventos já fazem algo sozinhos: o link navega, o formulário recarrega a página. O **`preventDefault()`** cancela essa ação para você assumir o controle.

| Ação | Comportamento padrão |
| --- | --- |
| Enviar um `<form>` | Envia os dados e carrega outra página |
| Clicar em um `<a href>` | Navega para o endereço |
| Clicar com o botão direito | Abre o menu do navegador |
| Arrastar um arquivo até a página | O navegador abre o arquivo |

## Exemplo — formulário

```tsx
import type { SubmitEvent } from "react";

export function Busca({ aoBuscar }: { aoBuscar: (termo: string) => void }) {
  function aoEnviar(evento: SubmitEvent<HTMLFormElement>) {
    evento.preventDefault();

    const termo = new FormData(evento.currentTarget).get("termo");
    aoBuscar(String(termo).trim());
  }

  return (
    <form onSubmit={aoEnviar}>
      <input name="termo" aria-label="Buscar" />
      <button>Buscar</button>
    </form>
  );
}
```

Chame o `preventDefault()` **na primeira linha**. Se um erro acontecer antes dele, a página recarrega e a mensagem some junto.

## Um botão comum recarrega a página?

Não. Fora de um formulário, o `<button>` não tem ação padrão, e o `preventDefault()` não muda nada. Dentro de um `<form>`, o que recarrega é o **envio** que ele provoca. Use `type="button"` quando a intenção não for enviar.

## Três confusões comuns

- **Propagação:** ele não a impede. O evento continua subindo para os elementos de fora. Para isso existe o `stopPropagation()`.
- **`return false`:** não funciona no React, ao contrário do `onclick` do HTML.
- **`passive`:** o React registra `onTouchMove`, `onTouchStart` e `onWheel` de um modo em que o `preventDefault()` é ignorado. Para bloquear a rolagem, registre o evento nativo com `{ passive: false }`.

> [!nao] Não tire do usuário o que ele espera
>
> Bloquear o colar em um campo de senha, o menu de contexto ou atalhos do navegador atrapalha pessoas de verdade e não impede ninguém mal-intencionado.

No React 19, a prop `action` do formulário já cuida disso: a função recebe os dados, e a página não recarrega.
