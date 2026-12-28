> [!definicao]
>
> Um aplicativo **se adapta à entrada** quando responde bem ao jeito como a pessoa o comanda: dedo, mouse, teclado, caneta ou controle. O mesmo aparelho pode ter vários. Um tablet com teclado encaixado troca de um para outro no meio da frase.

> [!analogia] O pincel grosso e a caneta fina
>
> Com um **pincel grosso** você pinta a parede e não tenta escrever um endereço. Com uma **caneta fina** cabe muito mais em um cartão, e ninguém pinta um muro com ela. O dedo é o pincel: precisa de alvo grande e cobre o que toca. O mouse é a caneta: mira em um ponto, mostra aonde vai antes de encostar e ainda tem **outra ponta**, o botão direito.

```animacao
pincel-e-caneta-fl
```

## Lado a lado

| | Dedo | Mouse e teclado |
| --- | --- | --- |
| Alvo | 48 por 48, no mínimo | pode ser menor |
| Antes de agir | nada | passar por cima: dica, cor, cursor |
| Ação extra | tocar e segurar | botão direito |
| Escolher vários | tocar e segurar, depois tocar nos outros | Ctrl, Shift, Ctrl+A |
| Rolar | arrastar | rodinha, barra, setas |
| Atalho | gesto | tecla |

O Material já trata uma parte sozinho. Botões mudam de cor sob o mouse, a `Scrollbar` aparece no computador, e a tecla Tab anda pelos campos. O resto é com você.

## O que surpreende

**A página não vira com o mouse.** Um `PageView` ou uma lista deitada funciona no celular e parece travado na web. O Flutter **não** deixa o mouse arrastar a rolagem, porque arrastar com o mouse serve para **selecionar texto**. Dá para ligar, mas o melhor é oferecer setas:

```dart estante_deitada.dart
import 'package:material_ui/material_ui.dart';

class EstanteDeitada extends StatefulWidget {
  const EstanteDeitada({super.key, required this.capas});

  final List<Widget> capas;

  @override
  State<EstanteDeitada> createState() => _EstanteDeitadaState();
}

class _EstanteDeitadaState extends State<EstanteDeitada> {
  final _rolagem = ScrollController();

  @override
  void dispose() {
    _rolagem.dispose();
    super.dispose();
  }

  void _andar(double passo) => _rolagem.animateTo(
    (_rolagem.offset + passo).clamp(0, _rolagem.position.maxScrollExtent),
    duration: const Duration(milliseconds: 250),
    curve: Curves.easeOut,
  );

  @override
  Widget build(BuildContext context) => Row(
    children: [
      IconButton(
        tooltip: 'Anteriores',
        icon: const Icon(Icons.chevron_left),
        onPressed: () => _andar(-300),
      ),
      Expanded(
        child: Scrollbar(
          controller: _rolagem,
          thumbVisibility: true, // a barra fica sempre à vista
          child: ListView(
            controller: _rolagem,
            scrollDirection: Axis.horizontal,
            children: widget.capas,
          ),
        ),
      ),
      IconButton(
        tooltip: 'Próximas',
        icon: const Icon(Icons.chevron_right),
        onPressed: () => _andar(300),
      ),
    ],
  );
}
```

**O espaço encolhe sozinho.** No Windows, no Mac e no Linux, os botões e as listas do Material ficam mais baixos do que no celular. É a **densidade visual**, que o tema escolhe pelo sistema. Está certo para o mouse. Em um computador com tela de toque, os alvos podem ficar pequenos. Aí peça a densidade do celular: `ThemeData(visualDensity: VisualDensity.standard)`.

## Uma lista que se usa sem mouse

Na tela de devoluções, a equipe marca dezenas de livros por dia. O que ela espera vem de todo programa que já usou:

- clicar escolhe **um**;
- Ctrl e clique **soma ou tira** um;
- Shift e clique pega **tudo entre** os dois;
- setas andam, Shift e setas esticam;
- Ctrl+A marca todos, e Esc desmarca.

As regras cabem em uma classe sem tela. Ela guarda dois lugares: onde a escolha **começou**, a âncora, e onde está o **cursor**.

