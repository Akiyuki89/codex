> [!definicao]
>
> O **ciclo de vida** é a sequência de momentos de um [`State`](/conceitos/statelesswidget-e-statefulwidget-no-flutter): ele **nasce**, é **desenhado** quantas vezes for preciso, recebe **mudanças** e **vai embora**. Em cada momento o Flutter chama um método com nome fixo, e você escreve ali o que deve acontecer.

> [!analogia] O hóspede do hotel
>
> Na **chegada**, você pega a chave e liga o ar. Durante a **estadia**, o quarto é arrumado todo dia. No meio, a recepção pode trocar a sua reserva: “agora são três noites”. Na **saída**, você desliga o ar e devolve a chave. Quem vai embora sem devolver deixa um quarto ocupado por ninguém. Muitos assim, e o hotel lota sem hóspedes.

```animacao
hospede-do-hotel-fl
```

## Os momentos

```dart contador.dart
import 'dart:async';

import 'package:flutter/widgets.dart';

class FilaDoLivro extends StatefulWidget {
  const FilaDoLivro({super.key, required this.titulo});

  final String titulo;

  @override
  State<FilaDoLivro> createState() => _FilaDoLivroState();
}

class _FilaDoLivroState extends State<FilaDoLivro> {
  late final Timer _relogio;
  int _minutos = 0;

  @override
  void initState() {
    super.initState();
    print('initState: liga o relógio');
    _relogio = Timer.periodic(const Duration(minutes: 1), (_) {
      setState(() => _minutos++);
    });
  }

  @override
  void didUpdateWidget(FilaDoLivro antigo) {
    super.didUpdateWidget(antigo);
    print('didUpdateWidget: era ${antigo.titulo}, agora ${widget.titulo}');
  }

  @override
  void dispose() {
    print('dispose: desliga o relógio');
    _relogio.cancel();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    print('build: ${widget.titulo}, esperando há $_minutos min');
    return Text('${widget.titulo}: $_minutos min', textDirection: TextDirection.ltr);
  }
}
```

A peça entra na tela, passa um minuto, a mãe troca o livro, e a peça sai:

```text
--- entrou na tela
initState: liga o relógio
build: Iracema, esperando há 0 min
--- passou um minuto
build: Iracema, esperando há 1 min
--- a mãe trocou o livro
didUpdateWidget: era Iracema, agora Helena
build: Helena, esperando há 1 min
--- saiu da tela
dispose: desliga o relógio
```

Nascer e sair aconteceram **uma** vez. Desenhar, três. E o relógio ligado na chegada foi desligado na saída.

## O que vai em cada um

| Método | Quando roda | O que pôr ali |
| --- | --- | --- |
| `initState` | Uma vez, antes do primeiro desenho | Criar controlador, assinar stream, pedir os dados |
| `didChangeDependencies` | Logo depois, e quando muda algo lido com `of(context)` | O que depende do tema, do idioma ou do tamanho da tela |
| `build` | Sempre que precisar | Só montar peças |
| `didUpdateWidget` | A mãe se redesenhou e mandou uma descrição nova | Reagir se um parâmetro mudou |
| `dispose` | Uma vez, na saída | Cancelar, fechar, desligar |

- No `initState` e no `didUpdateWidget`, o **`super` vem primeiro**. No `dispose`, **por último**.
- `initState` **não** pode ser `async`. Precisa esperar algo? Chame ali um segundo método, este sim `async`.
- `didUpdateWidget` roda **mesmo que nada tenha mudado**. Compare antes de agir: `if (antigo.titulo != widget.titulo) _buscar();`.

## Desligar o que foi ligado

Regra: tudo o que o State **cria** e que continua vivo sozinho precisa de uma linha no `dispose`.

| Você criou | No `dispose` |
| --- | --- |
| `TextEditingController`, `ScrollController`, `FocusNode` | `.dispose()` |
| `AnimationController` | `.dispose()` |
| `Timer`, `StreamSubscription` | `.cancel()` |
| Ouvinte com `addListener` | `removeListener` |

Esqueceu? O relógio continua contando, segurando na memória uma tela que ninguém vê. É um [vazamento](/conceitos/memoria-e-vazamentos-no-flutter).

## A resposta que chegou tarde

A pessoa abre a tela, desiste e volta. Um segundo depois, o servidor responde, e o código tenta mudar uma tela que já se foi:

```dart avaliacoes.dart
import 'package:flutter/widgets.dart';

class Avaliacoes extends StatefulWidget {
  const Avaliacoes({super.key});

  @override
  State<Avaliacoes> createState() => _AvaliacoesState();
}

class _AvaliacoesState extends State<Avaliacoes> {
  int? _nota;

  @override
  void initState() {
    super.initState();
    _buscar();
  }

  Future<void> _buscar() async {
    await Future<void>.delayed(const Duration(seconds: 1));
    setState(() => _nota = 5);
  }

  @override
  Widget build(BuildContext context) => Text('$_nota', textDirection: TextDirection.ltr);
}
```

```text A primeira linha do erro
setState() called after dispose(): _AvaliacoesState(lifecycle state: defunct, not mounted)
```

A propriedade **`mounted`** diz se o State ainda está na tela. A correção é uma linha, depois de **cada** `await`:

```dart
Future<void> _buscar() async {
  final nota = await servidor.nota();
  if (!mounted) return;
  setState(() => _nota = nota);
}
```

> [!sim] Crie no initState, use no build
>
> Controlador criado dentro do `build` é refeito a cada desenho, e o texto digitado some. Nasce uma vez, morre uma vez.

> [!nao] Buscar dados no build
>
> O `build` roda quando o teclado abre, quando o tema muda, quando a mãe se mexe. Cada vez seria uma ida ao servidor.

> [!atencao] dispose não é uma promessa
>
> Se o sistema encerrar o aplicativo para liberar memória, o processo acaba sem chamar `dispose`. Ele serve para soltar recursos, e não para salvar o rascunho da pessoa. Salve quando o texto muda ou quando o aplicativo vai para segundo plano, que um `AppLifecycleListener` avisa.
