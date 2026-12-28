> [!definicao]
>
> Um **SVG** é uma imagem escrita como **instruções**: “vá até aqui, faça uma curva, pinte de verde”. O PNG guarda os pontos já pintados. Por isso o SVG fica nítido em qualquer tamanho. O Flutter **não** abre SVG por conta própria: é preciso um pacote.

> [!analogia] O desenho de ligar os pontos
>
> Na revista de passatempo não vem a figura. Vem a **receita**: ponto 1, ponto 2, ponto 3. Com a receita, você faz o barco em um guardanapo ou em um muro, e o traço sai limpo nos dois. A fotografia do barco, ampliada até o muro, vira um borrão. Só há um porém: com a receita, alguém tem de **desenhar**, toda vez.

```animacao
ligar-os-pontos-fl
```

## Mostrar um SVG

```bash
flutter pub add flutter_svg
```

```dart
import 'package:flutter_svg/flutter_svg.dart';
import 'package:material_ui/material_ui.dart';

class Logotipo extends StatelessWidget {
  const Logotipo({super.key});

  @override
  Widget build(BuildContext context) {
    return SvgPicture.asset(
      'assets/logo.svg',
      width: 48,
      height: 48,
      semanticsLabel: 'Sebinho',
      colorFilter: ColorFilter.mode(
        Theme.of(context).colorScheme.primary,
        BlendMode.srcIn,
      ),
    );
  }
}
```

- **`semanticsLabel`** é o que o leitor de tela fala.
- **`colorFilter`** pinta **tudo** de uma cor só, a do tema. Tire-o se o desenho for colorido.
- Dê sempre `width` e `height`. O arquivo precisa estar [no pubspec](/conceitos/fontes-imagens-e-recursos-no-flutter).

## Apareceu preto, ou não apareceu

O SVG nasceu para navegadores, e o pacote entende só uma parte dele. Quando não entende, **não quebra**: segue sem aquilo. Desenhamos o mesmo quadrado vermelho de quatro jeitos e lemos a cor do centro:

```text
fill="#f00" no traço   vermelho
style="fill:#f00"      vermelho
unhandled element <style/>; Picture key: Svg loader
bloco <style> e class  preto
arquivo cortado        nada
```

O terceiro caso é o mais comum: vários programas de desenho exportam assim por padrão. No terminal surge só um aviso, `unhandled element <style/>`. Procure, ao exportar, a opção de estilos como **atributos** (*presentation attributes*). E texto dentro do SVG deve ser convertido em **contornos** antes.

O aplicativo não avisa a pessoa. Por isso, olhe o desenho no Flutter antes de dar por pronto.

## Deixar o desenho pronto antes

O `flutter_svg` lê e interpreta o texto do arquivo **no celular**. O pacote **`vector_graphics`** faz essa parte na hora de montar o aplicativo:

```yaml pubspec.yaml
dependencies:
  vector_graphics: ^1.3.2

dev_dependencies:
  vector_graphics_compiler: ^1.3.10

flutter:
  assets:
    - path: assets/logo.svg
      transformers:
        - package: vector_graphics_compiler
```

```dart
const VectorGraphic(loader: AssetBytesLoader('assets/logo.svg'), width: 48)
```

O caminho no código continua com `.svg`, mas o conteúdo já foi convertido. O ganho é de **trabalho**, e não de tamanho: um logotipo nosso de 210 bytes virou 259. Vale em telas com dezenas de desenhos.

## Uma fonte só de ícones

Vinte símbolos de uma cor só cabem em um arquivo de **fonte**, em que cada “letra” é um desenho. É assim que o `Icons` do Material funciona. Um gerador, na internet ou na linha de comando, junta os SVG em um `.ttf`. Depois de declarar a fonte no `pubspec.yaml`:

```dart
import 'package:material_ui/material_ui.dart';

abstract final class IconesDoSebinho {
  static const _fonte = 'IconesDoSebinho';

  static const estante = IconData(0xe800, fontFamily: _fonte);
  static const marcador = IconData(0xe801, fontFamily: _fonte);
}

const exemplo = Icon(IconesDoSebinho.estante);
```

`0xe800` é a posição do desenho no arquivo, e o gerador informa qual é. A vantagem: cor e tamanho vêm do tema, como em qualquer [`Icon`](/conceitos/icones-e-imagens-da-rede-no-flutter).

Mantenha `const`. Na versão final, o Flutter joga fora da fonte os desenhos que ninguém usa. Com um `IconData` montado na hora, com número vindo de variável, ele não tem como saber, e a montagem **falha** com um aviso sobre isso.

## Qual usar?

| Caso | Use |
| --- | --- |
| Logotipo, ilustração simples e colorida | SVG |
| Conjunto de símbolos de uma cor | Fonte de ícones |
| Foto, ou ilustração cheia de sombras e texturas | PNG ou WebP, em [2.0x e 3.0x](/conceitos/fontes-imagens-e-recursos-no-flutter) |
| Desenho que muda com os dados | [CustomPaint](/conceitos/custompainter-no-flutter) |

> [!sim] Limpe antes de guardar
>
> Programas de desenho deixam no arquivo comentários, camadas escondidas e números com dez casas. O SVGO, ferramenta gratuita, tira tudo isso, e costuma encolher bastante o arquivo.

> [!nao] Ilustração enorme em SVG
>
> Um mapa com vinte mil traços é redesenhado traço por traço. Pode custar mais que uma foto. Acima de alguns milhares de pontos, compare com um PNG.

> [!atencao] SVG que vem da internet é texto de outra pessoa
>
> `SvgPicture.network` existe, mas um arquivo gigante ou malformado prende a tela ou não mostra nada. Aceite SVG só de um servidor seu. Para imagens enviadas por usuários, converta em PNG no servidor.
