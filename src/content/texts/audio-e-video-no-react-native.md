> [!definicao]
>
> O **`expo-audio`** toca e grava som. O **`expo-video`** mostra vídeo. Nos dois, existe um **tocador**, um objeto que carrega o arquivo, sabe a posição e obedece a `play` e `pause`. O antigo `expo-av` juntava os dois, e **saiu** do Expo.

> [!analogia] O toca-discos e a agulha
>
> O **disco** é o arquivo. O **toca-discos** gira. A **agulha** marca o ponto. Quando a música acaba, a agulha fica **parada no fim**: apertar o botão de novo não toca nada, até alguém levar a agulha ao começo. E há uma sala só. Se o vizinho já está ouvindo a música dele, ligar a sua no volume máximo é falta de educação.

```animacao
toca-discos-e-agulha-rn
```

## Tocar

```tsx ouvir-recado.tsx
import { useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';
import { Pressable, Text, View } from 'react-native';

const relogio = (segundos: number) =>
  `${Math.floor(segundos / 60)}:${String(Math.floor(segundos % 60)).padStart(2, '0')}`;

export function OuvirRecado({ endereco }: { endereco: string }) {
  const tocador = useAudioPlayer(endereco);
  const estado = useAudioPlayerStatus(tocador);

  const alternar = async () => {
    if (estado.playing) return tocador.pause();
    if (estado.didJustFinish || estado.currentTime >= estado.duration) await tocador.seekTo(0);
    tocador.play();
  };

  return (
    <View style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}>
      <Pressable
        role="button"
        aria-label={estado.playing ? 'Pausar recado' : 'Ouvir recado'}
        disabled={!estado.isLoaded}
        onPress={alternar}>
        <Text>{estado.playing ? 'Pausar' : 'Ouvir'}</Text>
      </Pressable>
      <Text>{`${relogio(estado.currentTime)} de ${relogio(estado.duration)}`}</Text>
    </View>
  );
}
```

- **`useAudioPlayer`** cria o tocador e o **desmonta** junto com o componente. Com o `createAudioPlayer`, fora de um componente, quem chama o `remove()` é você.
- **`useAudioPlayerStatus`** renderiza de novo a cada mudança de posição. Use no componente pequeno que mostra o tempo, e não na tela inteira.
- **`seekTo(0)`** é a agulha voltando ao começo.

## Conviver com os outros sons

O aparelho é um só. A pessoa ouve um podcast, abre a Feirinha, e um “plim” não pode calar o podcast:

```ts src/modo-de-audio.ts
import { setAudioModeAsync } from 'expo-audio';

export const soParaAvisos = () => setAudioModeAsync({ playsInSilentMode: false, interruptionMode: 'mixWithOthers' });

export const paraOuvirRecados = () => setAudioModeAsync({ playsInSilentMode: true, interruptionMode: 'duckOthers' });
```

| `interruptionMode` | A música da pessoa | Para |
| --- | --- | --- |
| `mixWithOthers` | Continua igual | Efeitos curtos |
| `duckOthers` | Abaixa e volta | Recado, instrução de caminho |
| `doNotMix` | Para | Tocador de música, aula |

O **`playsInSilentMode`** trata da chave lateral do iPhone. Um efeito respeita o silencioso. Um recado que a pessoa **pediu** para ouvir toca mesmo assim: se não tocar, ela acha que está quebrado.

## Gravar

```tsx gravar-recado.tsx
import {
  RecordingPresets,
  requestRecordingPermissionsAsync,
  setAudioModeAsync,
  useAudioRecorder,
  useAudioRecorderState,
} from 'expo-audio';
import { Pressable, Text } from 'react-native';

export function GravarRecado({ aoGravar }: { aoGravar: (uri: string) => void }) {
  const gravador = useAudioRecorder(RecordingPresets.HIGH_QUALITY);
  const { isRecording, durationMillis } = useAudioRecorderState(gravador);

  const comecar = async () => {
    const { granted } = await requestRecordingPermissionsAsync();
    if (!granted) return;
    await setAudioModeAsync({ allowsRecording: true, playsInSilentMode: true });
    await gravador.prepareToRecordAsync();
    gravador.record();
  };

  const parar = async () => {
    await gravador.stop();
    await setAudioModeAsync({ allowsRecording: false });
    if (gravador.uri) aoGravar(gravador.uri);
  };

  return (
    <Pressable role="button" onPress={isRecording ? parar : comecar}>
      <Text>{isRecording ? `Parar (${Math.floor(durationMillis / 1000)} s)` : 'Gravar recado'}</Text>
    </Pressable>
  );
}
```

Voltar o `allowsRecording` para `false` não é detalhe. No iPhone, enquanto ele está ligado, o som sai pelo **alto-falantezinho da orelha**, e a pessoa mal ouve.

O arquivo nasce na pasta temporária. Para guardar, [copie](/conceitos/arquivos-e-compartilhamento-no-react-native).

## Vídeo

```tsx video-da-receita.tsx
import { useVideoPlayer, VideoView } from 'expo-video';

export function VideoDaReceita({ endereco }: { endereco: string }) {
  const tocador = useVideoPlayer({ uri: endereco, useCaching: true }, (novo) => {
    novo.loop = true;
    novo.muted = true;
    novo.play();
  });

  return <VideoView player={tocador} style={{ width: '100%', aspectRatio: 16 / 9 }} contentFit="contain" nativeControls />;
}
```

- O tocador e a **`VideoView`** são separados de propósito: o vídeo pode começar a carregar **antes** de aparecer.
- Que começa sozinho, começa **mudo**.
- **`useCaching`** guarda no aparelho. Repetir não gasta dados de novo.
- Sirva em **HLS** (`.m3u8`) quando for longo. O arquivo vai em pedaços, e a qualidade acompanha a rede.

> [!nao] Um tocador por linha da lista
>
> Cada um segura memória e um decodificador do celular, que são poucos. Em um feed, use dois ou três e troque a fonte.

## Com o aplicativo fechado

Uma rádio, um podcast. O som precisa seguir com a tela apagada, e aí entram três peças: a opção do plugin, que já vem ligada para tocar; `shouldPlayInBackground: true` no modo de áudio, com `interruptionMode: 'doNotMix'`; e `setActiveForLockScreen(true, { title, artist })`, que põe os botões na tela de bloqueio. No Android, sem essa última, o sistema corta o som depois de uns minutos.

> [!nao] Ligar isso sem precisar
>
> A Apple pergunta por que o seu aplicativo toca com a tela fechada, e recusa quando não há motivo. Desligue no plugin.

> [!sim] Escute com o cabo e sem ele
>
> Ligação no meio, fone que desconecta, assistente de voz. O sistema pausa o seu som, e o botão precisa mostrar isso. Lendo do `estado`, ele mostra sozinho.

> [!atencao] Quem não ouve, quem não pode ouvir
>
> Muita gente vê vídeo mudo, no ônibus. Vídeo com fala leva **legenda**. Recado em áudio ganha uma transcrição. E nada importante pode existir só em som.
