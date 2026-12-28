> [!definicao]
>
> A tela do celular é uma sequência de **quadros**, como um filme. Para cada quadro novo, o Flutter faz três coisas: **monta** a lista de peças (*build*), **mede** e posiciona cada uma (*layout*) e **pinta** (*paint*). O resultado vai para o **Impeller**, o motor que transforma as ordens em pontos coloridos.

> [!analogia] Uma página de história em quadrinhos
>
> O roteirista escreve: “dois amigos numa biblioteca”. O desenhista faz o **esboço** e decide o tamanho e o lugar de cada um. O arte-finalista passa o **nanquim** e a cor. Se só a cor da camisa mudar, ninguém chama o roteirista de volta. Refaz-se a tinta, e pronto. O Flutter trabalha com essa mesma economia.

```animacao
pagina-de-quadrinho-fl
```

## Os três passos

**Um quadro, do começo ao fim**

```fluxo
build: quais peças existem agora
layout: que tamanho e que lugar cada uma tem
paint: que formas, cores e textos desenhar
Impeller: a placa gráfica acende os pontos
```

- **build** é a parte que você escreve. É a função que devolve widgets.
- **layout** é uma conversa entre pai e filho. O pai diz “você tem até 300 de largura”. O filho responde “vou usar 120”. As regras estão em [como as restrições funcionam](/conceitos/como-as-restricoes-funcionam-no-flutter).
- **paint** não acende ponto nenhum. Ele anota ordens: “retângulo aqui, texto ali”.

## Espiando por dentro

Dá para ver a ordem acontecendo. Este `Espiao` é uma peça invisível que avisa quando é medida e quando é pintada. Você não precisa entender cada linha dele hoje:

```dart espiao.dart
import 'package:flutter/rendering.dart';
import 'package:flutter/widgets.dart';

class Espiao extends SingleChildRenderObjectWidget {
  const Espiao({super.key, super.child});

  @override
  RenderObject createRenderObject(BuildContext context) => RenderEspiao();
}

class RenderEspiao extends RenderProxyBox {
  @override
  void performLayout() {
    super.performLayout();
    print('  layout: a capa mede $size');
  }

  @override
  void paint(PaintingContext context, Offset offset) {
    print('  paint: desenhar na posição $offset');
    super.paint(context, offset);
  }
}
```

Dentro dele, a capa de um livro:

```dart capa.dart
class Capa extends StatelessWidget {
  const Capa({super.key, required this.cor, required this.altura});

  final Color cor;
  final double altura;

  @override
  Widget build(BuildContext context) {
    print('  build: montando a capa');
    return Espiao(
      child: ColoredBox(
        color: cor,
        child: SizedBox(width: 80, height: altura),
      ),
    );
  }
}
```

Pusemos a capa na tela, mudamos só a cor e depois só a altura:

```text A ordem real
1. A capa aparece
  build: montando a capa
  layout: a capa mede Size(80.0, 120.0)
  paint: desenhar na posição Offset(360.0, 240.0)
2. Muda só a cor
  build: montando a capa
  paint: desenhar na posição Offset(360.0, 240.0)
3. Muda só a altura
  build: montando a capa
  layout: a capa mede Size(80.0, 200.0)
  paint: desenhar na posição Offset(360.0, 200.0)
4. Nada mudou, mais um quadro
```

No caso 2, a **medida não foi refeita**: cor não muda tamanho. No caso 4, nada aconteceu. É a economia do quadrinho.

## O relógio

Um celular comum mostra 60 quadros por segundo. Sobram cerca de **16 milissegundos** para cada um, e os três passos precisam caber ali. Em telas de 120 quadros, é a metade.

Quem passa do tempo perde o quadro, e a pessoa vê um engasgo. Em inglês, *jank*. O orçamento detalhado está em [os 16 milissegundos de cada quadro](/conceitos/os-16-milissegundos-de-cada-quadro-no-flutter).

## Quem é o Impeller

Os passos acima são escritos em Dart. O último é o **motor**, escrito em C++. O Impeller conversa com a placa gráfica pelos meios modernos de cada sistema: Metal no iPhone, Vulkan no Android.

O antecessor, o Skia, preparava alguns programinhas de desenho **na hora**, e a primeira animação podia engasgar. O Impeller já vem com eles **prontos** de fábrica. No iPhone ele é o único motor. No Android, é o padrão a partir da versão 10, e na web o Skia continua.

> [!sim] Deixe o build leve
>
> Ele pode rodar muitas vezes por segundo. Só monte peças. Ler arquivo, chamar o servidor e ordenar mil livros ficam fora dele.

> [!nao] Medo de montar widgets
>
> Um widget é uma **descrição** barata, como uma linha de roteiro. Criar centenas por quadro é o funcionamento normal.

> [!atencao] O teste acima não tem celular
>
> A saída veio de um teste de widget, que roda no computador. Montar e medir são idênticos ao aparelho. O tempo de cada passo, não: velocidade só se mede em [celular de verdade e em modo profile](/conceitos/modo-profile-e-aparelho-fraco-no-flutter).
