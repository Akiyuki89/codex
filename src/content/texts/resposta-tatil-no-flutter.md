> [!definicao]
>
> **Resposta tátil** (_haptic feedback_) é a vibração curta e precisa que o celular dá quando algo acontece: o clique ao girar um seletor, a batida ao encaixar uma peça, o tremor de erro. No Flutter, a classe **`HapticFeedback`** pede ao sistema a vibração certa **para aquele significado**.

> [!analogia] O tapinha no ombro
>
> Em um lugar barulhento, você não grita para avisar o amigo: dá um **tapinha no ombro**. Um toque leve quer dizer “olha”. Dois rápidos, “deu certo, vamos”. Um aperto firme, “espera, cuidado”. Ninguém combinou as regras, e todos entendem. Agora imagine alguém cutucando **sem parar**. Em um minuto, você troca de lugar.

```animacao
tapinha-no-ombro-fl
```

## Os toques que existem

```dart
import 'package:flutter/services.dart';

Future<void> exemplos() async {
  await HapticFeedback.selectionClick();
  await HapticFeedback.lightImpact();
  await HapticFeedback.mediumImpact();
  await HapticFeedback.heavyImpact();
  await HapticFeedback.successNotification();
  await HapticFeedback.warningNotification();
  await HapticFeedback.errorNotification();
}
```

| Chamada | Significado | No Sebinho |
| --- | --- | --- |
| `selectionClick` | O valor escolhido mudou | Passar de estrela na avaliação |
| `lightImpact` | Algo pequeno encostou | Marcar como favorito |
| `mediumImpact` | Algo encaixou | Soltar o livro em uma prateleira |
| `heavyImpact` | Algo pesado bateu | Quase nunca |
| `successNotification` | A tarefa terminou bem | Reserva confirmada |
| `warningNotification` | Atenção | Último dia de devolução |
| `errorNotification` | Falhou | Código de barras recusado |

### Cada sistema, um jeito

O Flutter não faz o motor tremer. Ele **pede ao sistema**, que escolhe a vibração:

- No **iPhone**, os três impactos têm forças claramente diferentes, e os três avisos têm ritmos próprios.
- No **Android**, cada chamada vira uma constante do sistema. `mediumImpact` usa a mesma do teclado da tela, e `successNotification` usa a de “confirmado”. A sensação muda de fabricante para fabricante, e os três avisos só existem do **Android 11** (API 30) em diante. Nos mais velhos, nada acontece.

Isso tem uma vantagem: por esse caminho **não é preciso permissão** no Android, e o ajuste da pessoa é respeitado. Se ela desligou a vibração do sistema, o seu aplicativo também fica quieto. Não há erro, e não há como o código saber.

## Vibrar na mudança

Este é o erro que transforma um detalhe agradável em incômodo. O arrasto avisa a cada quadro. Compare o valor **antes** de vibrar:

```dart estrelas.dart
import 'package:flutter/services.dart';
import 'package:material_ui/material_ui.dart';

class Estrelas extends StatelessWidget {
  const Estrelas({super.key, required this.nota, required this.aoMudar});

  static const _tamanho = 48.0;

  final int nota;
  final ValueChanged<int> aoMudar;

  void _escolher(Offset onde) {
    final nova = (onde.dx / _tamanho).ceil().clamp(1, 5);
    if (nova == nota) return;
    HapticFeedback.selectionClick();
    aoMudar(nova);
  }

  @override
  Widget build(BuildContext context) => Semantics(
    label: 'Nota',
    value: '$nota de 5',
    increasedValue: '${(nota + 1).clamp(1, 5)} de 5',
    decreasedValue: '${(nota - 1).clamp(1, 5)} de 5',
    onIncrease: () => aoMudar((nota + 1).clamp(1, 5)),
    onDecrease: () => aoMudar((nota - 1).clamp(1, 5)),
    child: GestureDetector(
      onTapDown: (gesto) => _escolher(gesto.localPosition),
      onHorizontalDragUpdate: (gesto) => _escolher(gesto.localPosition),
      child: Row(
        mainAxisSize: MainAxisSize.min,
        children: [
          for (var i = 1; i <= 5; i++)
            Icon(i <= nota ? Icons.star : Icons.star_border, size: _tamanho),
        ],
      ),
    ),
  );
}
```

