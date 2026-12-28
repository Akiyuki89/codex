> [!definicao]
>
> No computador, um programa vive em uma **janela** que a pessoa estica e fecha. Ele oferece seus comandos em um **menu** e os repete em **atalhos** de teclado, como Ctrl e S. O Flutter desenha o menu e escuta o teclado. A janela em si pertence ao sistema, e quem mexe nela costuma ser um pacote.

> [!analogia] A mesa de som
>
> No show da praça, a mesma guitarra pode ser aumentada em três lugares: no **controle** da mesa, no **botão de cena** e no **controle remoto** do técnico. Os três mexem no **mesmo** volume. Se cada um guardasse o seu, bastaria usar um para os outros mentirem. E antes de desligar a mesa, o técnico pergunta: "gravou o ensaio?".

```animacao
mesa-de-som-fl
```

## O comando, uma vez só

O erro comum é escrever a ação no botão, copiar para o menu e copiar de novo no atalho. Meses depois, o botão salva de um jeito e o Ctrl+S de outro.

Comece por uma lista de **comandos**. Cada um sabe o nome, a tecla e o que fazer:

```dart comandos.dart
import 'package:flutter/services.dart';
import 'package:flutter/widgets.dart';

class Comando {
  const Comando(this.nome, this.tecla, this.fazer, {this.shift = false});

  final String nome;
  final LogicalKeyboardKey tecla;
  final bool shift;

  /// Nulo quer dizer desligado: aparece cinza no menu e a tecla não age.
  final VoidCallback? fazer;

  /// Command no Mac, Ctrl nos outros.
  SingleActivator atalho(TargetPlatform sistema) {
    final mac = sistema == TargetPlatform.macOS;
    return SingleActivator(tecla, control: !mac, meta: mac, shift: shift);
  }
}

class GrupoDeComandos {
  const GrupoDeComandos(this.nome, this.comandos);

  final String nome;
  final List<Comando> comandos;
}
```

A tecla **`meta`** é a Command do Mac. No Windows ela é a tecla com o símbolo do sistema.

## O menu e o teclado, da mesma lista

Há dois tipos de menu:

| | `MenuBar` | `PlatformMenuBar` |
| --- | --- | --- |
| Quem desenha | o Flutter, dentro da janela | o sistema |
| Onde funciona | em todos | só no macOS, de fábrica |
| Quem trata a tecla | **você** | o sistema |

No Mac o menu mora no alto da **tela**, e as pessoas o procuram lá. Nos outros, no alto da janela. A peça abaixo escolhe:

```dart barra_de_comandos.dart
import 'package:material_ui/material_ui.dart';

import 'comandos.dart';

class BarraDeComandos extends StatefulWidget {
  const BarraDeComandos({super.key, required this.grupos, required this.child});

  final List<GrupoDeComandos> grupos;
  final Widget child;

  @override
  State<BarraDeComandos> createState() => _BarraDeComandosState();
}

class _BarraDeComandosState extends State<BarraDeComandos> {
  ShortcutRegistryEntry? _registro;

  TargetPlatform get _sistema => Theme.of(context).platform;

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    _registrarTeclas();
  }

  @override
  void didUpdateWidget(BarraDeComandos antiga) {
    super.didUpdateWidget(antiga);
    _registrarTeclas(); // um comando pode ter sido ligado ou desligado
  }

  void _registrarTeclas() {
    _registro?.dispose();
    _registro = null;
    if (_sistema == TargetPlatform.macOS) return; // o sistema já cuida
    final teclas = {
      for (final g in widget.grupos)
        for (final c in g.comandos)
          if (c.fazer case final fazer?)
            c.atalho(_sistema): VoidCallbackIntent(fazer),
    };
    if (teclas.isEmpty) return;
    _registro = ShortcutRegistry.of(context).addAll(teclas);
  }

  @override
  void dispose() {
    _registro?.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) => _sistema == TargetPlatform.macOS
      ? _menuDoMac()
      : Column(
          children: [
            Row(children: [Expanded(child: _menuNaJanela())]),
            Expanded(child: widget.child),
          ],
        );

  Widget _menuNaJanela() => MenuBar(
    children: [
      for (final g in widget.grupos)
        SubmenuButton(
          menuChildren: [
            for (final c in g.comandos)
              MenuItemButton(
                shortcut: c.atalho(_sistema), // só mostra o texto
                onPressed: c.fazer,
                child: Text(c.nome),
              ),
          ],
          child: Text(g.nome),
        ),
    ],
  );

  Widget _menuDoMac() => PlatformMenuBar(
    menus: [
      const PlatformMenu(
        label: 'Sebinho', // o primeiro menu leva o nome do programa
        menus: [
          PlatformProvidedMenuItem(type: PlatformProvidedMenuItemType.about),
          PlatformProvidedMenuItem(type: PlatformProvidedMenuItemType.quit),
        ],
      ),
      for (final g in widget.grupos)
        PlatformMenu(
          label: g.nome,
          menus: [
            for (final c in g.comandos)
              PlatformMenuItem(
                label: c.nome,
                shortcut: c.atalho(_sistema),
                onSelected: c.fazer,
              ),
          ],
        ),
    ],
    child: widget.child,
  );
}
```

