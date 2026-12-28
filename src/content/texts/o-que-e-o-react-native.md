> [!definicao]
>
> O **React Native** é uma ferramenta para construir **aplicativos de celular** com [React](/conceitos/o-que-e-o-react). Você escreve a tela uma vez, em TypeScript, e ele a monta com as **peças nativas** (as do próprio sistema) do Android e do iPhone.

> [!analogia] O maestro que rege duas bandas
>
> De um lado do palco há uma banda de jazz. Do outro, uma de forró. O maestro segura **uma partitura só** e aponta: agora entra o sopro, agora para tudo. Cada banda obedece com **os seus instrumentos** e com o seu sotaque. O seu código é a partitura. O React Native é o maestro. Android e iPhone são as bandas.

```animacao
maestro-duas-bandas-rn
```

## Um aplicativo é diferente de um site

Um site mora em um endereço, e o navegador o desenha. Um **aplicativo** é um programa instalado no celular. Ele tem ícone, abre sem navegador, e o sistema decide quando ele pode usar a câmera, avisar a pessoa ou continuar rodando com a tela apagada.

O Android e o iOS (o sistema do iPhone) têm, cada um, a sua linguagem e as suas peças de tela. Fazer um aplicativo para os dois significava escrever **duas vezes**. É esse trabalho dobrado que o React Native evita.

## A primeira tela

Os exemplos desta trilha montam a **Feirinha**, um aplicativo para encomendar produtos na feira do bairro e retirar na barraca. Este é um pedacinho dela:

```tsx cartao-da-barraca.tsx
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';

export function CartaoDaBarraca() {
  const [caixas, setCaixas] = useState(0);

  return (
    <View>
      <Text>Barraca da Dona Cida</Text>
      <Text>Morangos na sacola: {caixas}</Text>
      <Pressable onPress={() => setCaixas(caixas + 1)}>
        <Text>Pôr uma caixa</Text>
      </Pressable>
    </View>
  );
}
```

- **`View`** é uma caixa que agrupa outras peças. **`Text`** mostra texto. **`Pressable`** é uma área que responde ao toque.
- **`useState`** guarda um valor que a tela mostra. É o mesmo do [React na web](/conceitos/use-state).
- Quando a pessoa toca, `setCaixas` troca o valor, e a tela acompanha sozinha.

Depois de dois toques, a segunda linha diz `Morangos na sacola: 2`.

## Peças de verdade

Não existe navegador escondido ali. Cada componente do React Native pede ao sistema que crie uma peça dele:

| Você escreve | No Android vira | No iPhone vira |
| --- | --- | --- |
| `View` | `ViewGroup` | `UIView` |
| `Text` | `TextView` | `UITextView` |
| `Image` | `ImageView` | `UIImageView` |
| `ScrollView` | `ScrollView` | `UIScrollView` |
| `TextInput` | `EditText` | `UITextField` |

Por isso a rolagem tem o balanço do iPhone no iPhone e o do Android no Android. O leitor de tela, que lê em voz alta para quem não enxerga, também entende essas peças.

## Quem é quem

| Nome | O que é |
| --- | --- |
| [React](/tecnologias/react) | A biblioteca que transforma dados em tela: componentes, props e estado |
| React Native | Leva o React para o celular e traz as peças básicas |
| [Expo](/conceitos/expo-ou-react-native-puro) | Um framework (conjunto de ferramentas) sobre o React Native: cria o projeto, dá acesso à câmera e afins, monta e publica |
| [Hermes](/conceitos/hermes-no-react-native) | O motor que executa o seu JavaScript dentro do celular |

O React Native nasceu no Facebook e foi aberto em 2015. Em 2026, passou, junto com o React, para a **React Foundation**, uma fundação independente.

## O que saber antes

[JavaScript](/tecnologias/javascript), um pouco de [TypeScript](/tecnologias/typescript) e o básico de React: [componentes e props](/conceitos/componentes-e-props), [estado](/conceitos/use-state) e [listas](/conceitos/listas-e-chaves). O que muda no celular é explicado do zero, e você não precisa ter feito um aplicativo antes.

> [!sim] Bom para
>
> Aplicativos com telas, listas, formulários, câmera, avisos e login, que precisam sair no Android e no iPhone, feitos por um time que já conhece React.

> [!nao] Pense duas vezes
>
> Jogos em 3D, ou um aplicativo que vive de um recurso muito específico de um sistema só. Há uma página sobre [quando não usar](/conceitos/quando-nao-usar-react-native).

> [!atencao] Duas versões para olhar
>
> O React Native tem a sua versão, e o Expo tem a dele, chamada **SDK**. Cada SDK traz uma versão certa do React Native: o 58 traz a 0.88. Já existe a 0.89, que chega ao Expo no SDK 59. Siga a que o Expo escolheu, em vez de atualizar o React Native por conta própria.
