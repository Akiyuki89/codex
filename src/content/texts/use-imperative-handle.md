> [!definicao]
>
> O **`useImperativeHandle`** define **o que o pai recebe** quando coloca uma `ref` no seu componente. No lugar do elemento, vai um objeto com **os métodos que você escolher**.

> [!analogia] A campainha
>
> A visita não precisa da chave da sua casa. Você deixa do lado de fora **uma campainha**: um botão, uma função. Ela chama, e você decide o que acontece lá dentro. Se trocar os móveis de lugar, a campainha continua igual.

```animacao
campainha-react
```

## O problema de entregar a chave

Com a [ref como prop](/conceitos/ref-como-prop), o pai recebe o `<input>` inteiro. Pode dar foco, e também apagar o texto, mudar o estilo ou removê-lo. No dia em que você trocar o `<input>` por outra coisa, tudo o que os outros fizeram com ele quebra.

## A campainha

```tsx CampoDeBusca.tsx
import { useImperativeHandle, useRef, type Ref } from "react";

export type CampoDeBuscaRef = {
  focar: () => void;
  limpar: () => void;
};

export function CampoDeBusca({ ref }: { ref?: Ref<CampoDeBuscaRef> }) {
  const campo = useRef<HTMLInputElement>(null); // a chave fica aqui dentro

  useImperativeHandle(ref, () => ({
    focar() {
      campo.current?.focus();
    },
    limpar() {
      if (campo.current) campo.current.value = "";
      campo.current?.focus();
    },
  }), []);

  return <input ref={campo} aria-label="Buscar" />;
}
```

```tsx Topo.tsx
import { useRef } from "react";
import { CampoDeBusca, type CampoDeBuscaRef } from "./CampoDeBusca";

export function Topo() {
  const busca = useRef<CampoDeBuscaRef>(null);

  return (
    <>
      <CampoDeBusca ref={busca} />
      <button onClick={() => busca.current?.limpar()}>Limpar</button>
    </>
  );
}
```

O `Topo` só conhece `focar` e `limpar`. O TypeScript recusa `busca.current.style`.

Os três argumentos são: a **ref** recebida, a **função** que monta o objeto e as **dependências**, com a mesma regra do [useEffect](/conceitos/array-de-dependencias).

## O que merece um método

| Merece | Não merece |
| --- | --- |
| `focar()`, `rolarAteOFim()` | `mudarCor("azul")` |
| `tocar()`, `pausar()` em um vídeo | `definirTexto("oi")` |
| `tremer()`, uma animação que passa | `desabilitar()` |

A coluna da esquerda é de **ações do momento**: acontecem e acabam. A da direita é de **estados**: continuam valendo. Estado se manda por prop, porque aí a tela sempre conta a verdade.

> [!sim] Faça
>
> Componentes de uma biblioteca interna, com poucos métodos, cada um com um verbo claro.

> [!nao] Comandar tudo por ref
>
> `modal.current.abrir()` parece prático, só que ninguém mais sabe se o modal está aberto olhando para o estado. Prefira `<Modal aberto={aberto} aoFechar={…} />`, salvo quando ele é um invólucro fino de um [`<dialog>`](/conceitos/foco-e-modais-no-react).

> [!atencao] Se precisar disto toda semana, desconfie
>
> O React funciona melhor quando você **descreve** a tela em vez de dar ordens. Este hook é para as poucas coisas que o navegador só aceita como ordem: foco, rolagem, mídia e medidas.
