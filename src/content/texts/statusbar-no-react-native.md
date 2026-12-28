> [!definicao]
>
> A **barra de status** é a faixa de cima, com hora, sinal e bateria. Ela pertence ao **sistema** e fica flutuando sobre o seu aplicativo. Você só escolhe a **cor das letrinhas** e se ela aparece.

> [!analogia] O relógio na testa da estação
>
> Toda estação tem um relógio no alto. A prefeitura cuida dele; você, dono da lanchonete, não mexe. Mas se pintar a parede atrás dele **de preto**, os ponteiros pretos somem, e a reclamação vem para você. A parede é sua. Combine a cor dela com os ponteiros.

```animacao
relogio-da-estacao-rn
```

## Usar

```tsx src/app/_layout.tsx
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

export default function Moldura() {
  return (
    <>
      <StatusBar style="auto" />
      <Stack />
    </>
  );
}
```

| `style` | Letras | Para |
| --- | --- | --- |
| `auto` | Escuras no tema claro, claras no escuro | Quase sempre |
| `light` | Claras | Fundo escuro ou foto |
| `dark` | Escuras | Fundo claro |
| `inverted` | O contrário do `auto` | Topo com a cor oposta à do tema |

Cuidado com os nomes: `light` é a cor **da letra**, e não a do fundo.

## Uma tela diferente das outras

A tela da barraca tem uma foto escura no topo. Ponha outra `StatusBar` dentro dela:

```tsx src/app/barraca/[id].tsx
import { StatusBar } from 'expo-status-bar';
import { View } from 'react-native';

export default function Barraca() {
  return (
    <View style={{ flex: 1, backgroundColor: '#1c2b22' }}>
      <StatusBar style="light" />
    </View>
  );
}
```

Quando há várias, vale a **última que apareceu**. Ao voltar, a tela some, a `StatusBar` dela também, e a anterior volta a valer.

Em [abas](/conceitos/pilha-abas-e-gaveta-no-react-native), a tela que você deixou **não some**: continua montada atrás, com a barra dela. Nesse caso, mostre a peça só enquanto a tela está em foco, com o `useIsFocused` do `expo-router`.

## E a cor de fundo?

Tutoriais antigos usam `backgroundColor` e `translucent`. Essas props **foram removidas** do React Native na versão 0.87. Os aplicativos agora vão de borda a borda, e o que está atrás da hora é a **sua tela**. Quer uma faixa verde? Desenhe-a, com a altura da [borda segura](/conceitos/area-segura-e-as-bordas-da-tela-no-react-native):

```tsx faixa-do-topo.tsx
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export function FaixaDoTopo() {
  const { top } = useSafeAreaInsets();
  return <View style={{ height: top, backgroundColor: '#2f7d4f' }} />;
}
```

No Android, a faixa de baixo, com o gesto de voltar, tem o seu próprio pacote: `expo-navigation-bar`.

> [!nao] Esconder a barra para ganhar espaço
>
> A pessoa perde a hora e a bateria. Só vale em vídeo de tela cheia, jogo e câmera. Nesses casos, `hidden`.

> [!atencao] A primeira impressão vem antes do JavaScript
>
> Durante a splash, o seu componente ainda não existe. Para a cor certa desde o primeiro instante, configure o plugin `expo-status-bar` no `app.json` e monte o aplicativo de novo.
