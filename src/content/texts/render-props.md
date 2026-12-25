## O que é?

> [!definicao]
>
> **Render props** é um padrão em que o componente recebe uma **função que devolve JSX**. Ele cuida da lógica, e quem o usa decide como mostrar o resultado.

```animacao
render-prop-devolve-a-tela
```

## Exemplo — abrir e fechar

O `Alternador` sabe guardar um ligado ou desligado. Ele não sabe, nem quer saber, qual é a aparência.

```tsx
import { useState, type ReactNode } from "react";

interface AlternadorProps {
  children: (ligado: boolean, alternar: () => void) => ReactNode;
}

function Alternador({ children }: AlternadorProps) {
  const [ligado, setLigado] = useState(false);
  return children(ligado, () => setLigado((atual) => !atual));
}

export function Pagina() {
  return (
    <>
      <Alternador>
        {(ligado, alternar) => (
          <button onClick={alternar}>{ligado ? "Ligado" : "Desligado"}</button>
        )}
      </Alternador>

      <Alternador>
        {(aberto, alternar) => (
          <section>
            <button onClick={alternar}>Detalhes</button>
            {aberto && <p>Conteúdo extra</p>}
          </section>
        )}
      </Alternador>
    </>
  );
}
```

A mesma lógica gerou duas aparências. A função pode vir em `children`, como aqui, ou em uma prop com outro nome, como `render`.

> [!atencao] Nem toda função em prop é render prop
>
> `<Botao aoClicar={() => alert("Oi")} />` passa um **callback**: ele reage a um evento. Uma render prop **devolve o que deve aparecer na tela**.

## E hoje?

Para compartilhar só a lógica, um **hook próprio** é mais simples e não cria níveis no JSX:

```tsx
function useAlternador(inicial = false) {
  const [ligado, setLigado] = useState(inicial);
  return [ligado, () => setLigado((atual) => !atual)] as const;
}
```

| Preciso de | Use |
| --- | --- |
| Reaproveitar lógica e estado | Hook próprio |
| Um componente que controla **quando** ou **quantas vezes** desenhar | Render prop |
| Preencher um espaço fixo | `children` |

O caso do meio é comum em bibliotecas. Uma lista virtualizada, por exemplo, decide quais linhas cabem na tela e chama a sua função só para elas.
