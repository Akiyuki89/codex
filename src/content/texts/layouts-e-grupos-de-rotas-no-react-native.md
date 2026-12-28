> [!definicao]
>
> Um **layout** é o arquivo **`_layout.tsx`**: a moldura em volta das telas de uma pasta. Um **grupo** é uma pasta com o nome **entre parênteses**, que junta telas parecidas **sem** aparecer no endereço.

> [!analogia] O cabeçalho do jornal
>
> Todo dia mudam as notícias. O nome do jornal, a data e a linha embaixo **continuam** no mesmo lugar, e o caderno de esportes ainda tem uma faixa só dele. Ninguém redesenha isso a cada página. Dentro da redação há a “mesa de esportes” e a “mesa de economia”: elas organizam **quem trabalha**, e o leitor nem sabe que existem. São os grupos.

```animacao
cabecalho-do-jornal-rn
```

## As molduras da Feirinha

```arvore
src/app/
├── _layout.tsx  # moldura de tudo: provedores e pilha
├── (abas)/
│   ├── _layout.tsx  # moldura das abas
│   ├── index.tsx  # /
│   ├── sacola.tsx  # /sacola
│   └── conta.tsx  # /conta
├── (compra)/
│   ├── _layout.tsx  # moldura do pagamento, sem abas
│   ├── retirada.tsx  # /retirada
│   └── pagamento.tsx  # /pagamento
└── barraca/
    └── [id].tsx  # /barraca/7
```

O endereço da sacola é `/sacola`, e não `/(abas)/sacola`. Os parênteses são uma **anotação para o time**. Dá para mover uma tela de grupo sem quebrar nenhum link.

## O layout da raiz

É a primeira coisa sua que roda, e a última a sair de cena. Ali ficam os cuidados do aplicativo inteiro:

```tsx src/app/_layout.tsx
import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useColorScheme } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SacolaProvider } from '@/sacola';

export default function Raiz() {
  const escuro = useColorScheme() === 'dark';

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <ThemeProvider value={escuro ? DarkTheme : DefaultTheme}>
        <SacolaProvider>
          <StatusBar style="auto" />
          <Stack>
            <Stack.Screen name="(abas)" options={{ headerShown: false }} />
            <Stack.Screen name="(compra)" options={{ headerShown: false, presentation: 'modal' }} />
          </Stack>
        </SacolaProvider>
      </ThemeProvider>
    </GestureHandlerRootView>
  );
}
```

O **`SacolaProvider`** está **por fora** da pilha. Por isso a sacola é a mesma em todas as telas e não zera quando se navega:

```tsx src/sacola.tsx
import { createContext, use, useState, type ReactNode } from 'react';

type Sacola = { itens: string[]; por: (nome: string) => void };
const Contexto = createContext<Sacola | null>(null);

export function SacolaProvider({ children }: { children: ReactNode }) {
  const [itens, setItens] = useState<string[]>([]);
  return <Contexto value={{ itens, por: (nome) => setItens((antes) => [...antes, nome]) }}>{children}</Contexto>;
}

export function useSacola() {
  const sacola = use(Contexto);
  if (!sacola) throw new Error('useSacola precisa do SacolaProvider.');
  return sacola;
}
```

## Uma moldura só de uma parte

As duas telas da compra têm uma barra de progresso. Ela pertence ao layout do grupo:

```tsx src/app/(compra)/_layout.tsx
import { Slot, usePathname } from 'expo-router';
import { Text, View } from 'react-native';

const passos = ['/retirada', '/pagamento'];

export default function Compra() {
  const passo = passos.indexOf(usePathname()) + 1;

  return (
    <View style={{ flex: 1 }}>
      <Text>
        Passo {passo} de {passos.length}
      </Text>
      <Slot />
    </View>
  );
}
```

O **`Slot`** é o buraco onde a tela atual aparece, sem animação nem cabeçalho. Troque-o por `<Stack />` quando quiser a pilha.

Ao ir de `/retirada` para `/pagamento`, o layout **não é recriado**. O que ele guarda em `useState` atravessa os dois passos. É o lugar do rascunho da compra.

## O que mora em qual layout

| Coisa | Onde |
| --- | --- |
| Tema, dados do servidor, sessão, sacola | Raiz |
| Fontes e splash | Raiz |
| Barra de abas | `(abas)` |
| Rascunho de um processo com vários passos | O layout do grupo |
| Cor do cabeçalho de uma tela | Na própria tela |

> [!nao] Dois arquivos com o mesmo endereço
>
> `(abas)/index.tsx` e `(compra)/index.tsx` são **os dois** `/`, porque os grupos não contam. O Router não tem como saber qual você quer. Só um `index` pode ser a entrada.

> [!nao] Buscar dado de tela no layout da raiz
>
> Ele espera, e o aplicativo inteiro espera junto. A raiz carrega só o que **todas** as telas precisam antes de existir.

> [!atencao] O layout precisa entregar o navegador de primeira
>
> Um layout que devolve um `ActivityIndicator` enquanto confere o login **não tem pilha** ainda. Se nesse instante chega um link, não há para onde levar. Segure a splash e desenhe a pilha já no primeiro render útil, como no artigo de [rotas protegidas](/conceitos/rotas-protegidas-por-login-no-react-native).
