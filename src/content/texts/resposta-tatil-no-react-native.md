> [!definicao]
>
> A **resposta tátil** é um toque curto que o celular dá na sua mão. Não é o tremor longo de uma ligação: é um **estalo**, de poucos milissegundos. O **`expo-haptics`** pede esse estalo ao sistema.

> [!analogia] O clique da caneta
>
> Aperte uma caneta de botão. Ela faz **clique**, e o dedo sabe, sem olhar, que a ponta saiu. Uma caneta sem clique funciona igual, mas você **confere**. Agora imagine uma que clica o tempo todo, a cada letra: em um minuto, ela vai para o lixo.

```animacao
clique-da-caneta-rn
```

## As três famílias

```bash
npx expo install expo-haptics
```

| Função | Sensação | Use em |
| --- | --- | --- |
| `selectionAsync()` | Um tique leve | Trocar de opção, passar por uma data |
| `impactAsync(estilo)` | Uma batida: `Light`, `Medium`, `Heavy`, `Soft`, `Rigid` | Encaixar um item, chegar ao limite |
| `notificationAsync(tipo)` | Um padrão: `Success`, `Warning`, `Error` | O **resultado** de uma ação |

Respeite o sentido. O padrão de erro é reconhecido pela mão, porque o sistema usa o mesmo. Um “sucesso” em cada botão tira o valor dele.

## Um lugar só

Em vez de espalhar chamadas, dê nomes do **seu** aplicativo:

```ts src/toque.ts
import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';

const { AndroidHaptics: Android, ImpactFeedbackStyle: Impacto, NotificationFeedbackType: Aviso } = Haptics;

const pedir = (noAndroid: Haptics.AndroidHaptics, noIphone: () => Promise<void>) => () => {
  const pedido = Platform.OS === 'android' ? Haptics.performAndroidHapticsAsync(noAndroid) : noIphone();
  pedido.catch(() => {});
};

export const toque = {
  escolheu: pedir(Android.Segment_Tick, () => Haptics.selectionAsync()),
  encaixou: pedir(Android.Gesture_End, () => Haptics.impactAsync(Impacto.Light)),
  deuCerto: pedir(Android.Confirm, () => Haptics.notificationAsync(Aviso.Success)),
  recusou: pedir(Android.Reject, () => Haptics.notificationAsync(Aviso.Error)),
};
```

No Android, o **`performAndroidHapticsAsync`** usa os toques **do sistema**, que cada fabricante afinou para o motor dele. Não pede a permissão de vibrar e respeita a configuração da pessoa. As outras funções, lá, imitam o efeito com o vibrador, e em aparelho barato saem como um **zumbido**.

O `catch` vazio é de propósito. Se o toque falhar, nada importante se perdeu, e ninguém deve ver um erro.

## Na hora exata

```tsx quantidade.tsx
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { toque } from '@/toque';

export function Quantidade({ estoque }: { estoque: number }) {
  const [quantas, setQuantas] = useState(1);

  const mudar = (passo: number) => {
    const nova = quantas + passo;
    if (nova < 1 || nova > estoque) return toque.recusou();
    toque.escolheu();
    setQuantas(nova);
  };

  return (
    <View style={{ flexDirection: 'row', gap: 16, alignItems: 'center' }}>
      <Pressable role="button" aria-label="Menos um" onPress={() => mudar(-1)}>
        <Text>−</Text>
      </Pressable>
      <Text role="status">{quantas}</Text>
      <Pressable role="button" aria-label="Mais um" onPress={() => mudar(1)}>
        <Text>+</Text>
      </Pressable>
      {quantas === estoque && <Text>É tudo o que tem</Text>}
    </View>
  );
}
```

O toque sai **junto** da mudança. Cem milissegundos depois, a mão estranha e não liga uma coisa à outra. O “deu certo” do pagamento, por isso, vem quando o servidor **responde**, e não quando a pessoa aperta.

Repare que o limite também **aparece escrito**. A vibração reforça, e não informa sozinha.

## De dentro de um gesto

Um worklet não chama o `expo-haptics` direto. Use o `scheduleOnRN`, e só quando algo **vira**, como cruzar a linha de soltar, e não a cada movimento:

```tsx src/use-toque-ao-cruzar.ts
import { useAnimatedReaction, type SharedValue } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { toque } from './toque';

export function useToqueAoCruzar(posicao: SharedValue<number>, linha: number) {
  useAnimatedReaction(
    () => posicao.get() > linha,
    (passou, antes) => {
      if (antes !== null && passou !== antes) scheduleOnRN(toque.encaixou);
    },
  );
}
```

O `antes !== null` evita um toque na abertura da tela, quando ainda não houve movimento nenhum.

## Quando não se sente nada

No iPhone, o sistema se cala com pouca bateria, com a câmera aberta, com o ditado ligado ou se a pessoa desativou. Tablets quase nunca têm o motor. O **simulador** também não: só dá para avaliar com o aparelho na mão.

> [!nao] Em toda rolagem, em todo botão
>
> O sistema já responde em alguns controles, como o `Switch` do iPhone. Somar o seu dá dois toques.

> [!sim] Nas ações com peso
>
> Encaixar, confirmar, apagar, chegar ao fim. Umas poucas por tela.

> [!atencao] Desligue e use de novo
>
> Desative a vibração no celular e passe pelo fluxo inteiro. Se em algum ponto você ficou sem saber o que aconteceu, falta algo **na tela**. Para algumas pessoas a vibração incomoda ou dói: ofereça desligar no seu aplicativo também.
