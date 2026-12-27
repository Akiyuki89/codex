> [!definicao]
>
> Uma **corrida** (*race condition*) acontece quando o resultado depende de **qual resposta chega primeiro**. Você pede A, depois B. Se B chega e A chega **por último**, a tela termina com A, a errada.

> [!analogia] As duas cartas
>
> Segunda-feira, você escreve: “a festa é no sábado”. Na terça, muda de ideia e escreve: “a festa é no **domingo**”. O correio atrasa a primeira. Seu amigo recebe a de domingo e, um dia depois, a de sábado. Ele confia na última que chegou e aparece no dia errado.

```animacao
duas-cartas-react
```

## O defeito

```tsx ComCorrida.tsx
import { useEffect, useState } from "react";

type Props = { cidade: string; buscarClima: (cidade: string) => Promise<string> };

export function Clima({ cidade, buscarClima }: Props) {
  const [clima, setClima] = useState("…");

  useEffect(() => {
    buscarClima(cidade).then(setClima); // quem chegar por último vence
  }, [cidade, buscarClima]);

  return <p>{cidade}: {clima}</p>;
}
```

A pessoa clica em Recife e logo em Natal. Se Recife demorar mais, a tela mostra “Natal” com o clima **do Recife**. Na sua máquina, com a API ao lado, isso quase nunca acontece. No celular do ônibus, acontece.

## Conserto 1: ignorar a carta velha

```tsx Ignorando.tsx
import { useEffect, useState } from "react";

type Props = { cidade: string; buscarClima: (cidade: string) => Promise<string> };

export function Clima({ cidade, buscarClima }: Props) {
  const [clima, setClima] = useState("…");

  useEffect(() => {
    let valendo = true;

    buscarClima(cidade).then((resposta) => {
      if (valendo) setClima(resposta);
    });

    return () => {
      valendo = false; // mudou a cidade: esta não vale mais
    };
  }, [cidade, buscarClima]);

  return <p>{cidade}: {clima}</p>;
}
```

Cada execução do efeito tem **o próprio** `valendo`. A [limpeza](/conceitos/cleanup-do-use-effect) desliga só o da busca antiga. Funciona com qualquer Promise.

## Conserto 2: cancelar o envio da carta

Com `fetch`, dá para interromper o pedido e economizar rede:

```tsx Cancelando.tsx
import { useEffect, useState } from "react";

export function Clima({ cidade }: { cidade: string }) {
  const [clima, setClima] = useState("…");

  useEffect(() => {
    const controle = new AbortController();

    fetch(`/api/clima?cidade=${encodeURIComponent(cidade)}`, { signal: controle.signal })
      .then((resposta) => resposta.text())
      .then(setClima)
      .catch((erro: Error) => {
        if (erro.name !== "AbortError") setClima("indisponível");
      });

    return () => controle.abort();
  }, [cidade]);

  return <p>{cidade}: {clima}</p>;
}
```

O cancelamento **cai no `catch`**, com o nome `AbortError`. Ele não é uma falha: ignore-o, ou a pessoa verá um erro a cada troca de cidade.

## Conserto 3: em um clique

Não há limpeza em um evento. Guarde o controle em uma [ref](/conceitos/use-ref):

```tsx Busca.tsx
import { useRef, useState } from "react";

type Props = { buscar: (termo: string, sinal: AbortSignal) => Promise<string> };

export function Busca({ buscar }: Props) {
  const [resultado, setResultado] = useState("");
  const anterior = useRef<AbortController>(null);

  async function aoClicar(termo: string) {
    anterior.current?.abort();
    const controle = new AbortController();
    anterior.current = controle;

    const resposta = await buscar(termo, controle.signal);
    if (!controle.signal.aborted) setResultado(resposta);
  }

  return (
    <>
      <button onClick={() => aoClicar("chá")}>Chá</button>
      <button onClick={() => aoClicar("café")}>Café</button>
      <p>{resultado}</p>
    </>
  );
}
```

## Na prática

O [TanStack Query](/conceitos/tanstack-query) resolve sozinho: cada chave tem o seu espaço, então a resposta do Recife nunca entra no lugar da de Natal. Repasse o `signal` que ele entrega e o cancelamento vem junto.

| Situação | O que fazer |
| --- | --- |
| Busca que muda com uma prop | Limpeza do efeito ou TanStack Query |
| Busca a cada letra | [Debounce](/conceitos/receitas-de-hooks-no-react) **e** um dos consertos |
| Duplo clique em “Enviar” | Desligue o botão durante o envio |

> [!nao] Achar que o debounce resolve
>
> Ele diminui os pedidos, mas dois ainda podem se cruzar. São remédios para problemas diferentes.

> [!atencao] Cancelar não desfaz
>
> Abortar um `POST` só faz o navegador parar de esperar. O servidor pode **já ter gravado** o pedido. Para envios que não podem se repetir, mande uma chave única por tentativa e deixe o servidor recusar a repetida.
