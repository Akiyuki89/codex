> [!definicao]
>
> Uma figura **no tamanho certo** tem os pontos que a tela vai mostrar, e pouco mais. O arquivo pode ser leve e ainda assim pesar: para desenhar, o Flutter **abre** a figura inteira na memória, com 4 bytes por ponto. Uma foto de celular, com 12 milhões de pontos, ocupa quase 46 MB aberta, mesmo que apareça do tamanho de um selo.

> [!analogia] O pôster na carteira
>
> Você quer levar na carteira uma foto do time. Tem o **pôster** da parede em casa. Dá para dobrá-lo doze vezes até caber: a carteira engorda, não fecha, e na hora de mostrar ninguém vê direito. Ou dá para imprimir uma cópia **três por quatro**. Quem olha a carteira vê a mesma coisa. Agora pense em vinte pôsteres dobrados, um para cada jogador.

```animacao
poster-na-carteira-fl
```

## O estrago em números

A grade de novidades do Sebinho mostra doze capas pequenas. As fotos vieram do balcão, com 1.200 por 1.800 pontos cada. Eis a versão comum e a corrigida:

```dart capas.dart
import 'package:material_ui/material_ui.dart';

class GradeDeCapas extends StatelessWidget {
  const GradeDeCapas({super.key, required this.capas, required this.reduzir});

  final List<ImageProvider> capas;
  final bool reduzir;

  static const _largura = 100;

  @override
  Widget build(BuildContext context) => GridView.count(
    crossAxisCount: 3,
    childAspectRatio: 2 / 3,
    children: [
      for (final capa in capas)
        Image(
          image: reduzir
              ? ResizeImage(capa, width: _largura, useLogicalSize: true)
              : capa,
          fit: BoxFit.cover,
        ),
    ],
  );
}
```

O **`ResizeImage`** embrulha qualquer origem de figura e manda abrir na largura pedida. Medimos o que ficou na memória, em uma tela de densidade 3:

```text
12 arquivos: 125 KB
como vieram: 12 abertas, 98.9 MB na memória
reduzidas: 12 abertas, 6.2 MB na memória
```

Os arquivos são minúsculos porque as figuras de teste têm uma cor só, e isso ajuda a enxergar o ponto principal: **o peso do arquivo não diz nada sobre a memória**. A conta é largura × altura × 4 bytes. E as duas grades são iguais aos olhos.

Isso explica um defeito clássico: o aplicativo roda bem com três livros de exemplo e fecha sozinho no celular do cliente, na décima tela de capas.

## Como pedir

Nos construtores prontos, os nomes são outros, e a ideia é a mesma:

```dart capa_da_rede.dart
import 'package:flutter/widgets.dart';

class CapaDaRede extends StatelessWidget {
  const CapaDaRede(this.endereco, {super.key, required this.titulo});

  final String endereco;
  final String titulo;

  @override
  Widget build(BuildContext context) => Image.network(
    endereco,
    width: 100,
    height: 150,
    fit: BoxFit.cover,
    cacheWidth: 100,
    useLogicalCacheSize: true, // multiplica pela densidade da tela
    semanticLabel: 'Capa de $titulo',
  );
}
```

- **`width`** é o espaço que a figura ocupa na tela. **`cacheWidth`** é com quantos pontos ela é aberta.
- A **densidade** é quantos pontos de verdade há em cada ponto lógico. Em um celular de densidade 3, um espaço de 100 usa 300 pontos. Sem multiplicar, a capa sai **borrada**.
- O `useLogicalCacheSize` faz essa conta. Ele chegou no Flutter 3.50. Antes, escrevia-se `cacheWidth: (100 * MediaQuery.devicePixelRatioOf(context)).round()`, e muito código ainda está assim.

Informe **um lado só**. Com os dois, a figura é aberta exatamente naquele formato e pode sair amassada. Se precisa dos dois como limite, use `ResizeImage(..., policy: ResizeImagePolicy.fit)`, que respeita a proporção.

