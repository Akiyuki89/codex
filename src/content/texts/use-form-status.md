## O que é?

> [!definicao]
>
> O **`useFormStatus`** conta a um componente se o `<form>` em volta dele está sendo enviado.

```tsx BotaoEnviar.tsx
import { useFormStatus } from "react-dom";

export function BotaoEnviar({ children }: { children: React.ReactNode }) {
  const { pending } = useFormStatus();

  return (
    <button disabled={pending}>{pending ? "Enviando…" : children}</button>
  );
}
```

```tsx Uso
<form action={salvar}>
  <input name="titulo" aria-label="Título" />
  <BotaoEnviar>Salvar</BotaoEnviar>
</form>
```

O botão serve para qualquer formulário, sem receber nada por prop. Repare que ele vem de **`react-dom`**, e não de `react`.

## Precisa ser um filho

O hook olha para **cima**, procurando o formulário em volta. No mesmo componente que desenha o `<form>`, ele nunca acha nada:

```tsx Não funciona
function Pagina() {
  const { pending } = useFormStatus(); // sempre false
  return <form action={salvar}>{/* … */}</form>;
}
```

Por isso, o botão é um componente separado, usado **dentro** do formulário.

## O que mais ele devolve

- **`data`:** o `FormData` que está sendo enviado, ou `null`.
- **`method`:** `get` ou `post`.
- **`action`:** a função que está rodando.

Com o `data`, dá para mostrar o que está a caminho: “Enviando *Relatório de maio*…”.

## Qual dos três usar?

| Preciso de… | Use |
| --- | --- |
| Só saber se está enviando, em um botão reutilizável | `useFormStatus` |
| O resultado da ação e o estado de envio | `useActionState` |
| Mostrar o resultado antes da resposta | `useOptimistic` |

> [!atencao] Botão desativado não é proteção
>
> Ele evita o clique duplo na tela, mas não um pedido repetido pela rede. Se duplicar for grave, como em um pagamento, o servidor também precisa reconhecer a repetição.
