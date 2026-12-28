> [!definicao]
>
> **`Hero`** é o widget que faz uma peça **voar** de uma tela para outra. A capa do livro na lista cresce até virar a capa grande na tela de detalhe. Você marca as duas pontas com a mesma **etiqueta** (`tag`), e o Flutter calcula o caminho. Em outras tecnologias, o nome é “elemento compartilhado”.

> [!analogia] O bastão do revezamento
>
> Em uma corrida de revezamento, um corredor termina, e outro começa. Quem assiste não se perde porque **o bastão continua**: ele sai de uma mão e chega à outra sem parar. As telas são os corredores. Sem o bastão, uma some, outra aparece, e a pessoa precisa de um instante para entender onde está. O `Hero` é o bastão.

```animacao
bastao-do-revezamento-fl
```

## As duas pontas

```dart capas.dart
import 'package:material_ui/material_ui.dart';

typedef Livro = ({int id, String titulo, Color cor});

class Capa extends StatelessWidget {
  const Capa(this.livro, {super.key});

  final Livro livro;

  @override
  Widget build(BuildContext context) => Hero(
    tag: 'capa-${livro.id}',
    child: ColoredBox(color: livro.cor, child: const SizedBox.expand()),
  );
}

class Acervo extends StatelessWidget {
  const Acervo({super.key, required this.livros});

  final List<Livro> livros;

  @override
  Widget build(BuildContext context) => Scaffold(
    body: ListView(
      children: [
        for (final livro in livros)
          ListTile(
            leading: SizedBox(width: 40, height: 56, child: Capa(livro)),
            title: Text(livro.titulo),
            onTap: () => Navigator.push(
              context,
              MaterialPageRoute<void>(builder: (_) => Detalhe(livro: livro)),
            ),
          ),
      ],
    ),
  );
}

class Detalhe extends StatelessWidget {
  const Detalhe({super.key, required this.livro});

  final Livro livro;

  @override
  Widget build(BuildContext context) => Scaffold(
    appBar: AppBar(title: Text(livro.titulo)),
    body: Center(child: SizedBox(width: 200, height: 280, child: Capa(livro))),
  );
}
```

A peça `Capa` é a mesma nas duas telas, com o `Hero` **dentro** dela. Assim, a etiqueta não corre o risco de sair diferente.

Abrimos o detalhe em um teste e medimos a capa durante o voo:

```text
na lista:  40 x 56, em 16,0 (1 na tela)
75 ms:     66 x 58, em 47,2 (1 na tela)
150 ms:    165 x 114, em 174,43 (1 na tela)
225 ms:    205 x 205, em 259,118 (1 na tela)
no fim:    200 x 280, em 300,188 (1 na tela)
```

Em todo o caminho há **uma** capa só. O Flutter tira a peça das duas telas e a põe em uma camada **por cima** delas. No fim, ela pousa no lugar.

O teste usa uma tela larga, de 800 por 600. Em um celular, os números mudam, e a ideia é a mesma.

## A etiqueta é única por tela

```dart
import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';

void main() {
  testWidgets('duas etiquetas iguais na mesma tela', (tester) async {
    await tester.pumpWidget(
      MaterialApp(
        home: const Column(
          children: [
            Hero(tag: 'capa', child: Text('A')),
            Hero(tag: 'capa', child: Text('B')),
          ],
        ),
        routes: {'/detalhe': (_) => const Hero(tag: 'capa', child: Text('A'))},
      ),
    );
    tester.state<NavigatorState>(find.byType(Navigator)).pushNamed('/detalhe');
    await tester.pump();
    await tester.pump();
    print('${tester.takeException()}'.split('\n').first);
  });
}
```

```text
There are multiple heroes that share the same tag within a subtree.
```

O erro aparece ao **navegar**, e não ao abrir a lista. Três causas comuns:

- a etiqueta é um texto fixo, ou o título, e há dois livros com o mesmo nome;
- o mesmo livro aparece em duas prateleiras da mesma tela, como “Novos” e “Mais lidos”. Ponha o nome da prateleira na etiqueta e passe-a para o detalhe;
- há dois `FloatingActionButton`. Eles já vêm com um `Hero` e a mesma etiqueta. Dê a um deles `heroTag: null`.

## Quando o conteúdo é diferente

Voar uma cor ou uma foto é tranquilo. Com **texto**, surgem duas surpresas. A camada do voo fica fora das telas, e o estilo não chega lá: o texto pode aparecer enorme, vermelho e sublinhado de amarelo. A solução é envolvê-lo em um `Material(type: MaterialType.transparency)`.

A outra surpresa é o tamanho da letra mudar de uma vez. Para isso existe o **`flightShuttleBuilder`**, que decide o que se desenha **durante** o voo:

```dart titulo_que_voa.dart
import 'package:material_ui/material_ui.dart';

class TituloQueVoa extends StatelessWidget {
  const TituloQueVoa({super.key, required this.id, required this.texto, required this.estilo});

  final int id;
  final String texto;
  final TextStyle estilo;

  @override
  Widget build(BuildContext context) => Hero(
    tag: 'titulo-$id',
    flightShuttleBuilder: (_, animacao, sentido, deContexto, paraContexto) {
      TextStyle estiloDe(BuildContext c) =>
          ((c.widget as Hero).child as Material).textStyle!;
      final ida = sentido == HeroFlightDirection.push;
      final passo = TextStyleTween(
        begin: estiloDe(ida ? deContexto : paraContexto),
        end: estiloDe(ida ? paraContexto : deContexto),
      );
      return Material(
        type: MaterialType.transparency,
        child: AnimatedBuilder(
          animation: animacao,
          builder: (_, _) => Text(texto, style: passo.evaluate(animacao)),
        ),
      );
    },
    child: Material(
      type: MaterialType.transparency,
      textStyle: estilo,
      child: Text(texto),
    ),
  );
}
```

Na ida, a animação anda de 0 a 1. Na volta, de 1 a 0. Por isso o par “de, até” é sempre montado no sentido da ida.

## A foto não pode piscar

Se a tela de detalhe pede uma imagem **maior**, em outro endereço, ela ainda não chegou quando o voo começa, e a capa some no ar. Duas saídas:

- use a **mesma** imagem nas duas pontas e troque pela grande depois de pousar;
- ponha a pequena como [`placeholder`](/conceitos/cache-de-rede-e-de-imagens-no-flutter) da grande.

Combine também o **`BoxFit`**. Com `cover` em uma ponta e `contain` na outra, a foto dá um tranco na chegada.

## Mais dois detalhes

No iPhone, a pessoa volta arrastando a borda da tela. Por padrão, o `Hero` não acompanha o dedo. Ligue `transitionOnUserGestures: true` **nas duas pontas**.

O ritmo do voo se ajusta com **`curve`** e `reverseCurve`, no próprio `Hero`. A duração é a da transição da tela.

> [!sim] Um bastão por passagem
>
> Voe a capa, e deixe o resto aparecer por transparência. Três peças voando ao mesmo tempo confundem em vez de guiar.

> [!nao] Usar Hero entre abas
>
> Ele funciona quando uma **rota** abre sobre outra, no mesmo `Navigator`. Trocar de aba não é abrir rota: nada voa.

> [!atencao] Com pessoas que evitam movimento
>
> Um voo grande pode incomodar quem pediu menos animação. O `HeroMode(enabled: false)` em volta da tela desliga todos os `Hero` dela, e a troca volta a ser simples.