Um teste consegue escutar o pedido que vai ao sistema, mesmo sem aparelho. Arrastamos o dedo da primeira à quinta estrela e contamos:

```dart estrelas_test.dart
import 'package:flutter/services.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';

import 'estrelas.dart';

void main() {
  testWidgets('um toque por estrela, e não por movimento', (tester) async {
    final pedidos = <Object?>[];
    tester.binding.defaultBinaryMessenger.setMockMethodCallHandler(
      SystemChannels.platform,
      (chamada) async {
        if (chamada.method == 'HapticFeedback.vibrate') pedidos.add(chamada.arguments);
        return null;
      },
    );
    var nota = 0;
    await tester.pumpWidget(
      MaterialApp(
        home: Material(
          child: Align(
            alignment: Alignment.topLeft,
            child: StatefulBuilder(
              builder: (_, refazer) => Estrelas(
                nota: nota,
                aoMudar: (n) => refazer(() => nota = n),
              ),
            ),
          ),
        ),
      ),
    );
    final dedo = await tester.startGesture(const Offset(10, 20));
    await tester.pump(const Duration(milliseconds: 200));
    var movimentos = 0;
    for (var x = 10.0; x < 230; x += 5) {
      await dedo.moveBy(const Offset(5, 0));
      await tester.pump(const Duration(milliseconds: 16));
      movimentos++;
    }
    await dedo.up();

    print('nota $nota, $movimentos movimentos, ${pedidos.length} toques');
    print(pedidos.toSet());
    expect(pedidos, hasLength(5));
  });
}
```

```text
nota 5, 44 movimentos, 5 toques
{HapticFeedbackType.selectionClick}
```

## Um lugar só, com liga e desliga

Espalhar `HapticFeedback` por cinquenta botões dificulta mudar de ideia. Dê nomes aos **acontecimentos do aplicativo** e respeite uma preferência:

```dart toques.dart
import 'package:flutter/services.dart';

enum Toque { escolheu, favoritou, reservou, falhou }

class Toques {
  Toques({required this.ligado});

  bool ligado;

  Future<void> tocar(Toque toque) async {
    if (!ligado) return;
    await switch (toque) {
      Toque.escolheu => HapticFeedback.selectionClick(),
      Toque.favoritou => HapticFeedback.lightImpact(),
      Toque.reservou => HapticFeedback.successNotification(),
      Toque.falhou => HapticFeedback.errorNotification(),
    };
  }
}
```

A preferência cabe no [`shared_preferences`](/conceitos/shared-preferences-no-flutter). E, no teste das telas, uma classe falsa anota o que foi pedido.

## O que já vem de graça

Alguns widgets já vibram. O toque longo em um `InkWell` ou em um `ListTile` com `onLongPress` responde sozinho, e o seletor de rodinha no estilo do iPhone também. Se você acrescentar a sua, a mão recebe **duas**. Para um `GestureDetector`, que não faz nada por conta própria, use `Feedback.forLongPress(context)`: ele faz o costume de cada sistema.

## “Não está vibrando”

**Confira nesta ordem**

```fluxo
É um simulador? O do iPhone não vibra: use um aparelho
A vibração ao toque está ligada nos ajustes do celular?
O Android é anterior ao 11, e o pedido é de sucesso ou erro?
O modo de economia de bateria está ligado?
```

Precisa de um ritmo próprio, como um batimento de coração? O `HapticFeedback` não faz. Há pacotes para isso, como o `vibration`. No Android, eles pedem a permissão `VIBRATE`, que é concedida na instalação, sem pergunta.

> [!sim] Junte o tato ao que se vê
>
> O toque, o movimento e a cor chegam no mesmo instante. Chame a vibração **no começo** da animação, e não no fim.

> [!nao] Vibrar em todo botão
>
> Quando tudo vibra, nada significa. Reserve para escolha, encaixe, sucesso e erro.

> [!atencao] Nunca só pelo tato
>
> Tablets muitas vezes não têm motor de vibração, e muita gente a desliga. O erro precisa aparecer escrito também, e ser lido pelo [leitor de tela](/conceitos/semantics-e-leitores-de-tela-no-flutter).
