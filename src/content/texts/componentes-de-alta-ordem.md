## O que são?

> [!definicao]
>
> Um **componente de alta ordem** (HOC, de *Higher-Order Component*) é uma **função que recebe um componente e devolve outro**, com algo a mais.

A ideia vem das funções de alta ordem do JavaScript, que recebem ou devolvem outras funções.

## Exemplo — acrescentar a sessão

```tsx
import type { ComponentType } from "react";

interface ComSessao {
  logado: boolean;
}

function comSessao<P extends object>(Componente: ComponentType<P & ComSessao>) {
  function ComponenteComSessao(props: P) {
    const { logado } = useSessao(); // um hook seu
    return <Componente {...props} logado={logado} />;
  }

  // Aparece com um nome útil nas ferramentas do React
  const nome = Componente.displayName ?? Componente.name;
  ComponenteComSessao.displayName = `comSessao(${nome})`;

  return ComponenteComSessao;
}

function Perfil({ logado }: ComSessao) {
  return <h1>{logado ? "Bem-vindo ao seu perfil" : "Faça login primeiro"}</h1>;
}

export const PerfilComSessao = comSessao(Perfil);
```

Quem usa escreve só `<PerfilComSessao />`. O `logado` chega sozinho.

## Regras para não se machucar

- **Repasse as props** com `{...props}`. Sem isso, as que o HOC não conhece se perdem.
- **Aplique fora da renderização.** Chamar `comSessao(Perfil)` dentro de um componente cria um tipo novo a cada vez, e o estado se perde.
- **Não altere o componente recebido.** Devolva um novo, que o envolve.

## E hoje?

Os hooks resolvem quase tudo que os HOCs resolviam, de forma mais direta:

```tsx
function Perfil() {
  const { logado } = useSessao();
  return <h1>{logado ? "Bem-vindo ao seu perfil" : "Faça login primeiro"}</h1>;
}
```

| | HOC | Hook próprio |
| --- | --- | --- |
| De onde vem o dado | Escondido: aparece nas props | Visível na primeira linha |
| Vários juntos | `a(b(c(Tela)))`, um embrulho dentro do outro | Uma linha para cada |
| Risco | Dois HOCs usarem a mesma prop | Você escolhe o nome da variável |

Você ainda vai encontrar HOCs em código antigo e em algumas bibliotecas. O `memo`, do próprio React, funciona assim: recebe um componente e devolve outro.

> [!atencao] Proteção de tela não é segurança
>
> Um HOC que esconde a página de quem não fez login melhora a experiência, mas os dados precisam ser protegidos **no servidor**.
