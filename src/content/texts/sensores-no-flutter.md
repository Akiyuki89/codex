> [!definicao]
>
> **Sensores** são peças que medem o mundo físico: a aceleração, o giro, o campo magnético, a pressão do ar. Eles mandam números muitas vezes por segundo, sem parar. O nosso trabalho é transformar essa enxurrada em algo com sentido, como “o celular está nivelado” ou “a pessoa chacoalhou”.

> [!analogia] O nível de bolha do pedreiro
>
> O pedreiro encosta o nível na prateleira. Lá dentro, uma **bolha** corre para o lado mais alto. Ela não sabe o que é prateleira: só responde à **gravidade**. A bolha também **treme** quando ele mexe a mão, e por isso ele espera um instante antes de ler. Se ela parar entre os dois riscos, está reto. Entre os riscos, repare, e não em um ponto exato: exigir o ponto exato faria a prateleira nunca ficar pronta.

```animacao
nivel-de-bolha-fl
```

## O que há para medir

O pacote é o **`sensors_plus`**. Cada sensor é uma função que devolve um [stream](/conceitos/streams-em-dart):

| Função | Mede | Serve para |
| --- | --- | --- |
| `accelerometerEventStream` | Aceleração **com** a gravidade | Saber a inclinação |
| `userAccelerometerEventStream` | Aceleração **sem** a gravidade | Reconhecer movimento, chacoalhada |
| `gyroscopeEventStream` | A velocidade do giro | Jogos, câmera, realidade aumentada |
| `magnetometerEventStream` | O campo magnético | Bússola |
| `barometerEventStream` | A pressão do ar | Mudança de andar |

Os três eixos partem do celular em pé, de frente para você: **x** vai para a direita, **y** para cima, **z** sai da tela na sua direção.

> **Parado não é zero.** Deitado na mesa, o acelerômetro marca `z` perto de **9,8**, que é a mesa empurrando o celular contra a gravidade. Em queda livre, aí sim, ele marca zero.

## Da gravidade ao ângulo

Se a gravidade aparece toda em `z`, o celular está deitado. Conforme ele inclina, ela se divide entre os eixos. A conta de volta é trigonometria:

```dart inclinacao.dart
import 'dart:math';

typedef Leitura = ({double x, double y, double z});

/// Graus em relação à mesa. Zero é deitado; 90 é em pé.
double inclinacao(Leitura l) =>
    atan2(sqrt(l.x * l.x + l.y * l.y), l.z) * 180 / pi;

/// Mistura cada leitura nova com a anterior, para acalmar o tremido.
Stream<Leitura> suavizar(Stream<Leitura> leituras, {double peso = .2}) async* {
  Leitura? s;
  await for (final l in leituras) {
    s = s == null
        ? l
        : (
            x: s.x + (l.x - s.x) * peso,
            y: s.y + (l.y - s.y) * peso,
            z: s.z + (l.z - s.z) * peso,
          );
    yield s;
  }
}
```

O **`peso`** diz o quanto se confia na leitura nova. Com 1, não há filtro. Perto de zero, o número fica calmo, mas **atrasa**. Veja com um celular quase deitado, na mão de alguém que treme um pouco:

```dart
import 'dart:math';

import 'package:flutter_test/flutter_test.dart';

import 'inclinacao.dart';

void main() {
  test('o filtro acalma', () async {
    final sorte = Random(7);
    double treme() => (sorte.nextDouble() - .5) * 1.6;
    final mao = [
      for (var i = 0; i < 40; i++) (x: .5 + treme(), y: .9 + treme(), z: 9.7 + treme()),
    ];

    for (final peso in [1.0, .2]) {
      final graus = [
        await for (final l in suavizar(Stream.fromIterable(mao), peso: peso)) inclinacao(l),
      ].skip(20).toList();
      print('peso $peso: entre ${graus.reduce(min).toStringAsFixed(1)}° '
          'e ${graus.reduce(max).toStringAsFixed(1)}°');
    }
  });
}
```

```text
peso 1.0: entre 2.5° e 10.3°
peso 0.2: entre 5.5° e 7.4°
```

Com o filtro, a variação cai e o texto na tela para de pular. Mesmo assim, compare com uma **faixa**: “nivelado” é menos de 3 graus, e nunca igual a zero.

## Reconhecer uma chacoalhada

No Sebinho, chacoalhar o celular sorteia uma sugestão de leitura. Para virar gesto, o número precisa passar por três perguntas: foi **forte**? Foi **mais de uma vez**? Já não acabou de acontecer?

