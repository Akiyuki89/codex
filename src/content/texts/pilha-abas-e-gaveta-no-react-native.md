> [!definicao]
>
> Há três arrumações de telas. Na **pilha** (*stack*), uma tela entra por cima da outra. Nas **abas** (*tabs*), as telas ficam lado a lado, e uma barra embaixo escolhe. Na **gaveta** (*drawer*), um menu desliza da lateral.

> [!analogia] Os cadernos sobre a escrivaninha
>
> Você tem **três cadernos** abertos na mesa: Português, Matemática e Ciências. Trocar de um para outro não fecha nenhum: Matemática continua na página do exercício 12. São as **abas**. Dentro de cada caderno, você vira **uma página por cima da outra**, e volta na ordem. É a **pilha**. O que você quase não usa fica na **gaveta**.

```animacao
cadernos-na-escrivaninha-rn
```

## A pilha

É o padrão. Tocou na barraca, a tela dela entra pela direita no iPhone, com título e seta de voltar prontos:

```tsx src/app/_layout.tsx
import { Stack } from 'expo-router';

export default function Moldura() {
  return (
    <Stack screenOptions={{ headerTintColor: '#2f7d4f' }}>
      <Stack.Screen name="(abas)" options={{ headerShown: false }} />
      <Stack.Screen name="barraca/[id]" options={{ title: 'Barraca' }} />
    </Stack>
  );
}
```

`screenOptions` vale para todas; `options`, para uma. A própria tela também pode mudar o seu título quando o dado chega:

```tsx src/app/barraca/[id].tsx
import { Stack } from 'expo-router';
import { Text, View } from 'react-native';

export default function Barraca() {
  const barraca = { nome: 'Dona Cida' };

  return (
    <View>
      <Stack.Screen options={{ title: barraca.nome }} />
      <Text>Produtos da {barraca.nome}</Text>
    </View>
  );
}
```

## As abas

```tsx src/app/(abas)/_layout.tsx
import { NativeTabs } from 'expo-router/native-tabs';

export default function Abas() {
  return (
    <NativeTabs>
      <NativeTabs.Trigger name="index">
        <NativeTabs.Trigger.Label>Feira</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="storefront" md="storefront" />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="sacola">
        <NativeTabs.Trigger.Label>Sacola</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="bag" md="shopping_bag" />
        <NativeTabs.Trigger.Badge>3</NativeTabs.Trigger.Badge>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="conta">
        <NativeTabs.Trigger.Label>Conta</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="person" md="person" />
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
```

O **`NativeTabs`** usa a barra **do próprio sistema**: o vidro do iPhone novo, o desenho do Android. `sf` é o nome do ícone da Apple; `md`, o do Google. O número da sacola é o `Badge`.

Se a barra precisa de um desenho só seu, há o `Tabs`, do `expo-router`, feito em JavaScript.

> [!nao] Criar o arquivo e esperar a aba
>
> Só aparece o que está **declarado** no layout. Com `<Tabs />` vazio, a tela fica em branco, e o terminal avisa: `No screens are declared in ./(abas)/_layout.js, so the navigator renders nothing`. Textos antigos dizem o contrário: isso mudou no SDK 58.

## A gaveta

```tsx src/app/(gaveta)/_layout.tsx
import { Drawer } from 'expo-router/drawer';

export default function Gaveta() {
  return (
    <Drawer>
      <Drawer.Screen name="feiras" options={{ title: 'Outras feiras' }} />
      <Drawer.Screen name="ajuda" options={{ title: 'Ajuda' }} />
    </Drawer>
  );
}
```

O que está em uma gaveta **ninguém vê** até abrir. Serve para dez ou mais destinos pouco usados, e para tablet, onde ela pode ficar aberta. Para os três lugares principais, use abas.

## O que acontece com a tela que ficou

Esta é a maior diferença em relação a um site:

- **Empilhou** outra por cima? A de baixo **continua montada**, com o texto digitado e a rolagem no lugar.
- **Trocou de aba**? A aba anterior também continua. Com `NativeTabs`, **todas** nascem juntas, na abertura; com `Tabs`, cada uma nasce na primeira visita.
- **Voltou**? A tela de cima **some** e perde o estado.

O `useEffect` com lista vazia, portanto, roda **uma vez**, e não a cada visita. Em uma aba nativa, ele roda até **antes** da primeira. Para agir toda vez que a tela aparece:

```tsx src/app/(abas)/sacola.tsx
import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Text } from 'react-native';

export default function Sacola() {
  const [visitas, setVisitas] = useState(0);

  useFocusEffect(
    useCallback(() => {
      setVisitas((antes) => antes + 1);
      return () => {
        // a tela perdeu o foco: pare o vídeo, feche a câmera
      };
    }, []),
  );

  return <Text>Você abriu a sacola {visitas} vezes</Text>;
}
```

> [!sim] Abas para os destinos principais
>
> De três a cinco, com ícone **e** palavra. O polegar alcança, e a pessoa sempre sabe onde está.

> [!nao] Aba que é uma ação
>
> “Comprar” ou “Sair” na barra confundem: aba leva a um **lugar**. A ação é um botão dentro da tela.

> [!atencao] Barra de abas dentro ou fora?
>
> Ao abrir a barraca, a barra de abas deve sumir? Se sim, a tela fica **fora** do grupo `(abas)`, na pilha da raiz, como aqui. Se deve continuar visível, cada aba precisa da **sua** pilha, com um `_layout.tsx` dentro da pasta da aba. Decida cedo: mudar depois mexe em todos os endereços.
