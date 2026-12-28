> [!definicao]
>
> O **Zustand** é uma biblioteca de estado em que você cria uma **store**: um objeto com valores e funções, fora de qualquer tela. As telas o leem por um hook. Não há provider para pôr no layout.

> [!analogia] A caixa-d'água do prédio
>
> Há **uma** caixa no alto, e cada apartamento tem o próprio cano. Quem abre a torneira da cozinha não faz correr água no banheiro do vizinho. Se o nível cai, só percebe quem está usando. Ninguém carrega balde de andar em andar. A store é a caixa. O seletor é o cano, e cada tela puxa só o que precisa.

```animacao
caixa-dagua-rn
```

O básico, com `create`, `set` e o seletor, está em [Zustand](/conceitos/zustand), na trilha de React. Tudo vale igual aqui. O que muda é **guardar** no aparelho.

## Uma sacola que sobrevive

```bash
npx expo install zustand @react-native-async-storage/async-storage
```

```ts src/sacola.ts
import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

type Sacola = {
  itens: Record<string, number>;
  por: (id: string) => void;
  tirar: (id: string) => void;
  esvaziar: () => void;
};

export const useSacola = create<Sacola>()(
  persist(
    (set) => ({
      itens: {},
      por: (id) => set(({ itens }) => ({ itens: { ...itens, [id]: (itens[id] ?? 0) + 1 } })),
      tirar: (id) => set(({ itens: { [id]: _, ...itens } }) => ({ itens })),
      esvaziar: () => set({ itens: {} }),
    }),
    {
      name: 'sacola',
      version: 1,
      storage: createJSONStorage(() => AsyncStorage),
      partialize: ({ itens }) => ({ itens }),
    },
  ),
);

export const quantosItens = ({ itens }: Sacola) => Object.values(itens).reduce((soma, n) => soma + n, 0);
```

- **`name`** é a chave no aparelho.
- **`storage`** diz **onde**. Na web o padrão é o `localStorage`, que não existe no celular. Sem esta linha, nada é guardado.
- **`partialize`** escolhe **o que** guardar. Só os itens, e não as funções.
- **`version`** identifica o formato. Vai ser útil daqui a seis meses.

Depois de pôr dois tomates, isto é o que fica no aparelho:

```json A chave sacola
{ "state": { "itens": { "tomate": 2 } }, "version": 1 }
```

## Ler pelo cano certo

```tsx cabecalho.tsx
import { Pressable, Text, View } from 'react-native';
import { quantosItens, useSacola } from '@/sacola';

export function Selo() {
  const quantos = useSacola(quantosItens);
  return <Text>Sacola: {quantos}</Text>;
}

export function BotaoPor({ id }: { id: string }) {
  const por = useSacola((sacola) => sacola.por);
  return (
    <Pressable role="button" onPress={() => por(id)}>
      <Text>Pôr na sacola</Text>
    </Pressable>
  );
}

export function Moldura() {
  return (
    <View>
      <Selo />
      <BotaoPor id="tomate" />
    </View>
  );
}
```

Tocar três vezes no botão renderiza o `Selo` três vezes e o `BotaoPor` **nenhuma**: a função que ele lê não mudou. É a vantagem sobre um contexto só.

## O instante em que a caixa está vazia

O `AsyncStorage` responde **depois**. Na abertura, a store começa vazia e, alguns milésimos depois, enche. O nome disso é **hidratação**. Para a tela, significa: por um instante, “sua sacola está vazia” é **mentira**.

```tsx tela-da-sacola.tsx
import { useEffect, useState } from 'react';
import { Text } from 'react-native';
import { quantosItens, useSacola } from '@/sacola';

function useSacolaPronta() {
  const [pronta, setPronta] = useState(() => useSacola.persist.hasHydrated());

  useEffect(() => {
    const soltar = useSacola.persist.onFinishHydration(() => setPronta(true));
    setPronta(useSacola.persist.hasHydrated());
    return soltar;
  }, []);

  return pronta;
}

export function TelaDaSacola() {
  const pronta = useSacolaPronta();
  const quantos = useSacola(quantosItens);

  if (!pronta) return null;
  return <Text>{quantos === 0 ? 'Sua sacola está vazia.' : `${quantos} itens`}</Text>;
}
```

Com o [MMKV](/conceitos/asyncstorage-e-mmkv-no-react-native), a leitura é imediata, e esse instante não existe.

## Quando o formato muda

A versão 2 do aplicativo passou a guardar `{ quantos, obs }` por item. Quem atualiza pela loja traz a sacola **antiga** no aparelho. Suba a `version` e converta:

```ts src/sacola-v2.ts
type Item = { quantos: number; obs: string };

export function converter(guardado: unknown, versao: number): { itens: Record<string, Item> } {
  if (versao === 1) {
    const { itens } = guardado as { itens: Record<string, number> };
    return {
      itens: Object.fromEntries(Object.entries(itens).map(([id, quantos]) => [id, { quantos, obs: '' }])),
    };
  }
  return guardado as { itens: Record<string, Item> };
}
```

Ela entra nas opções do `persist`: `version: 2, migrate: converter`. Sem `migrate`, o Zustand **descarta** o que era de outra versão e avisa no console. A pessoa perde a sacola.

## Fora das telas

`useSacola.getState().esvaziar()` funciona em qualquer arquivo: no cliente de API, em uma [notificação](/conceitos/notificacoes-locais-e-push-no-react-native), ao sair da conta. Dentro de um componente, use sempre o hook, ou a tela não fica sabendo da mudança.

> [!sim] Bom para o que é deste celular
>
> Sacola, preferências, filtros, a fila de envios.

> [!nao] Guardar a lista de produtos do servidor
>
> Ela envelhece, e a store não sabe. Veja [estado do servidor e estado da tela](/conceitos/estado-do-servidor-e-estado-da-tela-no-react-native).

> [!nao] Guardar o token no `persist`
>
> O `AsyncStorage` é um arquivo sem cifra. Segredo vai no [SecureStore](/conceitos/dados-sensiveis-com-securestore-no-react-native).

> [!atencao] Saiu da conta, limpe a caixa
>
> A store não tem tela e não desmonta nunca. No `sair()`, chame `esvaziar()`. O `clearStorage()` sozinho apaga o aparelho e deixa a memória cheia, e na próxima mudança tudo é gravado de novo.
