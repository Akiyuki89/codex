> [!definicao]
>
> Um componente **headless** (“sem cabeça”, ou seja, sem aparência) entrega **só o comportamento**: estado, teclado, foco e acessibilidade. **O visual é seu.**

> [!analogia] O motor sem carroceria
>
> Uma fábrica vende o motor já testado. Quem compra monta em volta um jipe, um ônibus ou um carrinho de sorvete. Ninguém precisa reinventar o motor para ter um carro com a própria cara.

```animacao
motor-sem-carroceria-react
```

## Três níveis de ajuda

| | Comportamento | Visual | Exemplo |
| --- | --- | --- | --- |
| Componente completo | Pronto | Pronto, e você ajusta | [Material UI](/conceitos/material-ui) |
| **Headless** | Pronto | Seu | Base UI, Radix, React Aria |
| Do zero | Seu | Seu | `<div>` e muita paciência |

Se a sua empresa tem um desenho próprio, brigar com o visual pronto custa caro. Escrever o comportamento do zero também. O headless fica no meio.

## O menor headless possível: um hook

```ts useRevelar.ts
import { useId, useState } from "react";

export function useRevelar() {
  const [aberto, setAberto] = useState(false);
  const id = useId();

  return {
    aberto,
    botao: {
      "aria-expanded": aberto,
      "aria-controls": id,
      onClick: () => setAberto((atual) => !atual),
    },
    painel: { id, hidden: !aberto },
  };
}
```

O hook não sabe o que é um botão bonito. Ele entrega as props, e você as espalha onde quiser:

```tsx Pergunta.tsx
import { useRevelar } from "./useRevelar";

export function Pergunta() {
  const { botao, painel } = useRevelar();

  return (
    <section className="pergunta">
      <button className="pergunta-titulo" {...botao}>Tem garantia?</button>
      <p className="pergunta-texto" {...painel}>Sim, de um ano.</p>
    </section>
  );
}
```

O detalhe que quase todo mundo esquece, o `aria-expanded`, vem junto de graça. Com ele, o leitor de tela anuncia se a resposta está aberta ou fechada.

## Com uma biblioteca

```bash
npm install @base-ui/react
```

```tsx Notificacoes.tsx
import { Switch } from "@base-ui/react/switch";
import { useState } from "react";
import "./notificacoes.css";

export function Notificacoes() {
  const [ligado, setLigado] = useState(false);

  return (
    <label>
      Receber avisos
      <Switch.Root className="chave" checked={ligado} onCheckedChange={setLigado}>
        <Switch.Thumb className="chave-bolinha" />
      </Switch.Root>
    </label>
  );
}
```

```css notificacoes.css
.chave {
  width: 44px;
  padding: 2px;
  border-radius: 99px;
  background: #999;
}
.chave[data-checked] {
  background: #15803d;
}
.chave-bolinha {
  display: block;
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: white;
}
.chave[data-checked] .chave-bolinha {
  translate: 20px;
}
```

A biblioteca põe `data-checked` no elemento quando ele está ligado, e o seu CSS reage. O papel de chave, a barra de espaço e o estado anunciado já vêm prontos.

## Os nomes que você vai encontrar

- **Base UI:** componentes sem estilo, com partes que se encaixam.
- **Radix UI:** a mesma proposta, muito usada há anos.
- **React Aria**, da Adobe: cuidado extremo com toque, teclado e idiomas.
- **TanStack Table** e **TanStack Virtual:** a lógica de tabelas e de [listas enormes](/conceitos/listas-virtualizadas-no-react).
- **shadcn/ui:** não é headless. São componentes **já estilizados**, montados sobre um headless, cujo código é **copiado para o seu projeto** em vez de instalado como pacote.

> [!sim] Vale a pena
>
> Menu, select, combobox, janela, dica, calendário: tudo o que tem teclado e foco.

> [!nao] Exagero
>
> Um botão, um campo de texto, uma sanfona. O HTML já tem `<button>`, `<input>` e [`<details>`](/conceitos/details-e-acordeoes).

> [!atencao] O motor vem sem buzina
>
> Headless não garante o que é visual. Contraste de cores, contorno de foco e tamanho do alvo do dedo ficam por sua conta. Se você apagar o contorno no CSS, quem usa teclado se perde.