```dart chacoalhada.dart
import 'dart:math';

typedef Impulso = ({DateTime hora, double x, double y, double z});

/// Emite uma vez por chacoalhada, e não uma vez por leitura.
Stream<DateTime> chacoalhadas(
  Stream<Impulso> movimento, {
  double forca = 15,
  int vezes = 3,
  Duration janela = const Duration(milliseconds: 800),
  Duration descanso = const Duration(seconds: 1),
}) async* {
  final trancos = <DateTime>[];
  DateTime? ultima;
  await for (final m in movimento) {
    if (ultima != null && m.hora.difference(ultima) < descanso) continue;
    if (sqrt(m.x * m.x + m.y * m.y + m.z * m.z) < forca) continue;
    trancos
      ..removeWhere((t) => m.hora.difference(t) > janela)
      ..add(m.hora);
    if (trancos.length < vezes) continue;
    trancos.clear();
    ultima = m.hora;
    yield m.hora;
  }
}
```

A hora vem **dentro** da leitura, e não do relógio. Assim o teste não precisa esperar:

```dart
import 'package:flutter_test/flutter_test.dart';

import 'chacoalhada.dart';

void main() {
  final zero = DateTime(2026, 12, 28, 10);

  /// Uma leitura a cada 100 ms, com a força dada em x.
  Stream<Impulso> forcas(List<double> f) => Stream.fromIterable([
    for (final (i, x) in f.indexed)
      (hora: zero.add(Duration(milliseconds: 100 * i)), x: x, y: 0, z: 0),
  ]);

  test('três situações', () async {
    final casos = {
      'andando com o celular': <double>[3, 6, 2, 7, 4, 6, 3, 5],
      'caiu na mesa': <double>[0, 1, 38, 2, 0, 0, 0, 0],
      'chacoalhou': <double>[2, 18, -21, 4, 19, -22, 20, 3],
    };
    for (final MapEntry(key: caso, value: f) in casos.entries) {
      print('$caso: ${await chacoalhadas(forcas(f)).length}');
    }
  });
}
```

```text
andando com o celular: 0
caiu na mesa: 0
chacoalhou: 1
```

Uma pancada só não conta, e cinco trancos seguidos valem **uma** chacoalhada. Sem o `descanso`, a pessoa receberia várias sugestões de uma vez.

## Ligar na tela

```dart sorteio.dart
import 'dart:async';

import 'package:material_ui/material_ui.dart';
import 'package:sensors_plus/sensors_plus.dart';

import 'chacoalhada.dart';

class Sorteio extends StatefulWidget {
  const Sorteio({super.key, required this.aoSortear});

  final VoidCallback aoSortear;

  @override
  State<Sorteio> createState() => _SorteioState();
}

class _SorteioState extends State<Sorteio> {
  StreamSubscription<DateTime>? _escuta;

  @override
  void initState() {
    super.initState();
    _escuta = chacoalhadas(
      userAccelerometerEventStream(
        samplingPeriod: SensorInterval.gameInterval,
      ).map((e) => (hora: e.timestamp, x: e.x, y: e.y, z: e.z)),
    ).listen(
      (_) => widget.aoSortear(),
      // Aparelho sem o sensor: fica o botão.
      onError: (Object _) {},
      cancelOnError: true,
    );
  }

  @override
  void dispose() {
    unawaited(_escuta?.cancel());
    super.dispose();
  }

  @override
  Widget build(BuildContext context) => OutlinedButton.icon(
    onPressed: widget.aoSortear,
    icon: const Icon(Icons.casino),
    label: const Text('Sortear um livro'),
  );
}
```

- **O botão existe sempre.** Há quem não consiga chacoalhar, quem use o celular em um suporte e quem ache o gesto estranho na rua.
- **`samplingPeriod`** sugere o ritmo: `normalInterval` (200 ms) para inclinação, `gameInterval` (20 ms) para gesto e jogo. Peça o mais lento que servir.
- **`onError`** cobre o aparelho sem o sensor. O pacote não derruba o aplicativo, mas avisa por ali.

## Cuidados

- **iPhone:** a chave `NSMotionUsageDescription` no `Info.plist` é obrigatória. Sem ela, o aplicativo fecha ao ler os dados de movimento.
- **Android 12 em diante:** ritmos acima de 200 leituras por segundo pedem a permissão `HIGH_SAMPLING_RATE_SENSORS`. Quase ninguém precisa.
- **Bússola** é mais difícil do que parece: o ímã da capinha e o metal da mesa desviam o norte. Mostre a direção como aproximada.
- **O emulador do Android** tem um painel para girar e mover o aparelho virtual. O simulador do iPhone não entrega acelerômetro.

> [!sim] Faixa e descanso
>
> “Menos de 3 graus” e “uma vez por segundo”. O gesto responde quando deve, e a tela fica parada.

> [!nao] Desenhar cada leitura
>
> Um `setState` a cada número, 50 vezes por segundo, para um texto que ninguém lê nessa velocidade. Filtre, compare com o que já está na tela, e só então atualize.

> [!atencao] Contar passos é outro sensor
>
> Os celulares têm um contador próprio, que gasta muito menos do que somar trancos do acelerômetro. Procure um pacote de pedômetro, e lembre que ele pede permissão de atividade física.
