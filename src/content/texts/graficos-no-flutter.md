> [!definicao]
>
> Um **gráfico** troca números por **tamanhos e posições**, porque o olho compara tamanhos muito mais rápido do que lê tabelas. No Flutter não há gráfico pronto na biblioteca padrão. Usa-se um pacote, e o mais conhecido é o **`fl_chart`**, ou se desenha com o [`CustomPainter`](/conceitos/custompainter-no-flutter).

> [!analogia] A altura das crianças na porta
>
> Muita casa tem um batente de porta riscado a lápis: uma marca por aniversário. Ninguém lê os centímetros. Basta olhar para saber em que ano a menina **espichou** e se já passou o irmão. Funciona porque todas as marcas saem **do mesmo chão** e usam a mesma escala. Se uma começasse um palmo acima, a porta mentiria.

```animacao
marcas-na-porta-fl
```

## Qual gráfico

| A pergunta | O gráfico |
| --- | --- |
| Qual mês teve mais empréstimos? | Barras |
| Está crescendo? | Linha |
| Que parte do total é cada categoria? | Barras deitadas, em ordem |
| Dois números têm relação? | Pontos espalhados |
| Quanto falta para a meta? | Um número grande, com um anel |

A pizza aparece pouco nessa lista de propósito: comparar ângulos é difícil. Com mais de três fatias, barras deitadas contam a mesma história melhor.

## Com o fl_chart

```bash
flutter pub add fl_chart
```

```dart emprestimos.dart
import 'package:fl_chart/fl_chart.dart';
import 'package:material_ui/material_ui.dart';

typedef DoMes = ({String mes, int quantos});

class Emprestimos extends StatelessWidget {
  const Emprestimos({super.key, required this.meses});

  final List<DoMes> meses;

  String get _resumo {
    final maior = meses.reduce((a, b) => a.quantos >= b.quantos ? a : b);
    return 'Empréstimos por mês. O maior foi ${maior.mes}, com ${maior.quantos}.';
  }

  @override
  Widget build(BuildContext context) {
    final cores = Theme.of(context).colorScheme;
    return Semantics(
      label: _resumo,
      excludeSemantics: true,
      child: SizedBox(
        height: 220,
        child: BarChart(
          BarChartData(
            minY: 0,
            gridData: const FlGridData(drawVerticalLine: false),
            borderData: FlBorderData(show: false),
            titlesData: FlTitlesData(
              topTitles: const AxisTitles(),
              rightTitles: const AxisTitles(),
              leftTitles: const AxisTitles(
                sideTitles: SideTitles(showTitles: true, reservedSize: 36),
              ),
              bottomTitles: AxisTitles(
                sideTitles: SideTitles(
                  showTitles: true,
                  reservedSize: 28,
                  getTitlesWidget: (x, meta) => SideTitleWidget(
                    meta: meta,
                    child: Text(meses[x.toInt()].mes),
                  ),
                ),
              ),
            ),
            barGroups: [
              for (final (i, m) in meses.indexed)
                BarChartGroupData(
                  x: i,
                  barRods: [
                    BarChartRodData(
                      toY: m.quantos.toDouble(),
                      width: 18,
                      color: cores.primary,
                      borderRadius: const BorderRadius.vertical(
                        top: Radius.circular(4),
                      ),
                    ),
                  ],
                ),
            ],
          ),
          duration: const Duration(milliseconds: 300),
        ),
      ),
    );
  }
}
```

```text
Lido em voz alta: Empréstimos por mês. O maior foi Nov, com 112.
```

- **`minY: 0`** é a regra das barras: elas saem do zero. Começar em 80 faria 84 e 112 parecerem um abismo.
- **Tire o que sobra.** Sem moldura, sem linhas verticais, sem títulos em cima e à direita. Cada risco que sai deixa os dados mais claros.
- **O `Semantics` resume.** Quem usa leitor de tela não quer ouvir trinta números: quer a conclusão.
- Quando os dados mudam, o gráfico **vai** até eles em 300 ms, sozinho, como uma [animação implícita](/conceitos/animacoes-implicitas-no-flutter).
- O toque também vem pronto: encoste em uma barra, e aparece o valor.

O `fl_chart` faz ainda linhas (`LineChart`), pontos (`ScatterChart`), radar e pizza. Para gráficos financeiros ou painéis muito densos, há opções comerciais. Leia a licença antes.

## Com as próprias mãos

Vale desenhar quando o gráfico é pequeno e simples, como a linha dentro de um cartão, ou tão diferente que nenhum pacote faz. O coração é uma **escala**: a conta que leva um valor até uma posição na tela.

```dart escala.dart
import 'dart:ui';

/// Leva pontos (x, y) dos dados para dentro da área de desenho.
class Escala {
  Escala(List<Offset> dados, this.area, {double? minimoY})
    : _x0 = dados.first.dx,
      _x1 = dados.last.dx,
      _y0 = minimoY ?? dados.map((p) => p.dy).reduce((a, b) => a < b ? a : b),
      _y1 = dados.map((p) => p.dy).reduce((a, b) => a > b ? a : b);

  final Rect area;
  final double _x0;
  final double _x1;
  final double _y0;
  final double _y1;

  Offset paraTela(Offset p) {
    final fx = _x1 == _x0 ? 0.5 : (p.dx - _x0) / (_x1 - _x0);
    final fy = _y1 == _y0 ? 0.5 : (p.dy - _y0) / (_y1 - _y0);
    // Na tela, y cresce para baixo: por isso a altura é invertida.
    return Offset(area.left + fx * area.width, area.bottom - fy * area.height);
  }
}
```

