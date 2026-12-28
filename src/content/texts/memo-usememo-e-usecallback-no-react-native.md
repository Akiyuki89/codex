> [!definicao]
>
> **Memorizar** é guardar o resultado para não refazer o trabalho quando a pergunta é a mesma. O `memo` faz isso com o **desenho de um componente**, o `useMemo` com um **valor** e o `useCallback` com uma **função**.

> [!analogia] O lacre de conferido
>
> No depósito, cada caixa conferida ganha um **lacre** com os dados da nota. Chegou a mesma nota? O lacre bate, e ninguém abre a caixa. Mas se alguém **reimprime** a nota todo dia, com o mesmo conteúdo e outro número, o lacre nunca bate. A caixa é aberta sempre, e ainda se perdeu tempo lendo o lacre.

```animacao
lacre-rn
```

## O que é “a mesma” prop

O `memo` compara com a prop anterior. Texto e número são iguais quando têm o mesmo valor. Função e objeto são iguais só quando são **o mesmo**, e não quando se parecem:

```ts comparar.ts
const a = () => 1;
const b = () => 1;

Object.is('tomate', 'tomate'); // true
Object.is(a, b); // false: escritas iguais, mas são duas
Object.is(a, a); // true
```

Uma função escrita dentro do componente nasce de novo a cada desenho. É a nota reimpressa.

## O memo que não funciona

```tsx src/componentes/linha-de-produto.tsx
import { memo } from 'react';
import { Pressable, Text } from 'react-native';

type Props = { id: string; nome: string; favorito: boolean; aoTocar: (id: string) => void };

export const LinhaDeProduto = memo(function LinhaDeProduto({ id, nome, favorito, aoTocar }: Props) {
  return (
    <Pressable role="button" onPress={() => aoTocar(id)}>
      <Text>{favorito ? `★ ${nome}` : nome}</Text>
    </Pressable>
  );
});
```

```tsx src/componentes/lista-memo-furado.tsx
import { useState } from 'react';
import { View } from 'react-native';
import { LinhaDeProduto } from './linha-de-produto';

export function ListaMemoFurado({ nomes }: { nomes: string[] }) {
  const [favorito, setFavorito] = useState<string>();

  return (
    <View>
      {nomes.map((nome) => (
        <LinhaDeProduto
          key={nome}
          id={nome}
          nome={nome}
          favorito={nome === favorito}
          aoTocar={(id) => setFavorito(id)}
        />
      ))}
    </View>
  );
}
```

A cada desenho, `aoTocar` é outra função. O `memo` compara, vê diferença e desenha todas. O conserto é entregar sempre **a mesma** função:

```tsx src/componentes/lista-memo-certo.tsx
import { useCallback, useState } from 'react';
import { View } from 'react-native';
import { LinhaDeProduto } from './linha-de-produto';

export function ListaMemoCerto({ nomes }: { nomes: string[] }) {
  const [favorito, setFavorito] = useState<string>();
  const marcar = useCallback((id: string) => setFavorito(id), []);

  return (
    <View>
      {nomes.map((nome) => (
        <LinhaDeProduto
          key={nome}
          id={nome}
          nome={nome}
          favorito={nome === favorito}
          aoTocar={marcar}
        />
      ))}
    </View>
  );
}
```

O segundo argumento, `[]`, diz de que valores a função depende. Vazio quer dizer nenhum. A linha recebe o `id` e o devolve no toque: por isso uma função só serve a todas.

Com 50 produtos, um toque em um deles desenhou:

| Versão | Linhas desenhadas no toque |
| --- | --- |
| `memo` com função criada na hora | 50 |
| `memo` com `useCallback` | 1 |
| Função criada na hora, com o compilador ligado | 50 |

## O compilador

O **React Compiler** lê o seu código na compilação e acrescenta essas guardas. Nos projetos novos do Expo ele já vem ligado, em `app.json`:

```json app.json (trecho)
{
  "expo": {
    "experiments": { "reactCompiler": true }
  }
}
```

Com ele ligado, você escreve bem menos `useMemo` e `useCallback`. Como funciona e o que ele exige está em [React Compiler](/conceitos/react-compiler).

E por que a terceira linha da tabela não melhorou? O compilador guarda o **bloco inteiro** do `map`. Quando `favorito` muda, o bloco é refeito, e com ele as 50 funções. Dentro de um laço, ele não guarda item por item. Com a linha em `memo` e a função estável, o toque desenhou só a linha marcada. No toque seguinte, foram duas: a que ganhou a estrela e a que perdeu.

| Situação | O que fazer |
| --- | --- |
| Compilador ligado, código comum | Nada. Escreva direto |
| Linha de lista grande | `memo` na linha e função estável |
| Código que quebra as regras do React | O compilador pula o componente. Conserte a regra |
| Projeto sem compilador | `memo`, `useMemo` e `useCallback` onde a medida mandar |

## Onde o useMemo compensa

```tsx src/telas/mais-vendidos.tsx
import { useMemo } from 'react';
import { Text } from 'react-native';

export type Venda = { produto: string; quantidade: number };

export function MaisVendidos({ vendas }: { vendas: Venda[] }) {
  const nomes = useMemo(() => {
    const total = new Map<string, number>();
    for (const v of vendas) total.set(v.produto, (total.get(v.produto) ?? 0) + v.quantidade);
    return [...total].sort((a, b) => b[1] - a[1]).slice(0, 3).map(([produto]) => produto);
  }, [vendas]);

  return <Text>{nomes.join(', ')}</Text>;
}
```

Somar milhares de vendas a cada desenho é trabalho de verdade. Já guardar `preco * quantidade` custa mais do que refazer.

> [!nao] Enfeitar tudo com memo
>
> Cada guarda compara as props em todo desenho, e ocupa memória. Em componente barato que quase sempre muda, você paga a conferência **e** o desenho.

> [!atencao] É economia, não garantia
>
> O React pode jogar fora o que guardou e calcular de novo. O aplicativo tem de funcionar igual sem o `memo`. Se ele só funciona **com**, há um defeito escondido.
