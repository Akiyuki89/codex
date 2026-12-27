> [!definicao]
>
> Todos os **hooks que vêm com o React 19.3**, agrupados pela pergunta que respondem.

## Qual hook eu uso?

| Preciso de | Hook |
| --- | --- |
| Guardar algo que a tela mostra | [`useState`](/conceitos/use-state) |
| Muitas mudanças com regras | [`useReducer`](/conceitos/use-reducer) |
| Guardar algo que a tela **não** mostra | [`useRef`](/conceitos/use-ref) |
| Alcançar um elemento | [`useRef`](/conceitos/refs-no-react) |
| Ler um valor de um provider acima | [`useContext`](/conceitos/use-context) ou `use` |
| Ligar algo de fora do React | [`useEffect`](/conceitos/efeitos-no-react) |
| Medir antes de a pessoa ver | [`useLayoutEffect`](/conceitos/use-layout-effect-e-use-id) |
| Ler o valor atual dentro de um efeito | [`useEffectEvent`](/conceitos/use-effect-event) |
| Assinar uma store de fora | [`useSyncExternalStore`](/conceitos/use-sync-external-store) |
| Não refazer uma conta pesada | [`useMemo`](/conceitos/use-memo) |
| Manter a mesma função | [`useCallback`](/conceitos/use-callback) |
| Uma atualização que pode esperar | [`useTransition`](/conceitos/use-transition) |
| Um valor que pode atrasar | [`useDeferredValue`](/conceitos/use-deferred-value) |
| Resultado e andamento de uma ação | [`useActionState`](/conceitos/use-action-state) |
| O botão saber que está enviando | [`useFormStatus`](/conceitos/use-form-status), de `react-dom` |
| Mostrar o resultado antes da resposta | [`useOptimistic`](/conceitos/use-optimistic) |
| Um id igual no servidor e no navegador | [`useId`](/conceitos/use-layout-effect-e-use-id) |
| Escolher o que a ref entrega | [`useImperativeHandle`](/conceitos/use-imperative-handle) |
| Um rótulo nas DevTools | `useDebugValue` |

Há ainda o `useInsertionEffect`, só para quem escreve bibliotecas de CSS.

## O formato de cada um

```tsx Formatos.tsx
import {
  createContext, use, useActionState, useCallback, useContext, useDeferredValue,
  useEffect, useEffectEvent, useId, useLayoutEffect, useMemo, useOptimistic,
  useReducer, useRef, useState, useTransition,
} from "react";

const Tema = createContext("claro");

export function Formatos({ sala, itens }: { sala: string; itens: string[] }) {
  // estado
  const [texto, setTexto] = useState("");
  const [total, enviar] = useReducer((n: number, passo: number) => n + passo, 0);

  // sem mudar a tela
  const campo = useRef<HTMLInputElement>(null);
  const id = useId();

  // contexto: use pode ficar dentro de um if
  const tema = useContext(Tema);
  const mesmoTema = use(Tema);

  // efeitos
  const aoEntrar = useEffectEvent(() => console.log(sala, tema));
  useEffect(() => {
    aoEntrar();
    return () => console.log("saiu de", sala); // limpeza
  }, [sala]);
  useLayoutEffect(() => {
    campo.current?.getBoundingClientRect();
  }, []);

  // memorização
  const ordenados = useMemo(() => itens.toSorted(), [itens]);
  const somar = useCallback(() => enviar(1), []);

  // prioridade
  const [esperando, comecar] = useTransition();
  const textoAtrasado = useDeferredValue(texto);

  // ações
  const [mensagem, acao, enviando] = useActionState(async () => "Salvo", "");
  const [otimistas, incluir] = useOptimistic(itens, (atuais, novo: string) => [...atuais, novo]);

  return (
    <form action={acao}>
      <input id={id} ref={campo} value={texto} aria-label="Texto"
        onChange={(e) => setTexto(e.target.value)} />
      <button type="button" onClick={somar}>{total}</button>
      <button type="button" onClick={() => comecar(async () => incluir("novo"))}>Incluir</button>
      <p>{mensagem} {mesmoTema} {textoAtrasado} {String(esperando || enviando)}</p>
      <ul>{[...ordenados, ...otimistas].map((item, i) => <li key={i}>{item}</li>)}</ul>
    </form>
  );
}
```

## Dependências do useEffect

| Escrita | Roda |
| --- | --- |
| `useEffect(f)` | Depois de toda renderização |
| `useEffect(f, [])` | Ao entrar na tela |
| `useEffect(f, [a])` | Ao entrar e quando `a` mudar |

A limpeza roda **antes** da próxima execução e ao sair da tela.

## Preciso mesmo de um efeito?

```fluxo
Dá para calcular?: faça a conta na renderização
Foi um clique?: ponha no evento
É para recomeçar?: mude a key
É dado do servidor?: cache de servidor
É algo de fora do React?: agora sim, useEffect
```

## O tropeço de cada um

| Hook | Tropeço | Saída |
| --- | --- | --- |
| `useState` | Ler o valor novo logo após o `set` | [A fila](/conceitos/batching-e-fila-de-atualizacoes) |
| `useState` | `useState(caro())` roda sempre | `useState(() => caro())` |
| `useEffect` | Valor velho dentro de um timer | [Closure velha](/conceitos/closures-velhas-no-react) |
| `useEffect` | Resposta antiga vence a nova | [Corrida](/conceitos/corrida-de-requisicoes-no-react) |
| `useRef` | Ler `ref.current` na renderização | Leia em eventos e efeitos |
| `useMemo` | Objeto novo nas dependências | Dependa dos campos |
| `useContext` | Objeto novo no `value` | [Memorize o valor](/conceitos/atualizacoes-do-contexto) |
| `useSyncExternalStore` | Foto nova a cada leitura | Devolva a mesma referência |
| `useFormStatus` | Chamado no componente que tem o `<form>` | Chame em um filho dele |
| `useId` | Usado como `key` | Id que vem do dado |

## As regras

1. Só no **topo**: nada de `if`, laço ou depois de um `return`.
2. Só em **componentes e hooks**.
3. O seu hook começa com **`use`**.

O lint vigia as regras: `react/rules-of-hooks` no Oxlint, que vem com o Vite, e `eslint-plugin-react-hooks` no ESLint. A função `use` pode ficar em `if` e em laços, mas não em `try/catch`.

> [!atencao] Um hook por assunto
>
> Se o componente tem oito hooks no topo, conte os **assuntos**. Três deles cuidam do mesmo? Leve-os juntos para um [hook seu](/conceitos/hooks-personalizados), com nome de assunto. A lista encolhe, e o componente volta a contar uma história.
