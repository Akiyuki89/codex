> [!definicao]
>
> Estas são **receitas** de [hooks personalizados](/conceitos/hooks-personalizados) que aparecem em quase todo projeto. Cada uma resolve um problema pequeno e cabe em poucas linhas.

> [!analogia] A caixa de ferramentas
>
> Ninguém compra a loja inteira. Com um martelo, uma chave de fenda, um alicate e uma trena, você resolve quase tudo em casa. O segredo é saber **qual pegar**, e não ter trinta.

```animacao
caixa-de-ferramentas-react
```

## useDebounce: espere a pessoa terminar

Sem ele, buscar “café” dispara quatro pedidos: `c`, `ca`, `caf`, `café`. **Debounce** é esperar uma pausa antes de agir.

```ts useDebounce.ts
import { useEffect, useState } from "react";

export function useDebounce<T>(valor: T, espera = 300) {
  const [assentado, setAssentado] = useState(valor);

  useEffect(() => {
    const id = setTimeout(() => setAssentado(valor), espera);
    return () => clearTimeout(id); // mudou de novo? recomeça a contagem
  }, [valor, espera]);

  return assentado;
}
```

```tsx Busca.tsx
import { useEffect, useState } from "react";
import { useDebounce } from "./useDebounce";

export function Busca({ buscar }: { buscar: (termo: string) => void }) {
  const [texto, setTexto] = useState("");
  const termo = useDebounce(texto);

  useEffect(() => {
    if (termo) buscar(termo);
  }, [termo, buscar]);

  return <input aria-label="Buscar" value={texto} onChange={(e) => setTexto(e.target.value)} />;
}
```

O campo usa `texto` e responde na hora. A busca usa `termo` e espera 300 milissegundos de silêncio.

Se o lento é **desenhar** a lista, e não a rede, o certo é o [`useDeferredValue`](/conceitos/use-deferred-value).

## useMediaQuery: a tela é pequena?

```ts useMediaQuery.ts
import { useCallback, useSyncExternalStore } from "react";

export function useMediaQuery(consulta: string) {
  const assinar = useCallback(
    (avisar: () => void) => {
      const lista = matchMedia(consulta);
      lista.addEventListener("change", avisar);
      return () => lista.removeEventListener("change", avisar);
    },
    [consulta],
  );

  return useSyncExternalStore(
    assinar,
    () => matchMedia(consulta).matches,
    () => false, // no servidor não há tela
  );
}
```

```tsx Menu.tsx
import { useMediaQuery } from "./useMediaQuery";

export function Menu() {
  const largo = useMediaQuery("(min-width: 768px)");
  return largo ? <nav>Início · Produtos · Contato</nav> : <button>Abrir menu</button>;
}
```

> [!nao] Trocar cor ou tamanho por JavaScript
>
> Se só a aparência muda, use `@media` no CSS. Ele age antes da primeira pintura. O hook é para quando muda **qual componente** existe.

## useLocalStorage: lembrar depois do F5

```ts useLocalStorage.ts
import { useEffect, useState } from "react";

function ler<T>(chave: string, inicial: T): T {
  try {
    const texto = localStorage.getItem(chave);
    return texto === null ? inicial : (JSON.parse(texto) as T);
  } catch {
    return inicial; // bloqueado ou estragado
  }
}

export function useLocalStorage<T>(chave: string, inicial: T) {
  const [valor, setValor] = useState(() => ler(chave, inicial));

  useEffect(() => {
    try {
      localStorage.setItem(chave, JSON.stringify(valor));
    } catch {
      // sem espaço ou sem permissão: segue só na memória
    }
  }, [chave, valor]);

  return [valor, setValor] as const;
}
```

O `try` não é enfeite. A pessoa pode ter bloqueado o armazenamento, e o texto guardado pode vir de uma versão antiga do seu site. Se o formato importa, confira com o [Zod](/conceitos/validacao-de-formularios-com-zod) em vez de confiar no `as T`.

Este hook supõe uma aplicação **só de navegador**. Com servidor, a primeira tela precisa ser igual nos dois lados.

## Escrever ou instalar?

> [!sim] Escreva
>
> Quando cabe em vinte linhas e você entende cada uma. Copie daqui e adapte.

> [!sim] Instale
>
> Quando há muitos casos de borda, como arrastar e soltar. Coleções como `usehooks-ts` e `@uidotdev/usehooks` trazem dezenas prontos.

> [!atencao] Um rótulo para as DevTools
>
> Dentro de um hook seu, `useDebugValue(largo ? "tela larga" : "tela estreita")` faz o React DevTools mostrar esse texto ao lado do nome do hook. É só para quem programa: nada muda para o usuário.
