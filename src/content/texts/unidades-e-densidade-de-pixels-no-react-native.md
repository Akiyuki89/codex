> [!definicao]
>
> Os números do estilo são **pontos** (*dp*, no Android), e não pixels. Um **pixel** é o quadradinho de luz da tela. A **densidade** diz quantos pixels cabem em um ponto. O sistema faz a conta para o seu botão ter o mesmo tamanho **na mão** de todo mundo.

> [!analogia] O mapa com escala
>
> No mapa, um centímetro vale um quilômetro. Em outro, mais detalhado, vale dez metros. A cidade é **a mesma**. Você diz “ande dois quilômetros” e não “ande dois centímetros de mapa”, porque isso dependeria do papel. O ponto é o quilômetro. O pixel é o centímetro do papel: cada tela tem a sua escala.

```animacao
mapa-com-escala-rn
```

## A conta

```text pixels = pontos × densidade
```

| Aparelho | Largura em pontos | Densidade | Pixels de verdade |
| --- | --- | --- | --- |
| iPhone de 390 pontos | 390 | 3 | 1.170 |
| Android comum | 411 | 2,625 | cerca de 1.080 |
| Tablet antigo | 800 | 1 | 800 |

Um botão de 48 pontos usa 144 pixels no primeiro, 126 no segundo e 48 no terceiro. Na mão, ele tem quase o mesmo tamanho nos três.

Por isso as medidas de referência são ditas em pontos: um alvo de toque tem pelo menos **44** no iPhone e **48** no Android, e um texto de leitura fica em torno de **16**.

## Ler a escala

```tsx escala.tsx
import { PixelRatio, Text, useWindowDimensions } from 'react-native';

export function Escala() {
  const { width, scale, fontScale } = useWindowDimensions();

  return (
    <Text>
      {width} pontos de largura, {PixelRatio.getPixelSizeForLayoutSize(width)} pixels. Densidade {scale}, letra {fontScale}×.
    </Text>
  );
}
```

O React Native **arredonda** as bordas de cada peça para o pixel mais próximo. É por isso que uma caixa de 97,5 pontos não fica com a beirada borrada.

## Onde isso aparece no dia a dia

**Fotos.** Uma miniatura de 64 pontos precisa de **192 pixels** em uma tela de densidade 3. Com 64, ela borra; com 4.000, gasta internet e memória à toa. Peça ao servidor o tamanho certo:

```ts endereco-da-foto.ts
import { PixelRatio } from 'react-native';

export function enderecoDaFoto(caminho: string, pontos: number) {
  const pixels = PixelRatio.getPixelSizeForLayoutSize(pontos);
  return `https://fotos.feirinha.example/${caminho}?largura=${pixels}`;
}
```

Para imagens **dentro** do projeto, basta guardar três versões, `logo.png`, `logo@2x.png` e `logo@3x.png`, e pedir `require('./logo.png')`. O sistema escolhe.

**Linhas finas.** Uma borda de 1 ponto tem 3 pixels em uma tela boa e parece grossa. `StyleSheet.hairlineWidth` dá a mais fina que aparece.

**Porcentagem.** `width: '50%'` é metade **do pai**, e não da tela.

## O texto tem uma escala a mais

A pessoa pode aumentar a letra nas configurações do celular. O `fontSize: 16` dela pode virar 24. O React Native obedece, e isso é bom: é [acessibilidade](/conceitos/acessibilidade-no-react-native) de graça.

> [!nao] Prender a altura do que tem texto
>
> Um botão com `height: 44` corta a letra grande ao meio. Use `minHeight: 44` com um recheio, e ele cresce.

> [!nao] Desligar o aumento
>
> `allowFontScaling={false}` resolve o seu layout e tira o aplicativo de quem não enxerga bem. Se um número gigante quebra tudo, limite com `maxFontSizeMultiplier={1.6}`.

## Quando um texto vira medida

O `style` só entende número, porcentagem e `'auto'`. O TypeScript aceita qualquer texto ali, e o erro passa em silêncio:

```tsx recheio.tsx
import { View } from 'react-native';

export const Errado = () => <View style={{ padding: '16px' }} />;
export const Certo = () => <View style={{ padding: 16 }} />;
```

O primeiro **compila** e, no celular, não tem recheio nenhum. O motor de layout não entende `px` e ignora a linha. É um clássico de quem vem [da web](/conceitos/unidades-absolutas).

> [!atencao] Não invente a sua própria escala
>
> Há bibliotecas e funções que multiplicam todo tamanho pela largura da tela, para o desenho ficar “igual ao do Figma”. Em um tablet, a letra vira cartaz; em um celular pequeno, some. Quem tem tela maior quer ver **mais coisas**, e não as mesmas coisas maiores. Mantenha os pontos e mude o arranjo.
