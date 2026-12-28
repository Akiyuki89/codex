> [!definicao]
>
> **Recortes** (`Clip`) escondem o que sai de uma forma. **Filtros** transformam o que foi desenhado: desfocam, tiram a cor, esmaecem. São widgets que se põem **em volta** de outro. Alguns custam quase nada, e outros obrigam o celular a desenhar em separado e depois juntar.

> [!analogia] O vidro do box embaçado
>
> Durante o banho, o vidro do box **embaça**. Quem está fora vê cores e vultos: há alguém ali, sem os detalhes. O azulejo não mudou. O que mudou foi **o vidro no caminho**. Só que o vidro precisa “ver” o que está atrás para embaçar. Se atrás dele alguém se mexe, a imagem embaçada muda também, o tempo todo. Dez boxes na mesma parede seriam dez vezes esse trabalho.

```animacao
box-embacado-fl
```

## Recortar

| Widget | Corta em |
| --- | --- |
| `ClipRRect` | Retângulo de cantos redondos |
| `ClipRSuperellipse` | O canto contínuo dos ícones do iPhone |
| `ClipOval` | Círculo ou oval |
| `ClipPath` | A forma que você desenhar |
| `ClipRect` | Retângulo: só esconde o que sobra |

Uma foto de capa com canto redondo precisa de recorte. Uma **cor de fundo** não precisa: a decoração já nasce redonda, e sai mais barata.

```dart cantos.dart
import 'package:material_ui/material_ui.dart';

// Recorta sem precisar.
Widget antes() => ClipRRect(
  borderRadius: BorderRadius.circular(12),
  child: Container(color: Colors.amber, child: const Text('Reservado')),
);

// A própria caixa é redonda.
Widget depois() => DecoratedBox(
  decoration: BoxDecoration(
    color: Colors.amber,
    borderRadius: BorderRadius.circular(12),
  ),
  child: const Text('Reservado'),
);

// Foto: aqui o recorte é o certo.
Widget capa(ImageProvider foto) => ClipRRect(
  borderRadius: BorderRadius.circular(12),
  child: Image(image: foto, fit: BoxFit.cover),
);
```

### Na forma que você quiser

O `ClipPath` recebe um `CustomClipper`, que devolve um [`Path`](/conceitos/custompainter-no-flutter). Este faz a borda picotada de um **cupom**:

```dart cupom.dart
import 'package:flutter/widgets.dart';

class BordaPicotada extends CustomClipper<Path> {
  const BordaPicotada({this.dente = 8});

  final double dente;

  @override
  Path getClip(Size size) {
    final quantos = (size.width / dente).floor();
    final passo = size.width / quantos;
    final forma = Path()..lineTo(0, size.height);
    for (var i = 0; i < quantos; i++) {
      final x = i * passo;
      forma
        ..lineTo(x + passo / 2, size.height - dente)
        ..lineTo(x + passo, size.height);
    }
    return forma
      ..lineTo(size.width, 0)
      ..close();
  }

  @override
  bool shouldReclip(BordaPicotada antiga) => antiga.dente != dente;
}
```

```text
########################################
########################################
########################################
########################################
########################################
########################################
########################################
## #### #### #### #### #### #### #### ##
#   ##   ##   ##   ##   ##   ##   ##   #
#    #    #    #    #    #    #    #
```

O recorte vale também para o **toque**: encostar no vão entre os dentes não aciona o cupom.

## Desfocar

Há dois widgets, e trocar um pelo outro é o engano mais comum:

- **`ImageFiltered`** desfoca **o próprio filho**.
- **`BackdropFilter`** desfoca **o que está atrás dele**. É o do vidro fosco.

```dart vidro.dart
import 'dart:ui';

import 'package:material_ui/material_ui.dart';

/// Desfoca só a foto. O mais barato dos dois.
class CapaBorrada extends StatelessWidget {
  const CapaBorrada({super.key, required this.foto});

  final ImageProvider foto;

  @override
  Widget build(BuildContext context) => ImageFiltered(
    imageFilter: ImageFilter.blur(sigmaX: 12, sigmaY: 12, tileMode: TileMode.clamp),
    child: Image(image: foto, fit: BoxFit.cover),
  );
}

/// Uma placa de vidro sobre qualquer coisa.
class Vidro extends StatelessWidget {
  const Vidro({super.key, required this.child});

  final Widget child;

  @override
  Widget build(BuildContext context) => ClipRRect(
    borderRadius: BorderRadius.circular(16),
    child: BackdropFilter(
      filter: ImageFilter.blur(sigmaX: 10, sigmaY: 10),
      child: ColoredBox(
        color: Theme.of(context).colorScheme.surface.withValues(alpha: .6),
        child: Padding(padding: const EdgeInsets.all(16), child: child),
      ),
    ),
  );
}
```

