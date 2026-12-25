## O que é o React?

> [!definicao]
>
> **React** é uma biblioteca JavaScript de código aberto para construir **interfaces de usuário**. Você descreve como a tela deve ficar para cada estado, e ele cuida de atualizar a página.

O React foi criado por **Jordan Walke**, engenheiro do Facebook, e aberto ao público em **2013**. Hoje o projeto pertence à **React Foundation**, ligada à Linux Foundation.

## A ideia central — a tela é resultado do estado

```text
UI = f(estado, props)
```

Sem o React, você manda no DOM passo a passo: ache o elemento, troque o texto, remova a classe. Com o React, você **declara** o resultado, e ele descobre o que mudou.

```ts JavaScript puro
const botao = document.querySelector("#curtir")!;
let curtidas = 0;

botao.addEventListener("click", () => {
  curtidas += 1;
  botao.textContent = `${curtidas} curtidas`; // você atualiza a tela
});
```

```tsx React
import { useState } from "react";

export function Curtir() {
  const [curtidas, setCurtidas] = useState(0);

  // Você só diz como o botão deve ser. O React atualiza a tela
  return (
    <button onClick={() => setCurtidas((n) => n + 1)}>
      {curtidas} curtidas
    </button>
  );
}
```

## Principais características

### Componentização

A interface é dividida em componentes: peças isoladas e reutilizáveis que se combinam para formar telas inteiras.

### JSX

Uma extensão da sintaxe do JavaScript que permite escrever marcação parecida com HTML dentro do código.

### Fluxo de dados em uma direção

Os dados descem do componente pai para os filhos, pelas props. Os avisos sobem por funções. Fica fácil descobrir de onde veio cada valor.

### Reatividade

Quando o estado de um componente muda, o React executa o componente de novo e atualiza a parte da tela que ficou diferente.

---

## Virtual DOM — a cópia leve da tela

O React guarda na memória uma descrição da tela, feita de objetos simples. É o que se chama de **Virtual DOM**.

```fluxo
O estado muda
O React calcula a nova descrição
Compara com a anterior
Altera no DOM só a diferença
```

> [!atencao] Virtual DOM não é sinônimo de velocidade
>
> Comparar as duas versões também custa. Mexer direto no DOM, bem feito, pode ser mais rápido. O ganho do React é outro: você escreve a tela de forma declarativa, e o desempenho continua bom na maioria dos casos.

## O que o React não faz

O React é uma **biblioteca**, e não um framework completo. Ele cuida da interface. O resto vem do ecossistema:

| Necessidade | Opções comuns |
| --- | --- |
| Rotas | React Router, Next.js |
| Estado compartilhado | Context, Redux Toolkit, Zustand |
| Dados do servidor | TanStack Query, Next.js |
| Formulários | Recursos nativos, React Hook Form |
| Aplicativo para celular | React Native, Expo |

## Quando usar

> [!sim] Vale a pena
>
> - A tela muda muito conforme a pessoa interage.
> - Há várias telas que reaproveitam as mesmas peças.

> [!nao] Talvez não precise
>
> - A página é quase toda texto e não tem interação. HTML e CSS resolvem.
> - Um único botão precisa de comportamento. Algumas linhas de JavaScript bastam.
