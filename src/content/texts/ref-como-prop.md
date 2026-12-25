## O problema

Uma ref funciona direto em uma tag como `<input>`. Mas e se o campo estiver dentro de um componente seu? O componente precisa **repassar** a ref.

> [!definicao]
>
> No **React 19**, a `ref` virou uma **prop comum** nos componentes de função. Basta recebê-la e repassá-la.

```tsx Agora
import type { Ref } from "react";

interface CampoProps {
  rotulo: string;
  ref?: Ref<HTMLInputElement>;
}

export function Campo({ rotulo, ref }: CampoProps) {
  return (
    <label>
      {rotulo}
      <input ref={ref} />
    </label>
  );
}
```

```tsx Antes, com forwardRef
import { forwardRef } from "react";

export const Campo = forwardRef<HTMLInputElement, { rotulo: string }>(
  function Campo({ rotulo }, ref) {
    return (
      <label>
        {rotulo}
        <input ref={ref} />
      </label>
    );
  },
);
```

Quem usa não percebe a diferença:

```tsx
import { useRef } from "react";

export function Cadastro() {
  const nome = useRef<HTMLInputElement>(null);

  return (
    <>
      <Campo rotulo="Nome" ref={nome} />
      <button onClick={() => nome.current?.focus()}>Ir para o nome</button>
    </>
  );
}
```

## Preciso migrar?

O `forwardRef` **continua funcionando**. A equipe do React avisou que ele será descontinuado em uma versão futura, então código novo já deve usar a prop.

> [!atencao] Sua biblioteca ainda aceita o React 18?
>
> No React 18, a `ref` não chega nas props. Uma biblioteca que atende às duas versões ainda precisa do `forwardRef`.

## Exponha só o necessário

Repassar a ref dá acesso ao elemento inteiro. Para liberar apenas algumas ações, use o `useImperativeHandle`:

```tsx
import { useImperativeHandle, useRef, type Ref } from "react";

export interface ControleDoVideo {
  tocar: () => void;
}

export function Video({ src, ref }: { src: string; ref?: Ref<ControleDoVideo> }) {
  const video = useRef<HTMLVideoElement>(null);

  useImperativeHandle(ref, () => ({
    tocar: () => void video.current?.play(),
  }), []);

  return <video ref={video} src={src} />;
}
```

Quem usa pode chamar `controle.current?.tocar()`, e nada mais. Prefira props sempre que der: `<Modal aberto={aberto} />` é melhor que `modal.current.abrir()`.