- O **`ClipRRect`** em volta não é enfeite. Sem um recorte, o `BackdropFilter` desfoca **a tela inteira**.
- **`sigma`** é a força. Entre 5 e 15 já parece vidro. Acima disso o custo cresce, e o olho não nota.
- A **cor por cima**, meio transparente, garante a leitura. Vidro sem ela, sobre uma foto clara, deixa o texto ilegível.
- **`TileMode.clamp`** repete a borda da foto. Sem ele, as beiradas ficam transparentes.

Veja o que o desfoque faz com uma borda dura, metade preta e metade branca. Cada número é o brilho de um ponto, de 0 a 255:

```text
sigma  0:    0   0   0   0 255 255 255 255 255
sigma  3:    0   0   0  20 143 245 255 255 255
sigma 10:    4  17  42  83 133 181 219 241 252
```

Com zero, a borda é seca. Com 10, a passagem se espalha por toda a faixa.

### Vários vidros na mesma tela

Cada `BackdropFilter` faz o celular parar, copiar o que já foi desenhado e desfocar. Dez cartões de vidro são dez paradas. Quando eles usam o **mesmo filtro**, dá para dividir uma cópia só:

```dart vidros.dart
import 'dart:ui';

import 'package:flutter/widgets.dart';

class Vidros extends StatelessWidget {
  const Vidros({super.key, required this.itens});

  final List<Widget> itens;

  @override
  Widget build(BuildContext context) => BackdropGroup(
    child: ListView(
      children: [
        for (final item in itens)
          ClipRect(
            child: BackdropFilter.grouped(
              filter: ImageFilter.blur(sigmaX: 10, sigmaY: 10),
              child: item,
            ),
          ),
      ],
    ),
  );
}
```

São duas mudanças: um **`BackdropGroup`** em volta e o construtor **`.grouped`**. O limite é que um vidro sobre outro não enxerga o de baixo.

E, se o fundo é **fixo**, o melhor vidro é nenhum. Guarde uma versão da foto já desfocada e mostre-a como imagem comum.

## Colorir e esmaecer

Livro indisponível em **preto e branco**, sem precisar de outra foto:

```dart cor_e_mascara.dart
import 'package:material_ui/material_ui.dart';

Widget indisponivel(Widget capa) => ColorFiltered(
  colorFilter: const ColorFilter.mode(Colors.grey, BlendMode.saturation),
  child: capa,
);

/// A lista some aos poucos embaixo, para dizer que há mais.
Widget esmaecida(Widget lista) => ShaderMask(
  blendMode: BlendMode.dstIn,
  shaderCallback: (area) => const LinearGradient(
    begin: Alignment.topCenter,
    end: Alignment.bottomCenter,
    stops: [0.85, 1],
    colors: [Colors.black, Colors.transparent],
  ).createShader(area),
  child: lista,
);
```

O **`ShaderMask`** usa um degradê como molde. Com `dstIn`, onde o molde é opaco o filho aparece, e onde é transparente o filho some.

## O preço: desenhar à parte

Para deixar **um grupo** meio transparente, o celular não pode clarear peça por peça: onde duas se cruzam, a de baixo apareceria. Ele desenha o grupo em uma folha separada e depois cola a folha, já clara. Essa folha extra, chamada de `saveLayer`, é o que pesa.

`Opacity` cria uma. `ColorFiltered`, `ShaderMask` e os desfoques também. Uma só não é problema. **Uma por linha de lista** é. Contamos as folhas extras em uma lista com dez linhas na tela:

```dart apagadas.dart
import 'package:flutter/widgets.dart';

const preto = Color(0xFF000000);

Widget linhaAntes(String titulo) => Opacity(
  opacity: 0.5,
  child: Text(titulo, style: const TextStyle(color: preto)),
);

Widget linhaDepois(String titulo) => Text(
  titulo,
  style: TextStyle(color: preto.withValues(alpha: 0.5)),
);
```

```text
com Opacity           10 folhas extras
com cor transparente  0 folhas extras
```

O resultado na tela é igual, porque em um texto sozinho nada se cruza. Para **imagem**, use a propriedade `opacity` do próprio `Image`. Para **animar** a transparência, `FadeTransition` ou `AnimatedOpacity`.

> [!sim] Aumente o desfoque devagar, e na tela inteira
>
> Olhe em um celular modesto, com a lista rolando por baixo. É ali que o vidro mostra o preço.

> [!nao] Clip.antiAliasWithSaveLayer por garantia
>
> Ele cria uma folha extra em cada recorte. O `antiAlias`, padrão do `ClipRRect`, serve em quase todos os casos.

> [!atencao] Peça opaca não se desfoca de graça
>
> O `BackdropFilter` trabalha mesmo que ninguém o veja, por exemplo atrás de um cartão opaco. Tire-o da árvore quando a placa estiver fechada, em vez de só deixá-la transparente.