A armadilha está no comentário *só mostra o texto*. O `MenuItemButton` escreve "Ctrl+S" ao lado do nome e **não faz mais nada**. Muita gente publica assim e só descobre quando alguém aperta a tecla. Quem liga é o **`ShortcutRegistry`**, uma tabela de teclas que o `MaterialApp` já traz.

Usar fica assim:

```dart fichario.dart
import 'dart:ui' show AppExitResponse;

import 'package:flutter/services.dart';
import 'package:material_ui/material_ui.dart';

import 'barra_de_comandos.dart';
import 'comandos.dart';

class Fichario extends StatefulWidget {
  const Fichario({super.key, required this.salvar});

  final Future<void> Function(String texto) salvar;

  @override
  State<Fichario> createState() => _FicharioState();
}

class _FicharioState extends State<Fichario> {
  final _texto = TextEditingController();
  late final AppLifecycleListener _ciclo;
  bool _mudou = false;

  @override
  void initState() {
    super.initState();
    _ciclo = AppLifecycleListener(onExitRequested: _antesDeSair);
  }

  @override
  void dispose() {
    _ciclo.dispose();
    _texto.dispose();
    super.dispose();
  }

  Future<void> _salvar() async {
    await widget.salvar(_texto.text);
    if (mounted) setState(() => _mudou = false);
  }

  void _nova() => setState(() {
    _texto.clear();
    _mudou = false;
  });

  Future<AppExitResponse> _antesDeSair() async {
    if (!_mudou) return AppExitResponse.exit;
    final sair = await showDialog<bool>(
      context: context,
      builder: (context) => AlertDialog(
        title: const Text('A ficha não foi salva'),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(context, true),
            child: const Text('Sair sem salvar'),
          ),
          FilledButton(
            onPressed: () => Navigator.pop(context, false),
            child: const Text('Voltar'),
          ),
        ],
      ),
    );
    return sair ?? false ? AppExitResponse.exit : AppExitResponse.cancel;
  }

  @override
  Widget build(BuildContext context) => Scaffold(
    body: BarraDeComandos(
      grupos: [
        GrupoDeComandos('Ficha', [
          Comando('Nova', LogicalKeyboardKey.keyN, _nova),
          Comando('Salvar', LogicalKeyboardKey.keyS, _mudou ? _salvar : null),
        ]),
      ],
      child: TextField(
        controller: _texto,
        maxLines: null,
        onChanged: (_) => setState(() => _mudou = true),
      ),
    ),
  );
}
```

Um teste aperta as teclas de verdade e depois pede para sair:

