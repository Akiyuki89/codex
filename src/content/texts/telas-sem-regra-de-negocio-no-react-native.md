> [!definicao]
>
> Uma **tela sem regra** é um componente que só faz duas coisas: **desenha** o estado que recebeu e **avisa** o que a pessoa tocou. O que decide fica no domínio. O que liga os dois é um **hook da tela**, que outras plataformas chamam de *view model*.

> [!analogia] O apresentador do telejornal
>
> O apresentador lê a notícia com clareza, no tom certo, olhando para a câmera. Ele **não apurou** a notícia. A redação investigou, conferiu e escreveu. Entre os dois há o **teleprompter**, com o texto já pronto para ser lido. Se o apresentador falta, outro assume, e a notícia é a mesma. O hook é o teleprompter.

```animacao
telejornal-rn
```

## Que perguntas a tela não deve fazer

```tsx nao-assim.tsx
{total >= 1000 && new Date().getHours() < 13 && !enviando && !erro && (
  <Botao titulo="Fechar" />
)}
```

Essa linha decide o mínimo da feira, o horário e o estado do envio. Ninguém acha essa regra procurando por “mínimo”.

## O estado, em um valor só

```ts src/encomendas/tela/usar-fechamento.ts
import { useState } from 'react';
import type { Barraca } from '../dominio/encomenda';
import { mensagem } from './mensagem';
import { useServicos } from '@/servicos';

export type EstadoDoFechamento =
  | { fase: 'arrumando' }
  | { fase: 'enviando' }
  | { fase: 'feita'; codigo: string }
  | { fase: 'recusada'; motivo: string };

export function useFechamento(barraca: Barraca) {
  const { fecharEncomenda } = useServicos();
  const [estado, setEstado] = useState<EstadoDoFechamento>({ fase: 'arrumando' });

  const fechar = async () => {
    if (estado.fase === 'enviando') return;
    setEstado({ fase: 'enviando' });
    const resposta = await fecharEncomenda(barraca);
    setEstado(
      resposta.ok
        ? { fase: 'feita', codigo: resposta.valor.id }
        : { fase: 'recusada', motivo: mensagem(resposta.erro) },
    );
  };

  return { estado, fechar };
}
```

Quatro situações com nome. Com três variáveis soltas (`enviando`, `erro`, `codigo`), seriam oito combinações, e metade delas não existe na vida real, como “enviando com erro”.

A função `mensagem` transforma o motivo em frase. Ela está em [erros como valores](/conceitos/erros-como-valores-no-react-native).

## A tela

```tsx src/encomendas/tela/tela-de-fechamento.tsx
import { Button, Text, View } from 'react-native';
import type { Barraca } from '../dominio/encomenda';
import { type EstadoDoFechamento, useFechamento } from './usar-fechamento';

type Props = { estado: EstadoDoFechamento; aoFechar: () => void };

export function Fechamento({ estado, aoFechar }: Props) {
  if (estado.fase === 'feita') return <Text accessibilityRole="header">Pronto! Código {estado.codigo}</Text>;

  const enviando = estado.fase === 'enviando';
  return (
    <View>
      {estado.fase === 'recusada' && <Text accessibilityRole="alert">{estado.motivo}</Text>}
      <Button title={enviando ? 'Enviando…' : 'Fechar encomenda'} disabled={enviando} onPress={aoFechar} />
    </View>
  );
}

export function TelaDeFechamento({ barraca }: { barraca: Barraca }) {
  const { estado, fechar } = useFechamento(barraca);
  return <Fechamento estado={estado} aoFechar={fechar} />;
}
```

São duas peças de propósito:

- **`Fechamento`** só recebe propriedades. Dá para desenhá-la em qualquer fase, escrevendo `estado={{ fase: 'recusada', motivo: '…' }}`.
- **`TelaDeFechamento`** liga o hook ao desenho. Uma linha cada.

## Ver todas as fases de uma vez

Como o desenho não depende de nada, uma tela de conferência mostra tudo lado a lado:

```tsx src/encomendas/tela/todas-as-fases.tsx
import { View } from 'react-native';
import { Fechamento } from './tela-de-fechamento';

export const TodasAsFases = () => (
  <View style={{ gap: 24, padding: 16 }}>
    <Fechamento estado={{ fase: 'arrumando' }} aoFechar={() => {}} />
    <Fechamento estado={{ fase: 'enviando' }} aoFechar={() => {}} />
    <Fechamento estado={{ fase: 'recusada', motivo: 'A barraca fechou às 13h.' }} aoFechar={() => {}} />
    <Fechamento estado={{ fase: 'feita', codigo: 'A7' }} aoFechar={() => {}} />
  </View>
);
```

Sem servidor, sem esperar o horário de fechar, sem desligar o Wi-Fi. É assim que se descobre que a frase de erro empurra o botão para fora da tela.

## O que é da tela e o que não é

| Pergunta | De quem é |
| --- | --- |
| O total passa do mínimo? | Domínio |
| O que fazer se o envio falhar? | Aplicação |
| O botão some ou fica cinza? | Tela |
| Como se escreve R$ 17,98? | Tela |
| O campo está aberto ou fechado? | Tela |

A última linha importa. Estado de interface (aba escolhida, campo aberto, posição da rolagem) **pode** e deve ficar no componente. “Tela sem regra” não é “tela sem `useState`”.

> [!nao] Um hook por tela sempre
>
> Tela que só mostra uma lista vinda do [TanStack Query](/conceitos/tanstack-query-no-react-native) já tem o seu hook pronto: é o `useQuery`.

> [!atencao] O hook não é o domínio
>
> É comum tirar a regra da tela e parar no hook. Melhorou a leitura, mas a regra continua presa ao React: outra tela não a reaproveita, e o teste precisa desenhar algo. Regra é função comum, em `dominio`.