```dart selecao.dart
import 'dart:math' as math;

import 'package:flutter/foundation.dart';

class Selecao extends ChangeNotifier {
  Selecao(this.total);

  final int total;
  final _marcados = <int>{};
  int _ancora = 0;
  int _cursor = 0;

  int get cursor => _cursor;
  Set<int> get marcados => Set.unmodifiable(_marcados);
  bool contem(int i) => _marcados.contains(i);

  void clicar(int i, {bool ctrl = false, bool shift = false}) {
    if (shift) {
      _esticarAte(i);
    } else if (ctrl) {
      if (!_marcados.remove(i)) _marcados.add(i);
      _ancora = _cursor = i;
    } else {
      _soEste(i);
    }
    notifyListeners();
  }

  void andar(int passo, {bool shift = false}) {
    if (total == 0) return;
    final destino = (_cursor + passo).clamp(0, total - 1);
    shift ? _esticarAte(destino) : _soEste(destino);
    notifyListeners();
  }

  void todos() {
    _marcados.addAll([for (var i = 0; i < total; i++) i]);
    notifyListeners();
  }

  void nenhum() {
    _marcados.clear();
    notifyListeners();
  }

  void _soEste(int i) {
    _marcados
      ..clear()
      ..add(i);
    _ancora = _cursor = i;
  }

  /// A âncora não se mexe: é o que deixa encolher depois de esticar.
  void _esticarAte(int i) {
    _cursor = i;
    final de = math.min(_ancora, i);
    final ate = math.max(_ancora, i);
    _marcados
      ..clear()
      ..addAll([for (var k = de; k <= ate; k++) k]);
  }
}
```

A tela só traduz cliques e teclas em chamadas:

```dart lista_de_devolucoes.dart
import 'package:flutter/services.dart';
import 'package:material_ui/material_ui.dart';

import 'selecao.dart';

class ListaDeDevolucoes extends StatelessWidget {
  const ListaDeDevolucoes({
    super.key,
    required this.titulos,
    required this.selecao,
    required this.devolver,
  });

  final List<String> titulos;
  final Selecao selecao;
  final void Function(Set<int> quais) devolver;

  @override
  Widget build(BuildContext context) {
    final mac = Theme.of(context).platform == TargetPlatform.macOS;
    return CallbackShortcuts(
      bindings: {
        const SingleActivator(LogicalKeyboardKey.arrowDown): () =>
            selecao.andar(1),
        const SingleActivator(LogicalKeyboardKey.arrowUp): () =>
            selecao.andar(-1),
        const SingleActivator(LogicalKeyboardKey.arrowDown, shift: true): () =>
            selecao.andar(1, shift: true),
        const SingleActivator(LogicalKeyboardKey.arrowUp, shift: true): () =>
            selecao.andar(-1, shift: true),
        SingleActivator(LogicalKeyboardKey.keyA, control: !mac, meta: mac):
            selecao.todos,
        const SingleActivator(LogicalKeyboardKey.escape): selecao.nenhum,
        const SingleActivator(LogicalKeyboardKey.enter): () =>
            devolver(selecao.marcados),
      },
      child: Focus(
        autofocus: true,
        child: ListenableBuilder(
          listenable: selecao,
          builder: (context, _) => ListView.builder(
            itemCount: titulos.length,
            itemBuilder: (context, i) => _linha(context, i, mac),
          ),
        ),
      ),
    );
  }

  Widget _linha(BuildContext context, int i, bool mac) => MenuAnchor(
    menuChildren: [
      MenuItemButton(
        onPressed: () => devolver(selecao.marcados),
        child: const Text('Devolver os marcados'),
      ),
    ],
    builder: (context, menu, _) => GestureDetector(
      onSecondaryTapUp: (toque) {
        if (!selecao.contem(i)) selecao.clicar(i);
        menu.open(position: toque.localPosition);
      },
      child: ListTile(
        focusColor: Colors.transparent,
        selected: selecao.contem(i),
        selectedTileColor: Theme.of(context).colorScheme.secondaryContainer,
        title: Text(titulos[i]),
        onTap: () {
          final teclado = HardwareKeyboard.instance;
          selecao.clicar(
            i,
            ctrl: mac ? teclado.isMetaPressed : teclado.isControlPressed,
            shift: teclado.isShiftPressed,
          );
        },
      ),
    ),
  );
}
```

O detalhe que separa uma lista boa de uma irritante está no `onSecondaryTapUp`. Clicar com o direito em um item **já marcado** mantém os outros. Em um item de fora, escolhe só ele. É como os programas de arquivos se comportam.

O teste usa mouse e teclado de mentira:

