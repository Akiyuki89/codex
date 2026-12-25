## O que é?

> [!definicao]
>
> O **`<ViewTransition>`** anima a passagem de uma tela para outra usando o recurso do próprio navegador. O React tira uma “foto” do antes e do depois, e o navegador faz a ligação.

Ficou estável no **React 19.3**.

## Exemplo

```tsx
import { startTransition, useState, ViewTransition } from "react";

export function Detalhes() {
  const [aberto, setAberto] = useState(false);

  return (
    <>
      <button onClick={() => startTransition(() => setAberto(!aberto))}>
        Detalhes
      </button>

      {aberto && (
        <ViewTransition>
          <p>Feito à mão, com papel reciclado.</p>
        </ViewTransition>
      )}
    </>
  );
}
```

O texto surge e some com um esmaecer suave, sem nenhum CSS. Até a **saída** é animada.

> [!atencao] Só anima dentro de uma transição
>
> Um `setState` comum muda a tela na hora, sem animação. Quem ativa é o `startTransition`, o `useDeferredValue` ou um `<Suspense>` que termina de carregar.

## Os quatro momentos

- **`enter`:** o componente entrou na tela.
- **`exit`:** o componente saiu.
- **`update`:** algo mudou dentro dele, ou ele mudou de lugar.
- **`share`:** um elemento sumiu, e outro com o mesmo nome apareceu.

## Escolher a animação

Cada momento aceita o nome de uma classe:

```tsx
<ViewTransition enter="subir" exit="descer">
  <Aviso />
</ViewTransition>
```

```css
::view-transition-new(.subir) {
  animation: subir 200ms ease-out;
}

@keyframes subir {
  from { opacity: 0; transform: translateY(12px); }
}

@media (prefers-reduced-motion: reduce) {
  ::view-transition-group(*),
  ::view-transition-old(*),
  ::view-transition-new(*) {
    animation: none !important;
  }
}
```

O React **não** desliga as animações para quem prefere menos movimento. Essa parte é sua.

## Elemento compartilhado

A foto da lista “voa” até a página do produto quando as duas têm o mesmo `name`:

```tsx Na lista
<ViewTransition name={`foto-${produto.id}`}>
  <img src={produto.foto} alt={produto.nome} />
</ViewTransition>
```

```tsx No detalhe
<ViewTransition name={`foto-${produto.id}`}>
  <img src={produto.foto} alt={produto.nome} className="grande" />
</ViewTransition>
```

> [!nao] Nome repetido
>
> Dois elementos na tela com o mesmo `name` ao mesmo tempo dão erro. Use o `id` no nome. E só dê nome quando for compartilhar: nos outros casos, o React cuida disso.

> [!sim] Navegador sem suporte?
>
> A tela muda normalmente, só que sem animação. Nada quebra.
