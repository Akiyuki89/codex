> [!definicao]
>
> Um **teste de performance** repete a mesma ação e confere se ela continua barata. Há dois tipos. O de **contagem** pergunta quanto trabalho foi feito: quantos widgets montados, quantas vezes a lista foi filtrada. O de **tempo** pergunta quantos milissegundos levou. O primeiro roda no computador de qualquer um. O segundo precisa de um celular.

> [!analogia] O nadador e a piscina
>
> A treinadora quer saber se o atleta melhorou. Ela não compara o treino no **mar**, com onda, com o da piscina do clube. Marca o tempo na **mesma piscina**, no mesmo horário, em várias voltas, e fica com a do meio. E conta também as **braçadas**. O relógio muda se a água estiver fria. O número de braçadas mostra a técnica em qualquer piscina.

```animacao
nadador-na-piscina-fl
```

## Contar as braçadas

Queremos proteger a estante do Sebinho. Ela abre com muitos livros, e cada um tem um coração:

```dart estante.dart
import 'package:material_ui/material_ui.dart';

class Livro {
  Livro(this.titulo);
  final String titulo;
  final favorito = ValueNotifier(false);
}

class Estante extends StatelessWidget {
  const Estante({super.key, required this.livros});

  final List<Livro> livros;

  @override
  Widget build(BuildContext context) => ListView.builder(
    itemCount: livros.length,
    itemExtent: 72,
    itemBuilder: (context, i) => CartaoDoLivro(livro: livros[i]),
  );
}

class CartaoDoLivro extends StatelessWidget {
  const CartaoDoLivro({super.key, required this.livro});

  final Livro livro;

  @override
  Widget build(BuildContext context) => ListTile(
    title: Text(livro.titulo),
    trailing: Coracao(livro: livro),
  );
}

class Coracao extends StatelessWidget {
  const Coracao({super.key, required this.livro});

  final Livro livro;

  @override
  Widget build(BuildContext context) => ValueListenableBuilder(
    valueListenable: livro.favorito,
    builder: (context, marcado, _) => IconButton(
      tooltip: 'Favorito',
      icon: Icon(marcado ? Icons.favorite : Icons.favorite_border),
      onPressed: () => livro.favorito.value = !marcado,
    ),
  );
}
```

O Flutter tem um gancho que avisa cada peça montada ou remontada, a `debugOnRebuildDirtyWidget`. Com ele, fazemos um contador **por tipo**:

```dart medidor.dart
import 'package:flutter/widgets.dart';

/// Quantas vezes cada tipo de widget foi montado durante a [acao].
Future<Map<Type, int>> montagens(Future<void> Function() acao) async {
  final contagem = <Type, int>{};
  debugOnRebuildDirtyWidget = (elemento, jaMontado) {
    contagem.update(
      elemento.widget.runtimeType,
      (n) => n + 1,
      ifAbsent: () => 1,
    );
  };
  try {
    await acao();
  } finally {
    debugOnRebuildDirtyWidget = null;
  }
  return contagem;
}
```

O teste descreve o que é aceitável em três momentos:

```dart estante_test.dart
import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';

import 'estante.dart';
import 'medidor.dart';

void main() {
  testWidgets('a estante continua barata', (tester) async {
    final livros = [for (var i = 0; i < 2000; i++) Livro('Livro $i')];

    final abrir = await montagens(
      () => tester.pumpWidget(
        MaterialApp(home: Scaffold(body: Estante(livros: livros))),
      ),
    );
    print('abrir: ${abrir[CartaoDoLivro]} cartões de ${livros.length}');
    expect(abrir[CartaoDoLivro], lessThan(20));

    final rolar = await montagens(() async {
      await tester.drag(find.byType(Estante), const Offset(0, -720));
      await tester.pump();
    });
    print('rolar 10 livros: ${rolar[CartaoDoLivro]} cartões');
    expect(rolar[CartaoDoLivro], lessThanOrEqualTo(11));

    final marcar = await montagens(() async {
      await tester.tap(find.byTooltip('Favorito').first);
      await tester.pump();
    });
    print('marcar: ${marcar[CartaoDoLivro] ?? 0} cartões');
    expect(marcar[CartaoDoLivro], isNull);
  });
}
```