```dart
import 'package:flutter/painting.dart';
import 'package:flutter_test/flutter_test.dart';

import 'escala.dart';

void main() {
  test('o menor fica embaixo, o maior, em cima', () {
    const dados = [Offset(1, 84), Offset(2, 112), Offset(3, 97)];
    final escala = Escala(dados, const Rect.fromLTWH(0, 0, 200, 100));
    for (final p in dados) {
      print('$p -> ${escala.paraTela(p)}');
    }
    // Todos os valores iguais: linha no meio, e não divisão por zero.
    const iguais = [Offset(1, 5), Offset(2, 5)];
    print(Escala(iguais, const Rect.fromLTWH(0, 0, 200, 100)).paraTela(iguais.last));
  });
}
```

```text
Offset(1.0, 84.0) -> Offset(0.0, 100.0)
Offset(2.0, 112.0) -> Offset(100.0, 0.0)
Offset(3.0, 97.0) -> Offset(200.0, 53.6)
Offset(200.0, 50.0)
```

Com a escala separada e testada, o pintor fica curto:

```dart linha.dart
import 'package:flutter/widgets.dart';

import 'escala.dart';

class LinhaDoTempo extends CustomPainter {
  const LinhaDoTempo({required this.dados, required this.cor});

  final List<Offset> dados;
  final Color cor;

  @override
  void paint(Canvas canvas, Size size) {
    if (dados.length < 2) return;
    final escala = Escala(dados, (Offset.zero & size).deflate(2));
    final caminho = Path()..addPolygon(dados.map(escala.paraTela).toList(), false);
    canvas.drawPath(
      caminho,
      Paint()
        ..color = cor
        ..style = PaintingStyle.stroke
        ..strokeWidth = 2
        ..strokeJoin = StrokeJoin.round,
    );
  }

  @override
  bool shouldRepaint(LinhaDoTempo antiga) =>
      !identical(antiga.dados, dados) || antiga.cor != cor;
}
```

O `shouldRepaint` compara a **lista**, e não os itens. Vale se você trata listas como imutáveis: dados novos, lista nova. Quem altera a mesma lista no lugar não verá a mudança.

## Milhares de pontos

O sensor de umidade do acervo mede de hora em hora. Um ano são **8.760 pontos**, e o gráfico tem uns 320 de largura. São 27 pontos por coluna: impossível de ver, e o celular desenha todos.

Pegar um a cada 27 parece resolver, e **esconde os picos**. Justo a noite em que a umidade disparou pode ficar de fora. A saída é guardar, em cada coluna, o **menor e o maior**:

```dart reducao.dart
import 'dart:ui';

/// No máximo dois pontos por coluna da tela, sem perder nenhum pico.
List<Offset> reduzir(List<Offset> dados, int colunas) {
  if (dados.length <= colunas * 2) return dados;
  final saida = <Offset>[];
  for (var c = 0; c < colunas; c++) {
    final de = c * dados.length ~/ colunas;
    final ate = (c + 1) * dados.length ~/ colunas;
    var menor = dados[de];
    var maior = dados[de];
    for (var i = de + 1; i < ate; i++) {
      final p = dados[i];
      if (p.dy < menor.dy) menor = p;
      if (p.dy > maior.dy) maior = p;
    }
    // Na ordem em que aconteceram, para a linha não voltar no tempo.
    if (menor.dx == maior.dx) {
      saida.add(menor);
    } else if (menor.dx < maior.dx) {
      saida..add(menor)..add(maior);
    } else {
      saida..add(maior)..add(menor);
    }
  }
  return saida;
}
```

```text
completo           8760 pontos, pico de 97.0%
um a cada 27        325 pontos, pico de 66.7%
menor e maior       640 pontos, pico de 97.0%
```

Com um dado inventado e um pico de 97% posto de propósito, o salto simples perdeu a hora mais grave do ano. A redução por coluna ficou com quase catorze vezes menos pontos, e o pico está lá.

Faça essa conta **uma vez**, quando os dados chegam, e não dentro do `paint`. Se forem milhões, leve-a para um [isolate](/conceitos/trabalho-pesado-em-isolates-no-flutter).

> [!sim] Diga a conclusão no título
>
> “Dezembro teve menos empréstimos que novembro” ajuda mais do que “Empréstimos por mês”. O gráfico vira a prova da frase.

> [!nao] Contar tudo pela cor
>
> Muita gente não distingue verde de vermelho. Junte um rótulo, um traço diferente ou o valor escrito ao lado.

> [!atencao] E no escuro?
>
> As cores que funcionam no fundo branco somem no preto. Tire-as do tema, e confira o contraste das linhas finas nos dois modos.
