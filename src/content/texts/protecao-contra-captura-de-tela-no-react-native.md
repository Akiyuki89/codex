> [!definicao]
>
> A **proteção contra captura** pede ao sistema que uma tela **não apareça** em fotos de tela, gravações e transmissões. No Android, também some da miniatura na lista de aplicativos abertos.

> [!analogia] A cortina do provador
>
> O provador tem **cortina**. Ela não existe porque a loja desconfia de você: existe porque, por alguns minutos, há algo que ninguém mais precisa ver. A cortina fica **no provador**, e não na loja inteira. E ela não segura quem está decidido a espiar. Só evita o olhar de quem passa.

```animacao
provador-rn
```

## Uma tela protegida

```tsx src/telas/codigo-de-retirada.tsx
import { usePreventScreenCapture } from 'expo-screen-capture';
import { Text, View } from 'react-native';

export function CodigoDeRetirada({ codigo }: { codigo: string }) {
  usePreventScreenCapture('codigo-de-retirada');

  return (
    <View>
      <Text role="heading">Mostre no balcão</Text>
      <Text accessibilityLabel={codigo.split('').join(' ')}>{codigo}</Text>
    </View>
  );
}
```

O hook liga a proteção quando a tela monta e desliga quando ela sai. O texto entre parênteses é um nome. Se duas partes do aplicativo pedirem proteção com nomes diferentes, uma não desliga a da outra.

Cuidado com a navegação em pilha: a tela de baixo **continua montada**. Se a pessoa abrir a ajuda por cima do código, a proteção segue ligada também na ajuda. Quando isso incomodar, ligue conforme o foco:

```tsx src/seguranca/use-tela-protegida.ts
import { useFocusEffect } from 'expo-router';
import * as ScreenCapture from 'expo-screen-capture';
import { useCallback } from 'react';

export function useTelaProtegida(nome: string): void {
  useFocusEffect(
    useCallback(() => {
      ScreenCapture.preventScreenCaptureAsync(nome);
      return () => {
        ScreenCapture.allowScreenCaptureAsync(nome);
      };
    }, [nome]),
  );
}
```

## O que cada sistema faz

| | Android | iPhone |
| --- | --- | --- |
| Foto da tela | Bloqueada | Bloqueada, do iOS 13 em diante |
| Gravação | Tela vazia | Bloqueada |
| Miniatura na lista de aplicativos | Vazia, junto com a proteção | Precisa de outro ajuste |

O ajuste do iPhone cobre o aplicativo com um desfoque quando ele perde o foco:

```tsx src/seguranca/desfocar-ao-sair.ts
import { disableAppSwitcherProtectionAsync, enableAppSwitcherProtectionAsync } from 'expo-screen-capture';
import { useEffect } from 'react';
import { Platform } from 'react-native';

export function useDesfocarAoSair(): void {
  useEffect(() => {
    if (Platform.OS !== 'ios') return;
    enableAppSwitcherProtectionAsync(0.8);
    return () => {
      disableAppSwitcherProtectionAsync();
    };
  }, []);
}
```

O número vai de 0, sem desfoque, a 1. É um bom ajuste para o aplicativo **inteiro** de um banco: não impede nada e protege quem mostra o celular a alguém.

## Saber que houve captura

```tsx src/telas/comprovante.tsx
import { useScreenshotListener } from 'expo-screen-capture';
import { useState } from 'react';
import { Text, View } from 'react-native';

export function Comprovante({ numero }: { numero: string }) {
  const [avisar, setAvisar] = useState(false);
  useScreenshotListener(() => setAvisar(true));

  return (
    <View>
      <Text>{`Pedido ${numero}`}</Text>
      {avisar ? <Text role="alert">A imagem mostra o número do pedido. Cuidado ao enviar.</Text> : null}
    </View>
  );
}
```

No Android 14 em diante, funciona sem permissão. Em versões anteriores, a detecção pede acesso às fotos da pessoa. O Google Play restringe essa permissão. **Não a peça só para isso.**

## Quando não usar

- **Comprovante, receita, ingresso.** A pessoa fotografa para se lembrar ou mandar a alguém. Bloquear cria um problema para ela.
- **O aplicativo inteiro.** O pedido de ajuda “olha o erro que apareceu” deixa de existir. E o suporte não consegue ver a tela em uma chamada.
- **Conteúdo público.** O mesmo texto está no site.

| Tela | Proteger? |
| --- | --- |
| Número completo do cartão, código de acesso | Sim |
| Documento ou exame | Sim |
| Lista de bancas, produto, sacola | Não |
| Comprovante de compra | Não. Avise |

Conferimos os tipos e a lógica em teste automatizado. O bloqueio em si é do sistema e só aparece em aparelho: **não foi testado**.

> [!sim] Esconda antes de bloquear
>
> Mostre `•••• 4242` e um botão “Ver número”, que pede a [biometria](/conceitos/biometria-no-react-native) e esconde de novo em alguns segundos. Isso protege também da pessoa ao lado, que nenhum bloqueio alcança.

> [!atencao] Outro celular resolve
>
> Quem quer mesmo registrar a tela aponta outra câmera. A proteção evita o **descuido** e o aplicativo espião. Não a venda como garantia.
