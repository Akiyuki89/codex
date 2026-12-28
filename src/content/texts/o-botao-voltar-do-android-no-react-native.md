> [!definicao]
>
> Todo Android tem um **voltar**: um botão na barra de baixo ou um puxão da lateral da tela. Ele pertence ao **sistema**, e a pessoa espera que desfaça **o último passo**. No iPhone não há esse botão; há o arrasto da borda esquerda.

> [!analogia] As pegadas na areia
>
> Você anda pela praia e quer voltar. Basta seguir **as suas pegadas**, de trás para a frente. Se alguém apagou uma, você para sem entender. Se alguém pôs pegadas falsas, você volta para um lugar onde nunca esteve. O botão voltar segue pegadas. O seu trabalho é não apagar nem inventar nenhuma.

```animacao
pegadas-na-areia-rn
```

## O que ele faz sem você pedir

De cima para baixo, o primeiro que servir:

**Um toque no voltar**

```fluxo
O teclado está aberto? Fecha o teclado
Há um Modal? Chama o onRequestClose dele
Alguém escuta com o BackHandler? Essa função decide
Há uma tela embaixo na pilha? Volta para ela
Está em outra aba? Vai para a primeira aba
Está no começo? O aplicativo sai de cena
```

A quinta linha surpreende. Quem foi de Feira a Sacola e depois a Conta volta direto para **Feira**, e não para Sacola. É o costume do Android. Para seguir as pegadas exatas, o navegador de abas aceita `backBehavior="history"`.

## Não perder o que foi digitado

A pessoa escreveu uma avaliação de cinco linhas e esbarrou na lateral. O **`usePreventRemove`** segura a tela e chama a sua função:

```tsx src/app/avaliar.tsx
import { usePreventRemove, useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert, Pressable, Text, TextInput, View } from 'react-native';

export default function Avaliar() {
  const [texto, setTexto] = useState('');
  const router = useRouter();

  const soltar = usePreventRemove(texto !== '', ({ repeat }) => {
    Alert.alert('Descartar a avaliação?', 'O texto não foi enviado.', [
      { text: 'Continuar escrevendo', style: 'cancel' },
      {
        text: 'Descartar',
        style: 'destructive',
        onPress: () => {
          setTexto('');
          repeat();
        },
      },
    ]);
  });

  const enviar = () => {
    soltar();
    router.back();
  };

  return (
    <View>
      <TextInput accessibilityLabel="Sua avaliação" value={texto} onChangeText={setTexto} multiline />
      <Pressable role="button" onPress={enviar}>
        <Text>Enviar</Text>
      </Pressable>
    </View>
  );
}
```

- O primeiro parâmetro diz **quando** segurar: só com algo escrito.
- **`repeat()`** refaz a saída que foi barrada, seja qual for: botão, arrasto ou seta do cabeçalho.
- O hook devolve uma função que **solta** a trava. Depois de enviar, ninguém quer a pergunta.

Funciona no Android, no iPhone e na web. Chegou ao Expo Router no SDK 58.

## Fechar algo de dentro da tela

Um painel de busca que você abriu com um `useState` não é tela nem `Modal`. O sistema não sabe dele. Aqui entra o **`BackHandler`**:

```tsx com-busca.tsx
import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { BackHandler, Pressable, Text, TextInput, View } from 'react-native';

export function ComBusca() {
  const [buscando, setBuscando] = useState(false);

  useFocusEffect(
    useCallback(() => {
      if (!buscando) return;
      const escuta = BackHandler.addEventListener('hardwareBackPress', () => {
        setBuscando(false);
        return true;
      });
      return () => escuta.remove();
    }, [buscando]),
  );

  return (
    <View>
      {buscando ? (
        <TextInput accessibilityLabel="Buscar produto" autoFocus />
      ) : (
        <Pressable role="button" onPress={() => setBuscando(true)}>
          <Text>Buscar</Text>
        </Pressable>
      )}
    </View>
  );
}
```

- Devolver **`true`** quer dizer “eu cuidei disso”. Com `false`, a fila continua, e a tela volta.
- O **`useFocusEffect`** é importante: a tela de baixo continua montada, e sem ele o painel dela roubaria o voltar de outra tela.

> [!nao] “Toque de novo para sair”
>
> O aviso na tela inicial era moda. Hoje, o voltar só **esconde** o aplicativo, e a pessoa o reencontra onde estava. Deixe sair.

> [!nao] Prender a pessoa
>
> Interceptar o voltar para mostrar uma oferta é o caminho mais curto para uma nota ruim na loja.

> [!sim] Sempre um segundo jeito
>
> Um **×** ou uma seta na tela, para quem está no iPhone e para quem não percebe o gesto.

> [!atencao] A prévia ao puxar
>
> Nos Androids recentes, ao começar o gesto a pessoa **vê** a tela de trás encolhida e pode desistir. O nome é *predictive back*. No Expo, ela se liga com `android.predictiveBackGestureEnabled`, que vem desligada, e a pilha comum ainda não a desenha por inteiro. Ligue, teste cada `BackHandler` seu, e só então publique.
