> [!definicao]
>
> **`Image`** mostra uma foto ou desenho. Há duas: a do próprio React Native e a do pacote **`expo-image`**, que faz mais coisas e é a que usamos na Feirinha. **Imagem de fundo** é uma caixa com a foto atrás e o conteúdo na frente.

> [!analogia] A foto no porta-retrato
>
> O porta-retrato é quadrado, e a foto é comprida. Você pode **cortar as pontas** para ela encher a moldura, ou deixá-la inteira e aceitar **uma faixa vazia** nos lados. O que não dá é esticar: a avó sai com a cara larga. A moldura tem tamanho antes de a foto chegar. No aplicativo, também.

```animacao
porta-retrato-rn
```

## Do projeto e da internet

```tsx fotos.tsx
import { Image } from 'expo-image';
import { StyleSheet, View } from 'react-native';

export function Fotos() {
  return (
    <View style={estilos.linha}>
      <Image
        source={require('@/assets/images/icon.png')}
        style={estilos.logo}
        alt="Logotipo da Feirinha"
      />
      <Image
        source="https://exemplo.com.br/fotos/morango.jpg"
        style={estilos.foto}
        contentFit="cover"
        transition={200}
        alt="Caixa de morangos maduros"
      />
    </View>
  );
}

const estilos = StyleSheet.create({
  linha: { flexDirection: 'row', gap: 12 },
  logo: { width: 48, height: 48 },
  foto: { width: 160, aspectRatio: 1, borderRadius: 12 },
});
```

- O **`require`** leva a foto **dentro** do aplicativo: aparece na hora e sem internet. O caminho tem de ser [um texto fixo](/conceitos/metro-o-empacotador-no-react-native).
- O **endereço** baixa a foto quando a tela abre.
- O **`alt`** descreve a foto para quem usa leitor de tela.

> [!nao] Foto da internet sem tamanho
>
> Ela não aparece, e não há erro nenhum. O sistema só saberia a medida depois de baixar, então reserva zero. Dê `width` e `height`, ou uma largura e um **`aspectRatio`** (a proporção entre largura e altura).

## Encher ou caber

| `contentFit` | O que acontece | Use em |
| --- | --- | --- |
| `cover` | Enche a moldura e corta o que passa | Foto de produto, rosto |
| `contain` | Aparece inteira, com sobra | Logotipo, comprovante |
| `fill` | Estica. Quase nunca é o que você quer | — |
| `none` | Tamanho original, sem ajuste | Ícone pequeno |

No `cover`, escolha o pedaço que fica com `contentPosition="top"`. Em foto de gente, isso salva as cabeças. No `Image` do React Native, a mesma ideia se chama `resizeMode`.

## Enquanto a foto não chega

Um retângulo vazio parece defeito. O **BlurHash** é um texto curto que descreve as cores principais da foto. O servidor o manda junto com o produto, e a tela mostra um borrão com aquelas cores na hora:

```tsx foto-do-produto.tsx
import { Image } from 'expo-image';

type Props = { url: string; borrao: string; nome: string };

export function FotoDoProduto({ url, borrao, nome }: Props) {
  return (
    <Image
      source={url}
      placeholder={{ blurhash: borrao }}
      contentFit="cover"
      transition={200}
      style={{ width: '100%', aspectRatio: 4 / 3 }}
      alt={nome}
    />
  );
}
```

## Qual Image?

| | `react-native` | `expo-image` |
| --- | --- | --- |
| Guardar no disco | Depende do sistema | Sim, e [você controla](/conceitos/cache-de-imagens-no-react-native) |
| Borrão de espera | Não | BlurHash e ThumbHash |
| Formatos | Os do sistema | Também SVG, AVIF e WebP animado |
| Reaproveitar em lista | — | `recyclingKey` |

> [!sim] Use o expo-image por padrão
>
> Ele já vem no projeto do Expo e funciona no Expo Go.

## Texto por cima da foto

O React Native tem um `ImageBackground` pronto, mas ele foi marcado como **obsoleto** na versão 0.87. O recomendado é montar a mesma coisa com uma `View`:

```tsx capa-da-barraca.tsx
import { Image } from 'expo-image';
import { StyleSheet, Text, View } from 'react-native';

export function CapaDaBarraca({ foto, nome }: { foto: string; nome: string }) {
  return (
    <View style={estilos.capa}>
      <Image source={foto} style={StyleSheet.absoluteFill} contentFit="cover" alt="" />
      <View style={[StyleSheet.absoluteFill, estilos.veu]} />
      <Text style={estilos.nome}>{nome}</Text>
    </View>
  );
}

const estilos = StyleSheet.create({
  capa: { height: 180, justifyContent: 'flex-end', padding: 16, borderRadius: 16, overflow: 'hidden' },
  veu: { backgroundColor: 'rgba(0, 0, 0, 0.35)' },
  nome: { color: 'white', fontSize: 24, fontWeight: '700' },
});
```

São três camadas, na ordem em que foram escritas: a foto, um **véu** escuro e o texto. O `absoluteFill` gruda uma peça nas quatro bordas da caixa. O véu não é enfeite: sem ele, a letra branca some quando a barraca manda uma foto clara. O `alt=""` diz ao leitor de tela que ali a foto é só decoração.

> [!nao] Baixar uma foto de 4.000 pontos para mostrar em 160
>
> Ela ocupa memória pelo tamanho **real**, e não pelo que aparece. Vinte delas numa lista derrubam um celular simples. Peça ao servidor [o tamanho certo](/conceitos/imagens-no-tamanho-certo-no-react-native).

> [!atencao] As três versões do mesmo desenho
>
> Para imagens do projeto, guarde `logo.png`, `logo@2x.png` e `logo@3x.png`, e escreva só `logo.png` no `require`. O sistema escolhe a versão que combina com a [densidade da tela](/conceitos/unidades-e-densidade-de-pixels-no-react-native). Sem as maiores, o logotipo fica borrado nos celulares bons.