```text
abrir: 12 cartões de 2000
rolar 10 livros: 10 cartões
marcar: 0 cartões
```

Suponha que alguém queira um título rolando junto com a lista e ponha tudo em uma `Column`, dentro de um `SingleChildScrollView`. A tela continua igual, e todos os outros testes passam. Este não:

```text
com Column em uma rolagem: 2000 cartões de 2000
```

> [!sim] Dê folga ao limite
>
> Escreva `lessThan(20)`, e não `equals(12)`. O número exato muda quando o Flutter é atualizado, ou quando a altura do teste muda. O limite existe para pegar o salto de 12 para 2.000.

## Cronometrar no celular

Contagem não vê tudo. Uma sombra enorme ou um desfoque é **uma** peça montada e pesa muito na pintura. Para isso, só o relógio. O teste de tempo usa o pacote `integration_test`, que dirige o aplicativo de verdade em um aparelho:

```bash
flutter pub add 'dev:integration_test:{"sdk":"flutter"}'
```

```dart integration_test/rolagem_test.dart
import 'package:flutter_test/flutter_test.dart';
import 'package:integration_test/integration_test.dart';
import 'package:material_ui/material_ui.dart';

import 'estante.dart';

void main() {
  final aparelho = IntegrationTestWidgetsFlutterBinding.ensureInitialized();

  testWidgets('rolar a estante', (tester) async {
    final livros = [for (var i = 0; i < 2000; i++) Livro('Livro $i')];
    await tester.pumpWidget(
      MaterialApp(home: Scaffold(body: Estante(livros: livros))),
    );
    await tester.pumpAndSettle();

    await aparelho.watchPerformance(reportKey: 'rolagem', () async {
      for (var i = 0; i < 5; i++) {
        await tester.fling(find.byType(Estante), const Offset(0, -500), 4000);
        await tester.pumpAndSettle();
      }
    });
  });
}
```

- O **`fling`** é o empurrão rápido com o dedo. Os últimos números são a distância e a velocidade.
- O **`watchPerformance`** anota os quadros que saíram durante a ação e faz o resumo.
- O `reportKey` dá nome ao resultado, para caber mais de uma medida no mesmo teste.

O teste roda no celular, e o arquivo tem de parar no computador. Quem faz a ponte é um segundo programa, o **driver**:

```dart test_driver/medir.dart
import 'package:integration_test/integration_test_driver.dart';

Future<void> main() => integrationDriver();
```

Com o celular ligado pelo cabo:

```bash
flutter drive --profile --no-dds \
  --driver=test_driver/medir.dart \
  --target=integration_test/rolagem_test.dart
```

O `--profile` compila como na loja, com a janela de medição aberta. O `--no-dds` desliga um serviço de depuração que o aparelho não alcança. O resultado fica em `build/integration_response_data.json`.

## Ler o resultado

São muitos campos. Quatro bastam para começar:

| Campo | Pergunta |
| --- | --- |
| `90th_percentile_frame_build_time_millis` | Quanto levou o Dart, em 9 de cada 10 quadros? |
| `90th_percentile_frame_rasterizer_time_millis` | E a pintura? |
| `missed_frame_build_budget_count` | Quantos passaram do prazo no Dart? |
| `missed_frame_rasterizer_budget_count` | E na pintura? |

**Percentil 90** é o valor que 90% dos quadros não ultrapassam. É melhor que a média: um quadro de 200 ms no meio de cem bons quase não mexe nela, e é justo ele que a pessoa sente.

Para enxergar isso, passamos quadros **inventados** pelo mesmo resumidor que o `watchPerformance` usa. São 95 quadros bons e 5 travadas:

