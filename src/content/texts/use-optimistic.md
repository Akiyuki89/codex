## O que é?

> [!definicao]
>
> O **`useOptimistic`** mostra na hora o resultado que você **espera**, enquanto o servidor ainda responde. Se der errado, a tela volta sozinha.

É o coração que fica vermelho no instante do toque, antes de a rede confirmar.

```animacao
otimista-mostra-antes
```

## Exemplo — curtir

```tsx
import { startTransition, useOptimistic, useState } from "react";

export function Curtir({ inicial }: { inicial: boolean }) {
  const [curtido, setCurtido] = useState(inicial);
  const [exibido, setExibido] = useOptimistic(curtido);

  function alternar() {
    startTransition(async () => {
      const proximo = !exibido;
      setExibido(proximo);                     // aparece já

      const salvo = await salvarCurtida(proximo); // o servidor confirma
      startTransition(() => setCurtido(salvo));   // vira verdade
    });
  }

  return (
    <button aria-pressed={exibido} onClick={alternar}>
      {exibido ? "Curtido" : "Curtir"}
    </button>
  );
}
```

- **`curtido`** é a verdade confirmada.
- **`exibido`** é o que a pessoa vê.

Quando a Action termina, o valor otimista é descartado, e volta a valer `curtido`. Se o servidor confirmou, os dois são iguais, e nada pisca.

## Outro exemplo — item novo em uma lista

O segundo argumento diz como juntar o item provisório aos confirmados:

```tsx
const [exibidas, adicionarProvisoria] = useOptimistic(
  mensagens,
  (atuais, texto: string) => [
    ...atuais,
    { id: "provisoria", texto, enviando: true },
  ],
);
```

O campo `enviando` permite mostrar a mensagem mais clara até a confirmação.

## E quando falha?

Se a Action lança um erro, a tela volta ao valor confirmado, e o erro sobe para o error boundary. Para manter a tela e avisar, capture você mesmo:

```tsx
startTransition(async () => {
  setExibido(true);
  try {
    await salvarCurtida(true);
    startTransition(() => setCurtido(true));
  } catch {
    startTransition(() => setErro("Não foi possível curtir."));
  }
});
```

> [!atencao] Só dentro de uma Action
>
> Fora de um `startTransition` ou da `action` de um formulário, o valor otimista aparece e some em seguida, e o console avisa.

> [!nao] Onde não usar
>
> Pagamento, exclusão definitiva, reserva de vaga. Se errar for grave ou comum, mostre “Processando…” e espere a resposta.
