## Um tema claro e escuro

O primeiro passo além do contador é um valor com uma **ação que faz sentido para o domínio**. Em vez de entregar o `setTema`, o provider entrega `alternarTema`.

```tsx tema.tsx
import { createContext, useContext, useState, type ReactNode } from "react";

type Tema = "claro" | "escuro";
type TemaContexto = { tema: Tema; alternarTema: () => void };

const Contexto = createContext<TemaContexto | null>(null);

export function TemaProvider({ children }: { children: ReactNode }) {
  const [tema, setTema] = useState<Tema>("claro");

  const alternarTema = () =>
    setTema((atual) => (atual === "claro" ? "escuro" : "claro"));

  return <Contexto value={{ tema, alternarTema }}>{children}</Contexto>;
}

export function useTema() {
  const contexto = useContext(Contexto);
  if (!contexto) throw new Error("useTema precisa de um TemaProvider");
  return contexto;
}
```

```tsx Painel.tsx
import { useTema } from "./tema";

export function Painel() {
  const { tema, alternarTema } = useTema();

  return (
    <section className={tema}>
      <p>Tema: {tema}</p>
      <button onClick={alternarTema}>Trocar tema</button>
    </section>
  );
}
```

Clicar em um painel troca o tema em todos os que usam o hook.

## Quando as ações se multiplicam

Com várias mudanças possíveis, juntar as regras em um **reducer** organiza o provider. Ele recebe o estado e uma ação, e devolve o estado novo.

```tsx tarefas.tsx
type Tarefa = { id: string; texto: string; feita: boolean };

type Acao =
  | { type: "adicionada"; id: string; texto: string }
  | { type: "alternada"; id: string }
  | { type: "removida"; id: string };

function tarefasReducer(tarefas: Tarefa[], acao: Acao): Tarefa[] {
  switch (acao.type) {
    case "adicionada":
      return [...tarefas, { id: acao.id, texto: acao.texto, feita: false }];
    case "alternada":
      return tarefas.map((t) =>
        t.id === acao.id ? { ...t, feita: !t.feita } : t,
      );
    case "removida":
      return tarefas.filter((t) => t.id !== acao.id);
  }
}
```

```tsx Provider
export function TarefasProvider({ children }: { children: ReactNode }) {
  const [tarefas, dispatch] = useReducer(tarefasReducer, []);

  const adicionar = (texto: string) =>
    dispatch({ type: "adicionada", id: crypto.randomUUID(), texto });
  const alternar = (id: string) => dispatch({ type: "alternada", id });
  const remover = (id: string) => dispatch({ type: "removida", id });

  return (
    <TarefasContexto value={{ tarefas, adicionar, alternar, remover }}>
      {children}
    </TarefasContexto>
  );
}
```

```tsx Uso
function NovaTarefa() {
  const { adicionar } = useTarefas();
  const [texto, setTexto] = useState("");

  function aoEnviar(evento: SubmitEvent<HTMLFormElement>) {
    evento.preventDefault();
    if (!texto.trim()) return;
    adicionar(texto);
    setTexto("");
  }

  return (
    <form onSubmit={aoEnviar}>
      <input
        aria-label="Nova tarefa"
        value={texto}
        onChange={(evento) => setTexto(evento.target.value)}
      />
      <button>Adicionar</button>
    </form>
  );
}
```

O `id` é criado **antes** de despachar, e não dentro do reducer. O reducer precisa dar sempre o mesmo resultado para a mesma entrada.

> [!nao] Um contexto com tudo dentro
>
> Usuário, tema e tarefas no mesmo `AppContexto` funciona, mas trocar o tema renderiza quem só lê as tarefas. Um contexto por assunto é mais simples e mais rápido.