```dart
import 'dart:ui';

import 'package:flutter_test/flutter_test.dart';

FrameTiming quadro(int dartMs, int pinturaMs) => FrameTiming(
  vsyncStart: 0,
  buildStart: 0,
  buildFinish: dartMs * 1000,
  rasterStart: dartMs * 1000,
  rasterFinish: (dartMs + pinturaMs) * 1000,
  rasterFinishWallTime: 0,
);

void main() {
  test('95 quadros bons e 5 travadas', () {
    final resumo = FrameTimingSummarizer([
      for (var i = 0; i < 95; i++) quadro(4, 5),
      for (var i = 0; i < 5; i++) quadro(60, 5),
    ]).summary;
    for (final campo in [
      'average_frame_build_time_millis',
      '90th_percentile_frame_build_time_millis',
      '99th_percentile_frame_build_time_millis',
      'missed_frame_build_budget_count',
    ]) {
      print('$campo: ${resumo[campo]}');
    }
  });
}
```

```text
average_frame_build_time_millis: 6.8
90th_percentile_frame_build_time_millis: 4.0
99th_percentile_frame_build_time_millis: 60.0
missed_frame_build_budget_count: 5
```

A média diz que está tudo bem, e até o percentil 90 se engana. O percentil 99 e a contagem de prazos perdidos mostram o problema. Olhe **os quatro**, e nunca só a média.

Um detalhe escondido: esse resumidor conta como atrasado o quadro que passa de **16 ms**, sempre. Em um celular de 120 quadros por segundo, o prazo é de 8,3 ms. Ali, use o percentil e compare com o seu prazo.

## Uma rodada não prova nada

O celular esquenta, uma notificação chega, o sistema atualiza algo por trás. Duas rodadas do **mesmo** código dão números diferentes. Antes de dizer que piorou, compare a mudança com esse balanço natural:

```dart comparar.dart
double doMeio(List<double> rodadas) {
  final emOrdem = [...rodadas]..sort();
  return emOrdem[emOrdem.length ~/ 2];
}

/// Só acusa quando a piora é maior que o vaivém das próprias rodadas.
String comparar(List<double> antes, List<double> agora) {
  final a = doMeio(antes);
  final b = doMeio(agora);
  final piorDeAntes = antes.reduce((x, y) => x > y ? x : y);
  final mudou = ((b - a) / a * 100).round();
  final veredito = b > piorDeAntes && mudou >= 10 ? 'PIOROU' : 'dentro do vaivém';
  return '$a -> $b ms ($mudou%): $veredito';
}
```

```dart
print(comparar([7.1, 6.8, 7.9, 7.0, 7.3], [7.4, 7.6, 6.9, 7.8, 7.5]));
print(comparar([7.1, 6.8, 7.9, 7.0, 7.3], [9.8, 9.1, 9.4, 10.2, 9.6]));
```

```text
7.1 -> 7.5 ms (6%): dentro do vaivém
7.1 -> 9.6 ms (35%): PIOROU
```

Os números são de exemplo. No seu projeto, eles saem de cinco rodadas do `flutter drive`, no mesmo aparelho, frio e com a bateria carregada.

> [!nao] Medir tempo no computador do CI
>
> O **CI** é o serviço que roda os testes a cada envio de código. Ali a máquina é dividida com outros, e o tempo varia muito mais que a sua melhoria. Deixe as **contagens** no CI e rode o tempo em um celular separado, uma vez por dia ou antes de publicar.

## Quando usar cada um

| Situação | Contagem | Tempo |
| --- | --- | --- |
| Proteger uma melhoria de reconstrução | Sim | |
| Saber se a rolagem engasga | | Sim |
| Rodar a cada envio de código | Sim | |
| Comparar dois jeitos de pintar | | Sim |
| Achar **onde** está o problema | | Use o [DevTools](/conceitos/flutter-devtools) |

> [!atencao] Comece por três caminhos
>
> Abrir o aplicativo, rolar a lista principal e a tela que os clientes mais usam. Três testes que rodam sempre valem mais que trinta que ninguém olha. O próximo passo é dar um limite a cada número, no [orçamento de performance](/conceitos/orcamento-de-performance-no-flutter).
