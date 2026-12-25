## O que é?

> [!definicao]
>
> A **função de limpeza** (cleanup) é a que você devolve dentro do `useEffect`. Ela **desfaz** o que o efeito fez.

```tsx
useEffect(() => {
  const id = setInterval(atualizar, 1000); // faz

  return () => clearInterval(id); // desfaz
}, []);
```

## Quando ela roda

Em **dois** momentos, e não só ao sair da tela:

1. **Antes de o efeito rodar de novo**, porque uma dependência mudou.
2. **Quando o componente é desmontado.**

Com `[salaId]` mudando de A para B e depois saindo da tela:

```fluxo
Liga A
Desliga A
Liga B
Desliga B
```

A limpeza enxerga os valores da renderização em que foi criada. Por isso, ela fecha a sala A, mesmo com a B já na tela.

## O par de cada efeito

| O efeito faz | A limpeza desfaz |
| --- | --- |
| `addEventListener` | `removeEventListener`, com a mesma função |
| `setInterval` ou `setTimeout` | `clearInterval` ou `clearTimeout` |
| Abre uma conexão | Fecha a conexão |
| `fetch` com `signal` | `controle.abort()` |
| Observa com `IntersectionObserver` | `observador.disconnect()` |
| Inscreve em uma store | Chama a função que cancela a inscrição |

## Exemplo — ouvir cliques na página

```tsx
import { useEffect } from "react";

export function ContadorDeCliques() {
  useEffect(() => {
    function aoClicar() {
      console.log("Clicou na página");
    }

    document.addEventListener("click", aoClicar);
    return () => document.removeEventListener("click", aoClicar);
  }, []);

  return <p>Clique em qualquer lugar.</p>;
}
```

Sem a limpeza, cada vez que o componente entra na tela **mais um** ouvinte é registrado. Depois de cinco visitas, um clique mostra cinco mensagens.

> [!nao] A função precisa ser a mesma
>
> `removeEventListener("click", () => aoClicar())` não remove nada. A seta cria outra função, diferente da que foi registrada.

## Preciso sempre de uma limpeza?

Não. Se o efeito não deixa nada ligado, não há o que desfazer. Mudar o `document.title` é um exemplo.

> [!atencao] Atualizar estado depois de desmontar
>
> O aviso “Can't perform a React state update on an unmounted component” foi removido no React 18, porque quase sempre era alarme falso. O motivo para cancelar uma requisição é outro: evitar que uma **resposta velha** apareça por cima da nova.