## Largura que depende da tela

Em uma grade, o tamanho da capa muda com o aparelho. Pergunte ao espaço, com o [`LayoutBuilder`](/conceitos/layoutbuilder-e-mediaquery-no-flutter), e **arredonde**:

```dart capa_flexivel.dart
import 'package:flutter/widgets.dart';

class CapaFlexivel extends StatelessWidget {
  const CapaFlexivel(this.imagem, {super.key});

  final ImageProvider imagem;

  /// De 50 em 50: girar o celular não obriga a abrir tudo de novo.
  static int degrau(double largura) => (largura / 50).ceil() * 50;

  @override
  Widget build(BuildContext context) => LayoutBuilder(
    builder: (context, espaco) => Image(
      image: ResizeImage(
        imagem,
        width: degrau(espaco.maxWidth),
        useLogicalSize: true,
      ),
      fit: BoxFit.cover,
    ),
  );
}
```

```text
98.0 -> 100
113.3 -> 150
120.0 -> 150
151.0 -> 200
```

A largura faz parte da **chave** com que o Flutter guarda a figura aberta. Se ela muda de 113,3 para 114, é outra chave, e a figura é aberta mais uma vez. Os degraus evitam isso.

## Achar as que passaram

O Flutter sabe apontar. No DevTools, **Highlight oversized images** inverte a figura exagerada. No código, a mesma coisa se liga assim, só em debug:

```dart
import 'package:flutter/widgets.dart';

void main() {
  debugInvertOversizedImages = true;
  runApp(const SizedBox());
}
```

A tolerância padrão é de 128 KB além do necessário. Quem prefere um **teste** que falha pode usar a `debugOnPaintImage`, que recebe o tamanho real e o tamanho na tela de cada figura pintada.

## Antes de chegar ao celular

Abrir reduzida resolve a memória. A figura ainda **viajou** inteira, gastando a internet da pessoa. O conserto completo é no servidor:

| Uso | Largura pedida |
| --- | --- |
| Capa na lista | 160 e 320 |
| Página do livro | 800 |
| Ampliar com os dedos | O original, só quando a pessoa ampliar |

Peça a variante no endereço, como `/capas/7?l=320`. Muitos serviços de imagem fazem isso sozinhos. E prefira **WebP**: o Flutter abre em todas as plataformas, e o arquivo costuma sair menor que o JPEG de mesma aparência.

Para figuras que vão **dentro** do pacote, o caminho são as [versões 2.0x e 3.0x](/conceitos/fontes-imagens-e-recursos-no-flutter).

## A prateleira das abertas

O Flutter guarda as figuras abertas para não repetir o trabalho: até 1.000 delas ou 100 MB. Com capas de 0,5 MB, cabem todas as que importam. Com capas de 8 MB, cabem doze, e a rolagem abre e fecha as mesmas o tempo todo: gasta memória **e** processador.

Em aparelhos muito modestos, dá para apertar esse limite na abertura, com `PaintingBinding.instance.imageCache.maximumSizeBytes = 50 << 20`. É um ajuste de último caso. O tamanho certo vem antes.

> [!sim] Adiante a próxima capa
>
> Ao abrir a lista, chame `precacheImage` com a capa grande do primeiro livro. Quando a pessoa tocar, a página abre com a figura pronta. Use a **mesma** redução nos dois lugares, ou serão duas figuras.

> [!nao] Reduzir com o tamanho lógico
>
> `cacheWidth: 100` sem a densidade abre 100 pontos para um espaço de 300. A memória fica linda, e a capa, embaçada. É o erro mais comum de quem acabou de aprender isto.

> [!atencao] Foto da galeria também conta
>
> Uma tela que mostra o que a pessoa acabou de [fotografar](/conceitos/camera-e-galeria-no-flutter) com `Image.file` abre o original inteiro. O `cacheWidth` existe lá também. E, antes de enviar, reduza o arquivo com `maxWidth` do `image_picker`.
