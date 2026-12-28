> [!definicao]
>
> Há dois jeitos de conseguir uma foto. O **`expo-image-picker`** abre a galeria ou a câmera **do sistema** e devolve o resultado. O **`expo-camera`** põe a imagem da câmera **dentro da sua tela**, com os seus botões.

> [!analogia] O álbum emprestado da avó
>
> Para mostrar uma foto antiga, há dois jeitos. Você pede **o álbum inteiro** da avó, leva para casa e escolhe com calma: ela vai ficar aflita. Ou senta ao lado, e **ela** folheia, tira uma e lhe entrega. Você só viu aquela. O seletor é a avó com o álbum no colo. Quase sempre é tudo de que você precisa.

```animacao
album-da-avo-rn
```

## Escolher ou tirar

```bash
npx expo install expo-image-picker expo-image-manipulator
```

```ts src/pegar-foto.ts
import * as ImagePicker from 'expo-image-picker';

export async function escolherDaGaleria() {
  const resultado = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 1 });
  return resultado.canceled ? null : (resultado.assets[0] ?? null);
}

export async function tirarAgora() {
  const { granted } = await ImagePicker.requestCameraPermissionsAsync();
  if (!granted) return null;

  const resultado = await ImagePicker.launchCameraAsync({ mediaTypes: ['images'], quality: 1 });
  return resultado.canceled ? null : (resultado.assets[0] ?? null);
}
```

- A **galeria** não pede [permissão](/conceitos/permissoes-no-react-native): quem escolhe é a pessoa, em uma tela do sistema, e o aplicativo só recebe aquela foto.
- A **câmera** pede.
- **`canceled`** não é erro. A pessoa desistiu, e está tudo bem.

## Diminuir antes de enviar

Uma foto de celular tem 12 milhões de pontos e uns 4 MB. A Feirinha mostra em 400 pontos de largura. Enviar o original gasta os dados da Dona Cida e faz ela esperar no 4G da feira.

```ts src/preparar-foto.ts
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';

export function caber(largura: number, altura: number, lado = 1600) {
  if (Math.max(largura, altura) <= lado) return null;
  return largura >= altura ? { width: lado } : { height: lado };
}

export async function prepararFoto(foto: { uri: string; width: number; height: number }) {
  const obra = ImageManipulator.manipulate(foto.uri);
  const tamanho = caber(foto.width, foto.height);
  if (tamanho) obra.resize(tamanho);

  const pronta = await obra.renderAsync();
  return pronta.saveAsync({ format: SaveFormat.JPEG, compress: 0.8 });
}
```

- Só o **lado maior** é informado, e o outro acompanha. A foto não estica.
- Gravar de novo como JPEG resolve mais duas coisas. O iPhone tira fotos em **HEIC**, que muito navegador não abre. E a foto original guarda, escondido, o **lugar** onde foi tirada.

> [!nao] Confiar nisso para a privacidade
>
> Remova os dados de localização **também no servidor**. Um aplicativo adulterado envia o que quiser.

## A câmera dentro da sua tela

Um botão redondo, uma moldura para o documento, uma sequência de fotos. Aí a câmera é sua:

```tsx fotografar.tsx
import { CameraView } from 'expo-camera';
import { useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

export function Fotografar({ aoTirar }: { aoTirar: (uri: string) => void }) {
  const camera = useRef<CameraView>(null);
  const [pronta, setPronta] = useState(false);
  const [tirando, setTirando] = useState(false);

  const tirar = async () => {
    setTirando(true);
    try {
      const foto = await camera.current?.takePictureAsync({ quality: 0.8 });
      if (foto) aoTirar(foto.uri);
    } finally {
      setTirando(false);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: '#000' }}>
      <CameraView ref={camera} style={StyleSheet.absoluteFill} facing="back" onCameraReady={() => setPronta(true)} />
      <Pressable role="button" disabled={!pronta || tirando} onPress={tirar} style={estilos.botao}>
        <Text>Fotografar</Text>
      </Pressable>
    </View>
  );
}

const estilos = StyleSheet.create({
  botao: { position: 'absolute', bottom: 40, alignSelf: 'center', padding: 20, borderRadius: 40, backgroundColor: '#fff' },
});
```

Fotografar antes do **`onCameraReady`** falha. O botão desligado até lá evita isso, e o `tirando` evita dois disparos.

A tela da [pilha](/conceitos/pilha-abas-e-gaveta-no-react-native) continua montada por baixo, e a câmera, **ligada**. Tire o `CameraView` da árvore quando a tela perder o foco, ou passe `active={false}` no iPhone. Câmera ligada à toa esquenta o celular.

Para papel, há um atalho: `CameraView.scanDocumentAsync()` abre o leitor de documentos do sistema, que acha as bordas e endireita a folha.

## Onde a foto fica

O endereço que você recebe aponta para uma pasta **temporária**, que o sistema limpa quando quer. Se a foto vai esperar na [fila de envio](/conceitos/fila-de-acoes-pendentes-no-react-native), copie para uma pasta sua. Está em [arquivos e compartilhamento](/conceitos/arquivos-e-compartilhamento-no-react-native).

E para **salvar na galeria** da pessoa, a biblioteca é outra, a `expo-media-library`, com a permissão dela.

> [!sim] Seletor do sistema
>
> Foto de perfil, anexo, foto do produto. É a maioria dos casos.

> [!sim] `CameraView`
>
> Ler código, guiar o enquadramento, tirar várias em seguida.

> [!atencao] O Android que esquece a foto
>
> A câmera do sistema é outro aplicativo. Em um celular com pouca memória, o Android **encerra o seu** enquanto a pessoa fotografa. Ela volta, e a foto não está lá. Na abertura da tela, chame `ImagePicker.getPendingResultAsync()`: ele devolve o que ficou perdido. Veja acontecer com “Não manter atividades” ligado.
