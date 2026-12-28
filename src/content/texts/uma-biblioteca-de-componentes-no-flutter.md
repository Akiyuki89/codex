> [!definicao]
>
> Uma **biblioteca de componentes** é o conjunto de peças visuais do seu aplicativo guardado **em um lugar só**: botão, aviso, tela vazia, cartão. Cada uma tem um nome, um jeito certo de usar e uma aparência que muda em um único arquivo.

> [!analogia] A caixa de costura da oficina
>
> Na oficina de roupas, cada costureira poderia comprar o próprio botão na esquina. A camisa sairia com cinco tons de branco. Em vez disso, há uma **caixa** comum, com divisórias: botões de três tamanhos, zíperes de dois. Quem precisa vai à caixa. Chegou um botão melhor? Troca-se **na caixa**, e todas as camisas seguintes já saem com ele.

```animacao
caixa-de-costura-fl
```

## Quando vale a pena

Três sinais:

- a mesma peça foi copiada para a **terceira** tela;
- há quatro alturas de botão, e ninguém sabe qual é a oficial;
- vai nascer um segundo aplicativo com a mesma cara.

Antes disso, uma pasta `lib/ui/` resolve. Uma biblioteca feita cedo demais guarda peças que ninguém usa.

## A caixa, em forma de pacote

```bash
flutter create --template=package packages/sebinho_ui
```

```arvore
sebinho/
├── lib/  # o aplicativo
├── packages/
│   └── sebinho_ui/
│       ├── pubspec.yaml
│       ├── lib/
│       │   ├── sebinho_ui.dart  # a porta de entrada
│       │   └── src/
│       │       ├── botao_principal.dart
│       │       └── estado_vazio.dart
│       └── test/
└── pubspec.yaml
```

A **porta de entrada** só lista o que é público:

```dart packages/sebinho_ui/lib/sebinho_ui.dart
/// As peças visuais do Sebinho.
library;

export 'src/botao_principal.dart';
export 'src/estado_vazio.dart';
```

O que está em `src/` e não aparece aqui é **assunto interno**, e pode mudar sem aviso. Quem tentar importar direto de `src` recebe do analisador o aviso `implementation_imports`.

Os dois `pubspec.yaml` se apresentam um ao outro com um **workspace**, um grupo de pacotes que dividem as mesmas versões:

```yaml pubspec.yaml
name: sebinho
environment:
  sdk: ^3.14.4

workspace:
  - packages/sebinho_ui

dependencies:
  flutter:
    sdk: flutter
  material_ui: ^1.1.0
  sebinho_ui: ^1.0.0
```

No da biblioteca, a linha que completa o par é `resolution: workspace`. Um `flutter pub get` na raiz cuida dos dois. Mais em [workspaces do Dart](/conceitos/workspaces-do-dart-e-melos).

## Uma peça da casa

```dart packages/sebinho_ui/lib/src/botao_principal.dart
import 'package:material_ui/material_ui.dart';

/// O botão da ação mais importante da tela. Use no máximo um por tela.
class BotaoPrincipal extends StatelessWidget {
  const BotaoPrincipal({
    super.key,
    required this.texto,
    required this.aoTocar,
    this.ocupado = false,
  });

  final String texto;

  /// Com `null`, o botão fica desligado.
  final VoidCallback? aoTocar;

  /// Mostra que o pedido está em andamento e ignora novos toques.
  final bool ocupado;

  @override
  Widget build(BuildContext context) {
    return FilledButton(
      onPressed: ocupado ? null : aoTocar,
      child: ocupado
          ? const SizedBox.square(
              dimension: 18,
              child: CircularProgressIndicator(strokeWidth: 2),
            )
          : Text(texto),
    );
  }
}
```

Repare no que ela **não** oferece: cor, borda, tamanho da letra. Isso vem do [tema](/conceitos/material-3-e-themedata-no-flutter). Cada parâmetro de aparência que você acrescenta é um convite para alguém fazer diferente.

E o teste que garante a promessa do comentário:

```dart botao_principal_test.dart
import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';

import 'botao_principal.dart';

void main() {
  testWidgets('ocupado ignora o toque', (tester) async {
    var toques = 0;
    Widget tela({required bool ocupado}) => MaterialApp(
      home: BotaoPrincipal(
        texto: 'Reservar',
        aoTocar: () => toques++,
        ocupado: ocupado,
      ),
    );

    await tester.pumpWidget(tela(ocupado: true));
    await tester.tap(find.byType(BotaoPrincipal));
    print('ocupado: $toques toques');

    await tester.pumpWidget(tela(ocupado: false));
    await tester.tap(find.byType(BotaoPrincipal));
    print('livre: $toques toque');
  });
}
```

```text
ocupado: 0 toques
livre: 1 toque
```

## O que entra e o que fica de fora

| Entra | Fica no aplicativo |
| --- | --- |
| Botão, campo, aviso, tela vazia | `CartaoDoLivro`, que conhece livros |
| Tema, cores, espaços | Telas |
| Ícones da marca | Textos de cada tela |
| Só depende do Flutter | Depende do servidor, do banco, das rotas |

A linha que separa: se a peça precisa saber o que é um **livro**, ela é do aplicativo.

## O catálogo

Peça que ninguém acha é peça copiada de novo. O catálogo mostra **todas**, em todas as situações:

- o [Widget Previewer](/conceitos/widget-previewer-no-flutter), que já vem no Flutter;
- o **Widgetbook**, um pacote que monta um aplicativo-catálogo, bom para mostrar a quem desenha e não programa.

E os [golden tests](/conceitos/golden-tests-no-flutter) guardam uma foto de cada peça e avisam quando um ponto muda.

> [!sim] Três regras escritas em cada peça
>
> Para que serve, quando não usar e o que acontece com `null`. Um comentário com `///` basta, porque aparece no editor.

> [!nao] Embrulhar o Flutter inteiro
>
> `TextoSebinho`, `LinhaSebinho`, `EspacoSebinho`: a equipe passa a aprender duas linguagens. Só crie a peça que **decide** algo.

> [!atencao] Imagem dentro do pacote pede o nome dele
>
> Uma figura guardada na biblioteca não é achada com `Image.asset('assets/logo.png')` a partir do aplicativo. Escreva `Image.asset('assets/logo.png', package: 'sebinho_ui')`. Dentro da própria biblioteca também, porque quem roda é sempre o aplicativo.