```dart
import 'package:flutter/services.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';

import 'fichario.dart';

void main() {
  testWidgets('o atalho e a saída', (tester) async {
    final salvos = <String>[];
    await tester.pumpWidget(
      MaterialApp(
        theme: ThemeData(platform: TargetPlatform.windows),
        home: Fichario(salvar: (t) async => salvos.add(t)),
      ),
    );

    Future<void> ctrlS() async {
      await tester.sendKeyDownEvent(LogicalKeyboardKey.control);
      await tester.sendKeyEvent(LogicalKeyboardKey.keyS);
      await tester.sendKeyUpEvent(LogicalKeyboardKey.control);
      await tester.pump();
    }

    await ctrlS();
    print('sem mudança, Ctrl+S salvou: $salvos');

    await tester.enterText(find.byType(TextField), 'Iracema, 2ª edição');
    await tester.pump();
    final saida = tester.binding.handleRequestAppExit();
    await tester.pumpAndSettle();
    print('ao fechar: ${find.text('A ficha não foi salva').evaluate().length} aviso');
    await tester.tap(find.text('Voltar'));
    await tester.pumpAndSettle();
    print('resposta ao sistema: ${(await saida).name}');

    await ctrlS();
    print('depois de escrever, Ctrl+S salvou: $salvos');
    print('fechar de novo: ${(await tester.binding.handleRequestAppExit()).name}');
  });
}
```

```text
sem mudança, Ctrl+S salvou: []
ao fechar: 1 aviso
resposta ao sistema: cancel
depois de escrever, Ctrl+S salvou: [Iracema, 2ª edição]
fechar de novo: exit
```

O comando **desligado** não agiu, embora estivesse no menu. É o efeito do `fazer` nulo, que vale para os dois lados de uma vez.

O `onExitRequested` é um pedido educado. Desligar o computador na tomada, ou forçar o encerramento, não passa por ele. Por isso, trabalho longo pede também um **rascunho salvo** de tempos em tempos.

### Teclas que já têm dono

Copiar, colar, desfazer e selecionar tudo já funcionam nos campos de texto. Não tome Ctrl+C nem Ctrl+Z para outra coisa. Na web, o navegador fica com algumas, como Ctrl+T e Ctrl+W, e o seu código nem fica sabendo.

## A janela

O tamanho inicial está no [código de cada sistema](/conceitos/flutter-no-computador). Para mexer enquanto o programa roda, o Flutter estável não traz uma função. O pacote mais usado é o `window_manager`:

```dart janela.dart
import 'package:flutter/widgets.dart';
import 'package:window_manager/window_manager.dart';

/// Chame depois de WidgetsFlutterBinding.ensureInitialized().
void prepararJanela() {
  final janela = WindowManager.instance.getCurrent();
  if (janela == null) return;
  janela
    ..title = 'Sebinho, fichas do acervo'
    ..minimumSize = const Size(720, 480).toNative()
    ..center();
}
```

O **tamanho mínimo** é o que mais importa. Sem ele, alguém encolhe a janela até o texto estourar. Escolha a menor largura em que a sua tela ainda funciona.

> Muitos exemplos na internet usam `windowManager.setMinimumSize`, com letra minúscula. É a forma antiga do pacote. Ela ainda existe em um arquivo à parte, marcada para sair.

## Várias janelas

A equipe do Sebinho quer a ficha em uma janela e a capa em outra. Hoje há três caminhos:

| Caminho | Situação |
| --- | --- |
| Várias janelas do próprio Flutter | **experimental** no 3.50, e pede o canal `main`. O aviso no código diz para não usar em produção |
| Um pacote, como `desktop_multi_window` | funciona, mas cada janela é um Flutter separado, com memória própria |
| Uma janela, com painéis lado a lado | funciona hoje, em qualquer versão |

Comece pelo terceiro. Painéis resolvem boa parte dos pedidos por "outra janela", e um programa de uma janela só é bem mais simples de manter.

- [ ] Todo atalho do menu age de verdade
- [ ] No Mac, a tecla é Command e o menu está no alto da tela
- [ ] Comando que não pode ser usado aparece cinza
- [ ] Fechar com algo por salvar faz uma pergunta
- [ ] Há um tamanho mínimo, e testei a tela nele

> [!sim] Quando usar
>
> Menu e atalhos em todo programa que alguém usa por horas. A pessoa aprende três teclas e não larga mais.

> [!nao] Quando não usar
>
> Em uma tela de consulta com um botão só, o menu é enfeite. E atalho sem menu, dica ou lista de ajuda ninguém descobre.

> [!atencao] Resumindo
>
> Um comando só, com três botões que o acionam. O menu mostra, o registro de teclas escuta, e antes de desligar a mesa alguém pergunta se gravou.
