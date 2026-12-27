> [!definicao]
>
> **Compound components** são componentes que **só fazem sentido juntos** e dividem um estado escondido. O HTML já faz isso: `<select>` e `<option>`.

> [!analogia] A banda
>
> Baixo, bateria e guitarra não recebem uma ordem para cada nota. Todos seguem **o mesmo ritmo**, marcado pela bateria. Você escolhe quem fica à esquerda no palco e quantos guitarristas entram. O ritmo continua um só.

```animacao
banda-react
```

## O que se quer escrever

Um conjunto de abas em que quem usa manda na aparência:

```tsx Produto.tsx
import { Abas, Aba, ListaDeAbas, PainelDaAba } from "./Abas";

export function Produto() {
  return (
    <Abas inicial="descricao">
      <ListaDeAbas>
        <Aba valor="descricao">Descrição</Aba>
        <Aba valor="medidas">Medidas</Aba>
      </ListaDeAbas>

      <hr />

      <PainelDaAba valor="descricao">Caderno de capa dura.</PainelDaAba>
      <PainelDaAba valor="medidas">14 por 21 cm.</PainelDaAba>
    </Abas>
  );
}
```

Ninguém passou `aberta` nem `aoTrocar`. E o `<hr />` entrou no meio sem pedir licença.

## Como é por dentro

O componente de fora é a bateria: guarda o estado e o coloca em um [contexto](/conceitos/introducao-ao-contexto).

```tsx Abas.tsx
import { createContext, useContext, useId, useState, type ReactNode } from "react";

type Ritmo = { ativa: string; ativar: (valor: string) => void; id: string };

const AbasContexto = createContext<Ritmo | null>(null);

function useAbas() {
  const ritmo = useContext(AbasContexto);
  if (!ritmo) throw new Error("Use esta peça dentro de <Abas>.");
  return ritmo;
}

export function Abas({ inicial, children }: { inicial: string; children: ReactNode }) {
  const [ativa, ativar] = useState(inicial);
  const id = useId();
  return <AbasContexto value={{ ativa, ativar, id }}>{children}</AbasContexto>;
}

export function ListaDeAbas({ children }: { children: ReactNode }) {
  return <div role="tablist">{children}</div>;
}

type PecaProps = { valor: string; children: ReactNode };

export function Aba({ valor, children }: PecaProps) {
  const { ativa, ativar, id } = useAbas();

  return (
    <button
      role="tab"
      id={`${id}-aba-${valor}`}
      aria-controls={`${id}-painel-${valor}`}
      aria-selected={ativa === valor}
      onClick={() => ativar(valor)}
    >
      {children}
    </button>
  );
}

export function PainelDaAba({ valor, children }: PecaProps) {
  const { ativa, id } = useAbas();

  return (
    <div
      role="tabpanel"
      id={`${id}-painel-${valor}`}
      aria-labelledby={`${id}-aba-${valor}`}
      hidden={ativa !== valor}
    >
      {children}
    </div>
  );
}
```

O `useAbas` tem uma função extra: se alguém usar uma `<Aba>` solta, a mensagem diz **o que fazer**.

## A alternativa e o seu limite

```tsx Tudo em uma prop
<Abas
  itens={[
    { valor: "descricao", rotulo: "Descrição", conteudo: <Descricao /> },
    { valor: "medidas", rotulo: "Medidas", conteudo: <Medidas /> },
  ]}
/>
```

É mais curto, e para um caso fixo serve muito bem. O aperto começa nos pedidos seguintes: um ícone nesta aba, um contador naquela, uma linha no meio. Cada um vira mais uma prop.

| | Prop com lista | Peças compostas |
| --- | --- | --- |
| Quem manda na estrutura | O componente | Quem usa |
| Código para usar | Menos | Mais |
| Variações | Uma prop para cada | Livres |

> [!sim] Quando usar
>
> Abas, menus, sanfonas, cartões, janelas: peças com partes que as pessoas querem reordenar e enfeitar.

> [!nao] Quando evitar
>
> Se a estrutura é sempre a mesma, com `titulo` e `texto`, duas props resolvem e são mais claras.

> [!atencao] Faltou o teclado
>
> O padrão de abas pede também as setas do teclado para andar entre elas. Este exemplo não faz isso. Em um produto, prefira uma [biblioteca headless](/conceitos/componentes-headless), que já traz o comportamento completo e usa este mesmo formato de peças.
