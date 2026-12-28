> [!definicao]
>
> O **Redux** guarda o estado do aplicativo em **um lugar só**, e a única forma de mudá-lo é enviar uma **ação**, um objeto que conta o que aconteceu. O **Redux Toolkit** (RTK) é o jeito oficial e curto de escrevê-lo.

> [!analogia] O livro-caixa com recibos
>
> Dona Cida não mexe na gaveta de dinheiro sem escrever no **livro**: “14h10, entrou 12, tomate”. No fim do dia, se faltam 5 reais, ela lê as linhas e acha **onde**. Dá trabalho escrever cada uma. Em uma barraca com um só vendedor, talvez não valha. Com oito vendedores na mesma gaveta, ninguém trabalha sem o livro.

```animacao
livro-caixa-rn
```

Ação, reducer e store estão explicados na trilha de React, a partir da [introdução ao Redux](/conceitos/introducao-ao-redux). Aqui está a montagem no aplicativo.

## Montar

```bash
npm install @reduxjs/toolkit react-redux
```

```ts src/loja/sacola.ts
import { createSelector, createSlice, type PayloadAction } from '@reduxjs/toolkit';

type EstadoDaSacola = { itens: Record<string, number>; cupom: string | null };
const inicio: EstadoDaSacola = { itens: {}, cupom: null };

const sacola = createSlice({
  name: 'sacola',
  initialState: inicio,
  reducers: {
    produtoPosto(estado, { payload: id }: PayloadAction<string>) {
      estado.itens[id] = (estado.itens[id] ?? 0) + 1;
    },
    produtoTirado(estado, { payload: id }: PayloadAction<string>) {
      delete estado.itens[id];
    },
    cupomAplicado(estado, { payload }: PayloadAction<string>) {
      estado.cupom = payload;
    },
    saiuDaConta: () => inicio,
  },
  selectors: {
    quantos: createSelector(
      (estado: EstadoDaSacola) => estado.itens,
      (itens) => Object.values(itens).reduce((soma, n) => soma + n, 0),
    ),
  },
});

export const { produtoPosto, produtoTirado, cupomAplicado, saiuDaConta } = sacola.actions;
export const { quantos } = sacola.selectors;
export default sacola.reducer;
```

```ts src/loja/index.ts
import { configureStore } from '@reduxjs/toolkit';
import { useDispatch, useSelector } from 'react-redux';
import sacola from '@/loja/sacola';

export const criarLoja = () => configureStore({ reducer: { sacola } });
export const loja = criarLoja();

export type Estado = ReturnType<typeof loja.getState>;
export const useAvisar = useDispatch.withTypes<typeof loja.dispatch>();
export const useLer = useSelector.withTypes<Estado>();
```

Os nomes das ações contam o **passado**: `produtoPosto`, e não `porProduto`. É uma linha de livro-caixa, e não uma ordem.

Diferente do Zustand, aqui há um provider, no layout raiz:

```tsx src/app/_layout.tsx
import { Stack } from 'expo-router';
import { Provider } from 'react-redux';
import { loja } from '@/loja';

export default function Raiz() {
  return (
    <Provider store={loja}>
      <Stack />
    </Provider>
  );
}
```

```tsx selo.tsx
import { Pressable, Text } from 'react-native';
import { useAvisar, useLer } from '@/loja';
import { produtoPosto, quantos } from '@/loja/sacola';

export function Selo() {
  const total = useLer(quantos);
  const avisar = useAvisar();

  return (
    <Pressable role="button" onPress={() => avisar(produtoPosto('tomate'))}>
      <Text>Sacola: {total}</Text>
    </Pressable>
  );
}
```

## Ler o livro

No navegador, as Redux DevTools são uma extensão. No celular, são um **plugin do Expo**:

```bash
npx expo install redux-devtools-expo-dev-plugin
```

```ts loja-com-devtools.ts
import devToolsEnhancer from 'redux-devtools-expo-dev-plugin';

configureStore({
  reducer: { sacola },
  devTools: false,
  enhancers: (padrao) => padrao().concat(devToolsEnhancer()),
});
```

Com o `npx expo start` aberto, **Shift + M** mostra a lista de ferramentas. A janela que abre traz cada ação, em ordem, e o estado depois dela:

```text Três toques e a saída da conta
sacola/produtoPosto    "tomate"    { itens: { tomate: 1 }, cupom: null }
sacola/produtoPosto    "tomate"    { itens: { tomate: 2 }, cupom: null }
sacola/cupomAplicado   "FEIRA10"   { itens: { tomate: 2 }, cupom: 'FEIRA10' }
sacola/saiuDaConta                 { itens: {}, cupom: null }
```

É a melhor razão para usar Redux: “como a tela chegou aqui?” tem resposta.

## RTK Query precisa de dois avisos

O [RTK Query](/conceitos/rtk-query) busca dados do servidor. Na web, ele atualiza quando a pessoa volta à aba ou a internet retorna, porque o **navegador** avisa. No celular, quem avisa é você:

```ts src/loja/avisos.ts
import NetInfo from '@react-native-community/netinfo';
import { setupListeners } from '@reduxjs/toolkit/query';
import { AppState } from 'react-native';

export function ligarAvisos(despachar: Parameters<typeof setupListeners>[0]) {
  return setupListeners(despachar, (enviar, { onFocus, onFocusLost, onOnline, onOffline }) => {
    const foco = AppState.addEventListener('change', (estado) => {
      enviar(estado === 'active' ? onFocus() : onFocusLost());
    });
    const rede = NetInfo.addEventListener(({ isConnected }) => {
      enviar(isConnected ? onOnline() : onOffline());
    });

    return () => {
      foco.remove();
      rede();
    };
  });
}
```

Chame `ligarAvisos(loja.dispatch)` uma vez, na raiz. Depois, ligue `refetchOnFocus` e `refetchOnReconnect` na sua API: por padrão, os dois vêm **desligados**.

## Redux, Zustand ou nenhum

| | Redux Toolkit | Zustand | Context |
| --- | --- | --- | --- |
| Código para começar | Mais | Pouco | Nenhuma instalação |
| Histórico de cada mudança | Sim | Com um middleware | Não |
| Um jeito só de fazer | Sim | Cada um faz o seu | Cada um faz o seu |
| Onde brilha | Muita gente, muitas regras | A maioria dos aplicativos | Tema, sessão |

> [!sim] O projeto já usa Redux
>
> Fique, e passe o código antigo para o Toolkit aos poucos.

> [!sim] Várias partes reagem ao mesmo acontecimento
>
> “Saiu da conta” limpa sacola, pedidos e rascunhos. Cada slice responde à mesma ação.

> [!nao] Usar porque “aplicativo grande precisa”
>
> Com o TanStack Query cuidando do servidor, sobra pouco estado. Veja quanto sobra antes de escolher.

> [!atencao] Para guardar no aparelho
>
> O `redux-persist` aparece em todo tutorial, e a última versão estável dele é de 2019. Para uma sacola, um *listener* que grave no `AsyncStorage` quando ela muda, e a leitura na abertura como `preloadedState`, resolvem em vinte linhas que você entende.
