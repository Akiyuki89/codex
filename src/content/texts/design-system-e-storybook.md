> [!definicao]
>
> Um **design system** é o conjunto de **decisões e peças** que deixa todas as telas com a mesma cara. O **Storybook** é o **catálogo** onde essas peças ficam à mostra, uma por uma.

> [!analogia] O mostruário de tintas
>
> Na loja de tintas ninguém escolhe a cor imaginando. Há um mostruário com **cada tom**, com nome e código. O pintor, o arquiteto e o dono da casa apontam para o mesmo quadradinho. “Azul 302” quer dizer a mesma coisa para os três, e ninguém mistura um azul quase igual no balde.

```animacao
mostruario-de-tintas-react
```

## As camadas

| Camada | Exemplo | Onde vive |
| --- | --- | --- |
| **Tokens** | `--cor-perigo`, `--espaco-2` | [Variáveis CSS](/conceitos/tokens-e-tema-escuro) |
| **Peças** | `Botao`, `Campo`, `Modal` | Componentes React |
| **Combinações** | Formulário de busca, cabeçalho | Componentes que juntam peças |
| **Regras** | “Um botão principal por tela” | Texto, no próprio catálogo |

## Uma peça

Variantes com nome, em vez de uma prop para cada cor:

```tsx Botao.tsx
import type { ComponentProps } from "react";
import "./botao.css";

type BotaoProps = ComponentProps<"button"> & {
  variante?: "principal" | "discreto" | "perigo";
  carregando?: boolean;
};

export function Botao({
  variante = "principal",
  carregando = false,
  disabled,
  className = "",
  children,
  ...resto
}: BotaoProps) {
  return (
    <button
      type="button"
      {...resto}
      className={`botao ${className}`}
      data-variante={variante}
      disabled={disabled || carregando}
      aria-busy={carregando}
    >
      {carregando ? "Aguarde…" : children}
    </button>
  );
}
```

```css botao.css
.botao {
  padding: 8px 16px;
  border: 0;
  border-radius: 8px;
  background: var(--cor-principal, #0f766e);
  color: white;
}
.botao[data-variante="discreto"] {
  background: transparent;
  color: inherit;
}
.botao[data-variante="perigo"] {
  background: var(--cor-perigo, #b91c1c);
}
```

O `...resto` deixa passar `onClick`, `aria-label` e tudo o que um `<button>` comum aceita. Sem isso, cada necessidade nova vira um pedido para o dono da peça.

## O mostruário

```bash
npm create storybook@latest
npm run storybook
```

Uma ***story*** é o componente com props escolhidas. O arquivo fica ao lado dele:

```tsx Botao.stories.tsx
import { expect, fn } from "storybook/test";
import preview from "../.storybook/preview";
import { Botao } from "./Botao";

const meta = preview.meta({
  component: Botao,
  args: { children: "Salvar", onClick: fn() },
});

export const Principal = meta.story();

export const Perigo = meta.story({
  args: { variante: "perigo", children: "Apagar conta" },
});

export const Carregando = meta.story({ args: { carregando: true } });

export const AvisaOClique = meta.story({
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Salvar" }));
    await expect(args.onClick).toHaveBeenCalledOnce();
  },
});
```

- **`args`** são as props. No Storybook, cada uma vira um controle que você mexe na hora.
- **`play`** usa o componente como uma pessoa, com as mesmas buscas da [Testing Library](/conceitos/testing-library-no-react).

O `preview` vem do arquivo de configuração do projeto. Em código mais antigo, você verá `export default { component: Botao }` e tipos `Meta` e `StoryObj`: é o formato anterior, que continua funcionando.

## O que o mostruário resolve

- **Estados raros.** Ver o botão “carregando” na aplicação exige uma API lenta. Aqui é um clique.
- **Conversa.** Quem desenha aprova a peça sem instalar o projeto: publique o resultado de `npm run build-storybook`.
- **Busca.** “Já temos um seletor de data?” tem resposta em dez segundos.
- **Mudança com medo menor.** Ao mexer no `Botao`, você vê todas as versões na mesma tela.

## Como começar pequeno

1. Liste os botões que existem hoje. Costumam ser uns quinze, e deveriam ser três.
2. Crie os tokens e o `Botao`. Troque nas telas aos poucos.
3. Só então faça a próxima peça.

> [!sim] Aproveite o que existe
>
> O comportamento difícil vem de uma [biblioteca headless](/conceitos/componentes-headless). O seu trabalho é a aparência e as regras.

> [!nao] Um sistema para um projeto só, com um programador só
>
> Uma pasta `ui/` com cinco componentes faz o mesmo papel, sem um segundo programa para manter.

> [!atencao] A peça que aceita tudo
>
> Quando o `Botao` ganha `corDeFundo`, `margem` e `semBorda`, ele deixou de decidir qualquer coisa, e cada tela volta a ter a sua cor. Diante de um pedido fora do padrão, a pergunta é: “isto é uma variante nova **para todos** ou uma exceção desta tela?”.
