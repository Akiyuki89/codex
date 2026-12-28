> [!definicao]
>
> O **React Navigation** é uma biblioteca de navegação em que **você monta** o mapa das telas em código. É mais antiga do que o [Expo Router](/conceitos/expo-router) e funciona em qualquer projeto React Native, com ou sem Expo.

> [!analogia] O ferrorama montado peça a peça
>
> Um trem de brinquedo pode vir com o **trilho desenhado no tapete**: é só pôr o trem. Ou em uma caixa de peças: reta, curva, desvio, estação. Você encaixa tudo e decide cada ligação. Dá mais trabalho, e permite um circuito que o tapete não tem. O Expo Router é o tapete. O React Navigation é a caixa.

```animacao
ferrorama-rn
```

## Montar o circuito

```bash
npm install @react-navigation/native @react-navigation/native-stack
npx expo install react-native-screens react-native-safe-area-context
```

```tsx app.tsx
import { createStaticNavigation, useNavigation, type StaticScreenProps } from '@react-navigation/native';
import { createNativeStackNavigator, createNativeStackScreen } from '@react-navigation/native-stack';
import { Pressable, Text, View } from 'react-native';

function Inicio() {
  const navigation = useNavigation();

  return (
    <View>
      <Text>Feirinha</Text>
      <Pressable role="button" onPress={() => navigation.navigate('Barraca', { id: '7' })}>
        <Text>Barraca da Dona Cida</Text>
      </Pressable>
    </View>
  );
}

function Barraca({ route }: StaticScreenProps<{ id: string }>) {
  return <Text>Barraca {route.params.id}</Text>;
}

const Pilha = createNativeStackNavigator({
  screens: {
    Inicio,
    Barraca: createNativeStackScreen({
      screen: Barraca,
      options: ({ route }) => ({ title: `Barraca ${route.params.id}` }),
    }),
  },
});

type TipoDaPilha = typeof Pilha;

declare module '@react-navigation/core' {
  interface RootNavigator extends TipoDaPilha {}
}

const Navegacao = createStaticNavigation(Pilha);

export default function App() {
  return <Navegacao />;
}
```

- **`screens`** é o mapa. O nome à esquerda, `Barraca`, é como as outras telas a chamam.
- **`StaticScreenProps`** diz o que ela precisa receber. `navigate('Barraca')` sem o `id` não compila.
- O **`declare module`** apresenta a sua pilha à biblioteca. É ele que liga os tipos do `useNavigation`.
- **`createStaticNavigation`** transforma o mapa em um componente, que fica na raiz.

Este é o jeito **estático**, um objeto. Em projetos mais velhos, você verá o **dinâmico**, com `NavigationContainer`, `<Stack.Navigator>` e `<Stack.Screen name="…" component={…} />`. Os dois funcionam, e a ideia é a mesma.

## Os dois lado a lado

| | Expo Router | React Navigation |
| --- | --- | --- |
| Onde está o mapa | Nas pastas | Em um objeto |
| Como chamar uma tela | Pelo endereço: `/barraca/7` | Pelo nome: `'Barraca', { id: '7' }` |
| Link que abre de fora | Pronto | Você configura a lista de caminhos |
| Tipos | Gerados das pastas | Tirados do objeto |
| Site com o mesmo código | Sim | Com trabalho |
| Projeto sem Expo | Pede os módulos do Expo | Sim |

## Escolher

> [!sim] Projeto novo com Expo
>
> Use o Expo Router. Cada tela já tem endereço, e metade da configuração deixa de existir.

> [!sim] Projeto que já usa React Navigation
>
> Fique. Ele é mantido, e trocar de navegação mexe em todas as telas.

> [!sim] Telas de React Native [dentro de um aplicativo nativo](/conceitos/colocar-react-native-em-um-aplicativo-que-ja-existe)
>
> Um mapa em código, que você monta de vários jeitos, encaixa melhor.

> [!nao] Os dois juntos
>
> Desde o SDK 56, o Expo Router tem a sua própria navegação por dentro. Um `useNavigation` do React Navigation dentro de uma tela do Router não encontra navegador nenhum.

## O que vale para os dois

Pilha, abas e gaveta, tela que continua montada, foco, parâmetro curto: quase tudo o que está nesta parte da trilha se aplica. Muda o nome da função:

| Ideia | Expo Router | React Navigation |
| --- | --- | --- |
| Ir | `router.navigate('/sacola')` | `navigation.navigate('Sacola')` |
| Empilhar sempre | `router.push(…)` | `navigation.push(…)` |
| Trocar a atual | `router.replace(…)` | `navigation.replace(…)` |
| Voltar até uma | `router.dismissTo('/')` | `navigation.popTo('Inicio')` |
| Ler o parâmetro | `useLocalSearchParams()` | `route.params` |

> [!atencao] Um tutorial antigo engana
>
> Na versão 6, `navigate('Inicio')` **voltava** até o início se ele estivesse na pilha. Da 7 em diante, ele empilha outro, e quem volta é o `popTo`. Se o botão voltar do seu aplicativo passa por telas repetidas, procure um `navigate` que queria ser `popTo`.
