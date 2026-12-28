> [!definicao]
>
> O **React Native DevTools** é a janela de inspeção do aplicativo. Para desempenho, ele **grava** alguns segundos de uso e mostra depois, em câmera lenta, quanto tempo cada função e cada componente gastou.

> [!analogia] A câmera lenta do gol
>
> No estádio, todo mundo viu a bola entrar, e cada um jura uma coisa. Na televisão, o lance volta **em câmera lenta**: quem tocou, quando, quem ficou parado. A regra é escolher o lance certo. Rever os 90 minutos inteiros não ajuda ninguém.

```animacao
camera-lenta-rn
```

## Abrir

1. Rode `npx expo start` e abra o aplicativo no aparelho.
2. No terminal, aperte `j`. A janela abre no computador.

Funciona com o motor Hermes, que já é o padrão. Os outros painéis estão em [Fast Refresh e o menu de desenvolvimento](/conceitos/fast-refresh-e-o-menu-de-desenvolvimento-no-react-native).

## Qual painel responde o quê

| Pergunta | Painel |
| --- | --- |
| Qual função prendeu o JavaScript? | Performance |
| Qual componente foi desenhado à toa? | Profiler |
| O que está sendo redesenhado agora? | Components, com o destaque ligado |
| A memória só cresce? | Memory |
| Que pedido demorou? | Network |

## O roteiro de uma gravação

**Uma gravação por vez**

```fluxo
Escolha um gesto | “abrir a sacola”
Aperte gravar
Faça só esse gesto
Pare
Ache a barra mais larga
```

No painel Performance, cada barra é uma função. **Largura é tempo.** A barra de baixo foi chamada pela de cima. Procure a mais larga que tenha o nome de algo **seu**. Se a larga for do React, vá ao Profiler, para saber qual componente a causou.

Na mesma linha do tempo aparecem as faixas do React, os pedidos de rede e as suas marcas.

## Pôr o seu nome na gravação

Achar `filtrarProdutos` no meio de centenas de barras é difícil. Marque o trecho:

```ts src/desempenho/cronometra.ts
export function cronometra<T>(nome: string, trabalho: () => T): T {
  const inicio = performance.now();
  try {
    return trabalho();
  } finally {
    performance.measure(nome, { start: inicio, end: performance.now() });
  }
}
```

```ts src/dominio/filtrar-produtos.ts
import { cronometra } from '../desempenho/cronometra';

export type Produto = { id: string; nome: string };

export function filtrarProdutos(produtos: readonly Produto[], termo: string): Produto[] {
  return cronometra('filtrar produtos', () => {
    const procurado = termo.trim().toLowerCase();
    return produtos.filter((p) => p.nome.toLowerCase().includes(procurado));
  });
}
```

O `performance.measure` cria uma faixa com o nome escolhido. O `finally` garante a marca mesmo se o trabalho falhar. Ela também funciona em produção, onde pode ser lida por código. Isso volta em [performance nos aparelhos dos usuários](/conceitos/performance-nos-aparelhos-dos-usuarios-no-react-native).

## O Profiler: quem foi desenhado

Grave no painel **Profiler** e clique em um componente. Ele mostra quantas vezes foi desenhado e quanto custou. Nas configurações do Profiler, ligue a opção que registra **por que** cada um foi desenhado.

Sem gravar nada, dá para ver ao vivo: no painel Components, abra a engrenagem e marque **Highlight updates when components render**. Cada componente redesenhado pisca no aparelho. Digite na busca da Feirinha: se a barra de abas pisca, há algo errado.

Componentes tratados pelo compilador aparecem com o selo **Memo ✨**.

## Medir pelo código

O React tem um componente que faz o mesmo sem a janela:

```tsx src/desempenho/medidor.tsx
import { Profiler, type ReactNode } from 'react';

type Props = { nome: string; aoMedir: (nome: string, ms: number) => void; children: ReactNode };

export function Medidor({ nome, aoMedir, children }: Props) {
  return (
    <Profiler id={nome} onRender={(id, _fase, ms) => aoMedir(id, ms)}>
      {children}
    </Profiler>
  );
}
```

Ele chama `aoMedir` a cada desenho do que está dentro. É ótimo em teste. Em produção, o `Profiler` vem desligado.

## Limites

- A gravação roda em **desenvolvimento**. Use para descobrir **quem** demora mais que quem, e confirme o ganho em [modo de produção](/conceitos/medir-em-aparelho-fraco-e-em-modo-de-producao-no-react-native).
- Só o JavaScript aparece. Se todas as barras são finas e a tela engasga assim mesmo, o problema está do lado nativo. Vá para o [perfil nativo](/conceitos/perfil-nativo-com-android-studio-e-instruments-no-react-native).
- A versão completa do painel Network chega aos projetos Expo no SDK 59, segundo a documentação. No SDK 58, não conte com tudo.

> [!sim] Uma mudança, uma gravação
>
> Grave antes. Mude **uma** coisa. Grave de novo, com o mesmo gesto. Com três mudanças juntas, você não sabe qual ajudou, nem qual atrapalhou.

> [!atencao] Medir também custa
>
> Gravar deixa tudo mais lento. Compare gravação com gravação, e nunca uma gravação com o uso normal.
