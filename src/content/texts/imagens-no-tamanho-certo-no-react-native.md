> [!definicao]
>
> Uma imagem tem **dois pesos**. O do **arquivo**, que viaja pela rede e vem comprimido. E o da **memória**, depois de aberta: cada ponto ocupa 4 bytes, não importa quanto o arquivo foi comprimido.

> [!analogia] O outdoor na carteira
>
> Você quer uma foto 3x4 para a carteira. Alguém manda um **outdoor** de rua, dobrado em um envelope fino. O envelope cabe na bolsa, e isso engana. Para ver a foto, é preciso **desdobrar** tudo na sala. Depois você encolhe até caber na carteira, e a sala já foi tomada.

```animacao
outdoor-rn
```

## A conta

```ts src/imagens/memoria.ts
export function memoriaEmMB(largura: number, altura: number): number {
  return (largura * altura * 4) / 1024 / 1024;
}
```

| Foto | Pontos | Memória |
| --- | --- | --- |
| Da câmera, 12 megapixels | 4032 × 3024 | 46,5 MB |
| Tela cheia | 1080 × 1080 | 4,4 MB |
| Miniatura de 80 pontos, densidade 3 | 240 × 240 | 0,2 MB |

Vinte fotos da câmera em uma lista pedem mais de 900 MB. Vinte miniaturas pedem 4,4. Os 4 bytes são vermelho, verde, azul e transparência, um para cada.

Isso também conta na loja. A partir de **fevereiro de 2027**, o Google Play acompanha a memória de imagens do aplicativo escondido: o limite publicado é de 200 MB em segundo plano.

## Quantos pontos pedir

A caixa no layout é medida em pontos lógicos. O aparelho tem mais pontos físicos do que isso, segundo a **densidade**. A explicação está em [unidades e densidade de pixels](/conceitos/unidades-e-densidade-de-pixels-no-react-native).

```ts src/imagens/endereco-da-foto.ts
import { PixelRatio } from 'react-native';

const LARGURAS = [160, 320, 640, 1080, 1600];

export function larguraIdeal(pontos: number, densidade = PixelRatio.get()): number {
  const fisicos = Math.ceil(pontos * densidade);
  return LARGURAS.find((l) => l >= fisicos) ?? LARGURAS.at(-1)!;
}

export function enderecoDaFoto(foto: string, pontos: number, densidade?: number): string {
  const url = new URL(foto);
  url.searchParams.set('w', String(larguraIdeal(pontos, densidade)));
  return url.toString();
}
```

Uma miniatura de 80 pontos em um aparelho de densidade 3 precisa de 240 físicos. A função pede 320, o próximo degrau.

Por que degraus, e não 240 exatos? Para que muitos aparelhos peçam **o mesmo arquivo**. O servidor prepara cinco versões, e não centenas, e o [cache](/conceitos/cache-de-imagens-no-react-native) acerta mais.

O parâmetro `w` é um exemplo. Cada serviço de imagens tem o seu nome. Se as suas fotos ficam em uma pasta comum, gere as versões no envio.

## Mostrar

```tsx src/componentes/miniatura.tsx
import { Image } from 'expo-image';
import { enderecoDaFoto } from '../imagens/endereco-da-foto';

const LADO = 80;

export function Miniatura({ foto, nome, id }: { foto: string; nome: string; id: string }) {
  return (
    <Image
      source={enderecoDaFoto(foto, LADO)}
      style={{ width: LADO, height: LADO, borderRadius: 8 }}
      contentFit="cover"
      recyclingKey={id}
      accessibilityLabel={nome}
    />
  );
}
```

- **`width` e `height`**: sem tamanho fixo, o layout pula quando a foto chega.
- **`contentFit="cover"`**: preenche a caixa e corta a sobra, sem achatar.
- **`recyclingKey`**: em lista que reaproveita linhas, impede que apareça a foto do item anterior.

O `expo-image` já reduz a foto para o tamanho da caixa ao abri-la: é o `allowDownscaling`, ligado de fábrica. A documentação avisa que isso **não acontece** com `contentFit` igual a `none` ou `fill`. E, mesmo reduzida na memória, a foto grande **viajou inteira** pela rede.

## Antes de enviar

A foto da câmera tem mais pontos do que alguém vai ver. Reduza no aparelho:

```ts src/imagens/preparar-para-envio.ts
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';

export async function prepararParaEnvio(uri: string): Promise<string> {
  const contexto = ImageManipulator.manipulate(uri).resize({ width: 1600 });
  const imagem = await contexto.renderAsync();
  const pronta = await imagem.saveAsync({ format: SaveFormat.JPEG, compress: 0.8 });
  return pronta.uri;
}
```

Com só a largura, a altura acompanha a proporção. Confira antes se a foto já é menor que 1600: aumentar não cria detalhe, só peso. Qual formato escolher está em [formatos de imagem](/conceitos/formatos-de-imagem).

## Ícones e desenhos

Ícone de uma cor é melhor como fonte ou SVG: um arquivo pequeno serve a qualquer tamanho. Foto, nunca. Veja [fontes e ícones](/conceitos/fontes-e-icones-no-react-native).

> [!sim] Avise o tamanho ao servidor desde o começo
>
> Peça na API que a foto venha com largura e altura. Com a proporção em mãos, você reserva a caixa certa antes de a imagem chegar.

> [!atencao] O arquivo leve engana
>
> Uma arte de fundo com poucas cores pode ter 100 KB e 6000 pontos de lado. Aberta, passa de 130 MB. Quem decide a memória são os **pontos**, e não os KB.