```dart
import 'package:flutter/gestures.dart';
import 'package:flutter/services.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';

import 'lista_de_devolucoes.dart';
import 'selecao.dart';

void main() {
  testWidgets('mouse e teclado', (tester) async {
    final selecao = Selecao(6);
    await tester.pumpWidget(
      MaterialApp(
        theme: ThemeData(platform: TargetPlatform.windows),
        home: Scaffold(
          body: ListaDeDevolucoes(
            titulos: [for (var i = 0; i < 6; i++) 'Livro $i'],
            selecao: selecao,
            devolver: (quais) => print('devolvidos: $quais'),
          ),
        ),
      ),
    );

    Future<void> com(LogicalKeyboardKey tecla, Future<void> Function() f) async {
      await tester.sendKeyDownEvent(tecla);
      await f();
      await tester.sendKeyUpEvent(tecla);
      await tester.pump();
    }

    await tester.tap(find.text('Livro 1'));
    await com(LogicalKeyboardKey.shift, () => tester.tap(find.text('Livro 4')));
    print('clique no 1, Shift no 4:  ${selecao.marcados}');

    await com(LogicalKeyboardKey.control, () => tester.tap(find.text('Livro 2')));
    print('Ctrl no 2:                ${selecao.marcados}');

    await tester.tap(find.text('Livro 3'), buttons: kSecondaryMouseButton);
    await tester.pumpAndSettle();
    print('direito no 3, já marcado: ${selecao.marcados}');
    await tester.tap(find.text('Devolver os marcados'));
    await tester.pumpAndSettle();
  });
}
```

```text
clique no 1, Shift no 4:  {1, 2, 3, 4}
Ctrl no 2:                {1, 3, 4}
direito no 3, já marcado: {1, 3, 4}
devolvidos: {1, 3, 4}
```

## Passar por cima

O **`MouseRegion`** avisa quando o mouse entra e sai, e troca o desenho do cursor. Use para **mostrar** algo a mais, e nunca para **esconder** a única entrada:

```dart cartao.dart
import 'package:material_ui/material_ui.dart';

class CartaoDoLivro extends StatefulWidget {
  const CartaoDoLivro({super.key, required this.titulo, required this.abrir});

  final String titulo;
  final VoidCallback abrir;

  @override
  State<CartaoDoLivro> createState() => _CartaoDoLivroState();
}

class _CartaoDoLivroState extends State<CartaoDoLivro> {
  bool _emFoco = false;

  @override
  Widget build(BuildContext context) => FocusableActionDetector(
    mouseCursor: SystemMouseCursors.click,
    // Os dois caminhos acendem o mesmo destaque.
    onShowHoverHighlight: (sim) => setState(() => _emFoco = sim),
    onShowFocusHighlight: (sim) => setState(() => _emFoco = sim),
    actions: {
      ActivateIntent: CallbackAction<ActivateIntent>(
        onInvoke: (_) => widget.abrir(),
      ),
    },
    child: GestureDetector(
      onTap: widget.abrir,
      child: Card(
        elevation: _emFoco ? 6 : 1,
        child: Padding(
          padding: const EdgeInsets.all(16),
          child: Text(widget.titulo),
        ),
      ),
    ),
  );
}
```

O **`FocusableActionDetector`** junta mouse, foco e teclas. Quem chega pelo Tab vê o mesmo destaque, e Enter abre o livro. Um `InkWell` já faz tudo isso de fábrica. Esta forma serve quando o visual é seu.

## A tela larga

Texto que atravessa um monitor cansa: o olho perde a linha na volta. Ponha um teto na largura e centralize:

```dart miolo.dart
import 'package:material_ui/material_ui.dart';

class Miolo extends StatelessWidget {
  const Miolo({super.key, required this.child, this.teto = 720});

  final Widget child;
  final double teto;

  @override
  Widget build(BuildContext context) => Align(
    alignment: Alignment.topCenter,
    child: ConstrainedBox(
      constraints: BoxConstraints(maxWidth: teto),
      child: child,
    ),
  );
}
```

- **Lista** vira grade: `GridView.extent` com largura máxima por item, e a grade decide quantas colunas cabem.
- **Lista e detalhe** ficam lado a lado, como em [dobráveis e tablets](/conceitos/dobraveis-tablets-e-orientacao-no-flutter).
- **Decida pela largura da janela**, e nunca pelo nome do aparelho. Uma janela estreita no computador é uma tela de celular.

- [ ] Guardei o mouse e completei a tarefa principal só com o teclado
- [ ] Vejo onde está o foco em cada passo
- [ ] O botão direito oferece o que "tocar e segurar" oferece
- [ ] Nada importante aparece só ao passar o mouse
- [ ] Testei com a janela estreita e com a tela cheia

> [!sim] Quando usar
>
> Em tudo o que vai para a web, para o computador ou para tablets. Uma lista de trabalho com setas e Shift paga o esforço no primeiro dia.

> [!nao] Quando não usar
>
> Seleção múltipla e menu de botão direito em um aplicativo só de celular. Lá, o caminho é tocar e segurar.

> [!atencao] Resumindo
>
> Com o pincel, alvos grandes. Com a caneta, mais coisas na tela, dica antes do toque e uma ponta extra. E sempre um caminho para quem escreve sem nenhum dos dois.
