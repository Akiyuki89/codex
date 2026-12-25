## O que é?

> [!definicao]
>
> O **`useContext`** lê o valor de um contexto e **inscreve** o componente: quando o valor muda, ele renderiza de novo.

```tsx
const tema = useContext(TemaContexto);
```

O módulo de **Gerenciamento de estado** mostra como criar contextos e providers. Aqui, o assunto é o hook.

## Do começo ao fim

```tsx
import { createContext, useContext } from "react";

const TemaContexto = createContext("claro");

function Botao() {
  const tema = useContext(TemaContexto);
  return <button className={tema}>Salvar</button>;
}

export function App() {
  return (
    <TemaContexto value="escuro">
      <Formulario /> {/* não sabe do tema */}
    </TemaContexto>
  );
}

function Formulario() {
  return <Botao />;
}
```

O `Formulario` está no meio do caminho e não recebe nem repassa nada.

## O que ele devolve

- Procura o provider **mais próximo acima** do componente.
- Se achar, devolve o `value` dele.
- Se não achar, devolve o valor padrão do `createContext`.

> [!nao] Provider sem value
>
> `<TemaContexto>` sem a prop entrega `undefined`, e **não** o valor padrão. O padrão é só para quando não há provider nenhum.

## Antes de criar um contexto

Prop drilling incomoda, mas nem sempre pede contexto. Tente nesta ordem:

```fluxo
Passar a prop: dois ou três níveis não doem
Passar children: o pai monta, o do meio só exibe
Contexto: muitos lugares distantes precisam
```

```tsx Repassando a prop
<Pagina usuario={usuario} /> {/* Pagina → Topo → Avatar */}
```

```tsx Com children
<Pagina topo={<Avatar usuario={usuario} />} />
```

> [!atencao] Contexto não é gerenciador de estado
>
> Ele **transporta** um valor. Quem guarda e muda é o `useState` ou o `useReducer` do provider. E todos que leem renderizam a cada mudança do valor.
