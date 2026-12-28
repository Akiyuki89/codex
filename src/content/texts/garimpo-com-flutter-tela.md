> [!definicao]
>
> A busca já responde rápido. Falta a tela não estragar isso. No Flutter, o custo está em **quantos widgets são refeitos** a cada letra e a cada rolagem. A meta deste artigo é uma só: o trabalho depende do que **aparece**, e nunca do tamanho do acervo.

> [!analogia] A paisagem na janela do trem
>
> Da janela do trem você vê uma casa, um boi, um rio. A estrada inteira tem mil quilômetros, e nada disso precisa caber no vagão. Se todos os dormentes têm **o mesmo tamanho**, dá até para saber onde está o quilômetro 700 sem passar por eles: basta multiplicar. Se cada um tivesse uma medida, só contando um por um.

```animacao
janela-do-trem-fl
```

## O estado da busca

```dart app/lib/busca.dart
import 'dart:typed_data';

import 'package:aplicacao/aplicacao.dart';
import 'package:flutter/foundation.dart';
import 'package:regras/regras.dart';

/// O que a lista mostra. A busca roda aqui mesmo, na hora: ela é tão curta que
/// adiá-la ou mandá-la para outro isolate só acrescentaria espera.
class Busca extends ChangeNotifier {
  Busca(this._acervo);

  final AcervoLocal _acervo;
  Uint32List _achados = Uint32List(0);
  var _termo = '';

  /// Por que ainda não há acervo na tela. Nulo se há.
  String? aviso = 'Abrindo o acervo…';

  int get total => _achados.length;

  /// Lê do arquivo só o livro que vai aparecer.
  Exemplar livro(int linha) => _acervo.estante!.exemplar(_achados[linha]);
  Exemplar? comCodigo(int codigo) => _acervo.estante?.comCodigo(codigo);

  void digitar(String termo) {
    if (termo == _termo) return;
    _termo = termo;
    _refazer();
  }

  /// Mostra o que está no aparelho e, enquanto isso, busca o que mudou.
  Future<void> abrir() async {
    if (await _acervo.abrir() != null) _refazer();
    await atualizar();
  }

  Future<void> atualizar() async {
    try {
      if (await _acervo.atualizar()) _refazer();
    } on SemResposta {
      _avisar('Sem internet. O acervo precisa dela só na primeira vez.');
    } on FormatException {
      _avisar('O acervo novo pede uma versão mais nova do aplicativo.');
    }
  }

  void _avisar(String texto) {
    if (_acervo.estante != null) return; // com acervo na tela, a falha não atrapalha ninguém
    aviso = texto;
    notifyListeners();
  }

  void _refazer() {
    // Os números achados só valem para esta estante: os dois mudam juntos.
    _achados = _acervo.estante?.procurar(_termo) ?? Uint32List(0);
    aviso = _acervo.estante == null ? aviso : null;
    notifyListeners();
  }
}
```

O que olhar:

- **Não há espera nem isolate.** Cada letra procura na hora, porque a [busca](/conceitos/garimpo-com-flutter-busca) leva centésimos de milésimo. O código que não existe também não quebra.
- **`livro(linha)`** lê do arquivo só o que vai aparecer.
- **O aviso só surge sem acervo.** Se há livros na tela e a atualização falhou, ninguém precisa saber.
- **`on FormatException`** cuida do futuro: um formato novo chega a um aplicativo velho, e ele segue com o acervo que tem.

## A tela

```dart app/lib/tela_do_acervo.dart
import 'dart:async';

import 'package:aplicacao/aplicacao.dart';
import 'package:flutter/services.dart';
import 'package:material_ui/material_ui.dart';

import 'busca.dart';
import 'entrar.dart';
import 'ficha_do_livro.dart';
import 'linha_do_livro.dart';
import 'lista_de_pedidos.dart';

/// A tela principal: a busca, a lista e, se houver largura, o livro ao lado.
class TelaDoAcervo extends StatefulWidget {
  const TelaDoAcervo({required this.busca, required this.meus, required this.portaria, super.key});

  final Busca busca;
  final MeusPedidos meus;
  final Portaria portaria;

  @override
  State<TelaDoAcervo> createState() => _TelaDoAcervoState();
}

class _TelaDoAcervoState extends State<TelaDoAcervo> {
  static const larguraDeDuas = 840.0;

  final _campo = TextEditingController();
  final _rolagem = ScrollController();
  final _escolhida = ValueNotifier<int?>(null); // a linha marcada pelas setas ou pelo toque
  late final _carteiro = Carteiro(widget.meus, precisaEntrar: _pedirEntrada);
  late final AppLifecycleListener _vida;
  var _entrando = false;

  @override
  void initState() {
    super.initState();
    unawaited(widget.busca.abrir());
    unawaited(_carteiro.tentar());
    _vida = AppLifecycleListener(
      onResume: () {
        unawaited(widget.busca.atualizar());
        unawaited(_carteiro.tentar());
      },
    );
  }

  @override
  void dispose() {
    _vida.dispose();
    _carteiro.parar();
    _campo.dispose();
    _rolagem.dispose();
    _escolhida.dispose();
    super.dispose();
  }

  void _digitar(String termo) {
    _escolhida.value = null;
    widget.busca.digitar(termo);
    if (_rolagem.hasClients) _rolagem.jumpTo(0);
  }

  Future<void> _pedirEntrada() async {
    if (_entrando || !mounted) return;
    _entrando = true;
    final entrou = await showDialog<bool>(
      context: context,
      builder: (_) => Entrar(portaria: widget.portaria),
    );
    _entrando = false;
    if (entrou ?? false) unawaited(_carteiro.tentar());
  }

  Widget _ficha(int linha) => FichaDoLivro(
    key: ValueKey(widget.busca.livro(linha).codigo),
    livro: widget.busca.livro(linha),
    meus: widget.meus,
    aoMexer: _carteiro.tentar,
  );

  void _abrir(int linha, {required bool duas}) {
    _escolhida.value = linha;
    if (duas) return;
    final ficha = _ficha(linha);
    Navigator.of(context).push(
      MaterialPageRoute<void>(
        builder: (_) => Scaffold(appBar: AppBar(), body: ficha),
      ),
    );
  }

  void _andar(int passo, double altura) {
    if (widget.busca.total == 0) return;
    final linha = ((_escolhida.value ?? -1) + passo).clamp(0, widget.busca.total - 1);
    _escolhida.value = linha;
    // Rola só o necessário para a linha marcada aparecer inteira.
    final p = _rolagem.position;
    final topo = linha * altura;
    if (topo < p.pixels) p.jumpTo(topo);
    if (topo + altura > p.pixels + p.viewportDimension) p.jumpTo(topo + altura - p.viewportDimension);
  }

  @override
  Widget build(BuildContext context) {
    final duas = MediaQuery.widthOf(context) >= larguraDeDuas;
    // Quem usa letra grande ganha linhas mais altas, e não texto cortado.
    final altura = MediaQuery.textScalerOf(context).scale(1) * 48 + 28;
    final lista = CallbackShortcuts(
      bindings: {
        const SingleActivator(LogicalKeyboardKey.arrowDown): () => _andar(1, altura),
        const SingleActivator(LogicalKeyboardKey.arrowUp): () => _andar(-1, altura),
        const SingleActivator(LogicalKeyboardKey.escape): () {
          _campo.clear();
          _digitar('');
        },
      },
      child: Column(
        children: [
          Padding(
            padding: const EdgeInsets.fromLTRB(16, 8, 16, 0),
            child: TextField(
              controller: _campo,
              autofocus: duas, // no celular, o teclado taparia a lista
              textInputAction: TextInputAction.search,
              decoration: const InputDecoration(
                labelText: 'Título ou autor',
                prefixIcon: Icon(Icons.search),
                border: OutlineInputBorder(),
              ),
              onChanged: _digitar,
              onSubmitted: (_) {
                if (widget.busca.total > 0) _abrir(_escolhida.value ?? 0, duas: duas);
              },
            ),
          ),
          Expanded(
            child: ListenableBuilder(
              listenable: widget.busca,
              builder: (context, _) => _resultado(duas, altura),
            ),
          ),
        ],
      ),
    );
    return Scaffold(
      appBar: AppBar(
        title: const Text('Garimpo do Sebinho'),
        actions: [
          // Só a figura: com letra grande, o texto não cabe ao lado do título.
          IconButton(
            icon: const Icon(Icons.bookmark_outline),
            tooltip: 'Meus pedidos',
            onPressed: () => Navigator.of(context).push(
              MaterialPageRoute<void>(
                builder: (_) => ListaDePedidos(meus: widget.meus, aoMexer: _carteiro.tentar),
              ),
            ),
          ),
        ],
      ),
      body: duas
          ? Row(
              children: [
                SizedBox(width: 420, child: lista),
                const VerticalDivider(width: 1),
                Expanded(
                  child: ListenableBuilder(
                    listenable: Listenable.merge([_escolhida, widget.busca]),
                    builder: (_, _) => switch (_escolhida.value) {
                      final linha? when linha < widget.busca.total => _ficha(linha),
                      _ => const Center(child: Text('Escolha um livro da lista.')),
                    },
                  ),
                ),
              ],
            )
          : lista,
    );
  }

  Widget _resultado(bool duas, double altura) {
    final busca = widget.busca;
    if (busca.aviso case final aviso?) return Center(child: Text(aviso, textAlign: TextAlign.center));
    final n = busca.total;
    return Column(
      children: [
        Padding(
          padding: const EdgeInsets.all(8),
          // O leitor de tela fala o resultado sem a pessoa sair do campo.
          child: Semantics(
            liveRegion: true,
            child: Text(switch (n) { 0 => 'Nenhum livro', 1 => '1 livro', _ => '${_comPonto(n)} livros' }),
          ),
        ),
        Expanded(
          child: ListView.builder(
            controller: _rolagem,
            itemCount: n,
            itemExtent: altura, // todas iguais: pular para o fim não mede as do meio
            itemBuilder: (_, i) => LinhaDoLivro(
              livro: busca.livro(i),
              linha: i,
              escolhida: _escolhida,
              aoTocar: () => _abrir(i, duas: duas),
            ),
          ),
        ),
      ],
    );
  }
}

String _comPonto(int n) => n < 1000 ? '$n' : '${n ~/ 1000}.${'${n % 1000}'.padLeft(3, '0')}';
```

O que olhar:

- **Quem escuta o quê.** O campo e a barra não escutam ninguém. Só a lista fica dentro do `ListenableBuilder`. Digitar não refaz o que não mudou.
- **`itemExtent`** é o dormente de tamanho igual. Ele cresce com a letra da pessoa, por meio do `textScaler`.
- **`AppLifecycleListener`** tenta entregar os pedidos e buscar novidades quando o aplicativo volta para a frente.
- **`larguraDeDuas`** decide entre uma e duas colunas pela largura da **janela**. Um celular deitado, um tablet e uma janela estreita no computador são tratados pelo que mostram, e não pelo nome.
- **`_entrando`** impede duas perguntas de e-mail, uma em cima da outra.

## Uma linha

```dart app/lib/linha_do_livro.dart
import 'package:flutter/foundation.dart';
import 'package:material_ui/material_ui.dart';
import 'package:regras/regras.dart';

import 'capa_de_papel.dart';

class LinhaDoLivro extends StatelessWidget {
  const LinhaDoLivro({
    required this.livro,
    required this.linha,
    required this.escolhida,
    required this.aoTocar,
    super.key,
  });

  final Exemplar livro;
  final int linha;
  final ValueListenable<int?> escolhida;
  final VoidCallback aoTocar;

  @override
  Widget build(BuildContext context) {
    final tema = Theme.of(context);
    final conteudo = Padding(
      padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 6),
      child: Row(
        children: [
          CapaDePapel(titulo: livro.titulo),
          const SizedBox(width: 12),
          Expanded(
            child: Column(
              mainAxisAlignment: MainAxisAlignment.center,
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(livro.titulo, maxLines: 1, overflow: TextOverflow.ellipsis, style: tema.textTheme.titleMedium),
                Text(
                  '${livro.autor} · ${livro.casa}',
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                  style: tema.textTheme.bodyMedium,
                ),
              ],
            ),
          ),
        ],
      ),
    );
    // Só o fundo escuta a escolha: a seta muda duas linhas, e não refaz os textos.
    return ValueListenableBuilder(
      valueListenable: escolhida,
      child: conteudo,
      builder: (_, atual, conteudo) => MergeSemantics(
        child: Semantics(
          selected: atual == linha,
          child: Material(
            color: atual == linha ? tema.colorScheme.secondaryContainer : Colors.transparent,
            child: InkWell(onTap: aoTocar, child: conteudo),
          ),
        ),
      ),
    );
  }
}
```

O `child` do `ValueListenableBuilder` é o segredo da seta. O conteúdo é montado uma vez e **reaproveitado**. Quando a escolha muda, cada linha visível troca só o fundo.

## A capa desenhada

```dart app/lib/capa_de_papel.dart
import 'package:material_ui/material_ui.dart';

/// A capa desenhada: cor e faixas tiradas do título. Não pede nada à rede, não
/// abre figura nenhuma, e o mesmo título tem sempre a mesma cara.
class CapaDePapel extends StatelessWidget {
  const CapaDePapel({required this.titulo, this.altura = 52, super.key});
  final String titulo;
  final double altura;

  @override
  Widget build(BuildContext context) => ExcludeSemantics(
    child: CustomPaint(
      size: Size(altura * 0.68, altura),
      painter: _Capa(titulo.codeUnits.fold(7, (soma, letra) => (soma * 31 + letra) & 0xffffff)),
    ),
  );
}

class _Capa extends CustomPainter {
  const _Capa(this.sorte);
  final int sorte;

  @override
  void paint(Canvas canvas, Size size) {
    final cor = HSLColor.fromAHSL(1, (sorte % 360).toDouble(), 0.35, 0.42);
    final papel = Paint()..color = cor.toColor();
    final tinta = Paint()..color = cor.withLightness(0.75).toColor();
    canvas.drawRRect(RRect.fromRectAndRadius(Offset.zero & size, const Radius.circular(3)), papel);
    canvas.drawRect(Rect.fromLTWH(size.width * 0.1, 0, 1.5, size.height), tinta); // a lombada
    final faixas = 1 + (sorte >> 9) % 3;
    for (var i = 0; i < faixas; i++) {
      final y = size.height * (0.2 + ((sorte >> 12) % 4) * 0.1) + i * size.height * 0.09;
      canvas.drawRect(Rect.fromLTWH(size.width * 0.25, y, size.width * 0.6, size.height * 0.04), tinta);
    }
  }

  @override
  bool shouldRepaint(_Capa antiga) => antiga.sorte != sorte;
}
```

Sebo raramente tem foto de cada exemplar. No lugar de um retângulo cinza, a capa sai do próprio título: cor e faixas são contas com as letras. Não há pedido à rede nem figura para abrir, e dois exemplares iguais têm a mesma cara. O dia em que houver fotos, vale ler sobre [imagens no tamanho certo](/conceitos/imagens-no-tamanho-certo-no-flutter).

## A ficha do livro

```dart app/lib/ficha_do_livro.dart
import 'dart:async';

import 'package:aplicacao/aplicacao.dart';
import 'package:material_ui/material_ui.dart';
import 'package:regras/regras.dart';

import 'capa_de_papel.dart';
import 'situacao.dart';

class FichaDoLivro extends StatelessWidget {
  const FichaDoLivro({required this.livro, required this.meus, required this.aoMexer, super.key});

  final Exemplar livro;
  final MeusPedidos meus;
  final Future<void> Function() aoMexer;

  Future<void> _mexer(Future<void> Function() o) async {
    await o(); // primeiro no disco
    unawaited(aoMexer()); // depois, a rede, sem prender a tela
  }

  @override
  Widget build(BuildContext context) {
    final letras = Theme.of(context).textTheme;
    return ListView(
      padding: const EdgeInsets.all(24),
      children: [
        Center(child: CapaDePapel(titulo: livro.titulo, altura: 220)),
        const SizedBox(height: 24),
        Semantics(header: true, child: Text(livro.titulo, style: letras.headlineSmall)),
        Text(livro.autor, style: letras.titleMedium),
        const SizedBox(height: 8),
        Text('Edição de ${livro.ano}. Exemplar único, em ${livro.casa}.'),
        const SizedBox(height: 24),
        StreamBuilder(
          stream: meus.mudancas,
          builder: (context, _) {
            final p = meus.de(livro.codigo);
            final aberto = p != null && emAberto(p);
            return Column(
              children: [
                if (p != null)
                  Padding(
                    padding: const EdgeInsets.only(bottom: 12),
                    child: Semantics(liveRegion: true, child: Text(comoEsta(p))),
                  ),
                if (!aberto)
                  FilledButton.icon(
                    icon: const Icon(Icons.bookmark_add_outlined),
                    label: const Text('Quero este'),
                    onPressed: () => _mexer(() => meus.querer(livro.codigo, livro.titulo)),
                  )
                else if (p.situacao != Situacao.retirado)
                  OutlinedButton(
                    onPressed: () => _mexer(() => meus.desistir(p.id)),
                    child: const Text('Desistir'),
                  ),
              ],
            );
          },
        ),
      ],
    );
  }
}
```

Repare em `_mexer`: ele espera o **disco**, e não a rede. A tela muda na hora, com ou sem internet, e a frase conta a verdade.

## Contar em vez de achar

O Flutter avisa cada widget refeito, por meio de `debugOnRebuildDirtyWidget`. Contamos a nossa tela e uma versão ingênua, em um `flutter test` com os 60 mil livros:

| O que se fez | Ingênua, com `ListView.builder` | Nossa |
| --- | --- | --- |
| Abrir | 674 widgets, 13 linhas | 614 widgets, 12 linhas |
| Digitar uma letra | 513 widgets, 13 linhas | 382 widgets, 12 linhas |
| Pular para o fim | Não terminou | 344 widgets, 12 linhas |
| Uma seta para baixo | Não tem | 291 widgets, nenhuma linha |

Digitar melhorou pouco: um quarto a menos. O `ListView.builder` já faz a maior parte do serviço. A diferença grande está no **pulo**, que é o que acontece quando alguém arrasta a barra de rolagem. O [último artigo](/conceitos/garimpo-com-flutter-desempenho-e-entrega) conta como descobrimos isso do pior jeito.

## Todo mundo usa

Um teste monta a tela com 320 pontos de largura e **letra em 200%**. Ele confere tamanho de toque, nome dos botões e contraste, e falha se algo estourar:

```dart app/test/app_test.dart (trecho)
await abrir(t, tela: tela, letra: 2);
await expectLater(t, meetsGuideline(androidTapTargetGuideline));
await expectLater(t, meetsGuideline(labeledTapTargetGuideline));
await expectLater(t, meetsGuideline(textContrastGuideline));
```

Ele falhou na primeira vez. O botão “Meus pedidos”, com texto, passava 47 pontos da borda. Virou uma figura com `tooltip`, que o leitor de tela lê do mesmo jeito.

A frase com o número de livros é uma **região viva**: o leitor de tela fala “2.288 livros” sem tirar a pessoa do campo. E a capa fica de fora, porque é enfeite.

```text flutter test
00:02 +7: All tests passed!
```

> [!nao] Medir a altura depois
>
> Deixar o `itemExtent` de fora “porque a linha pode crescer” parece cuidado. Mas aí a lista precisa medir cada linha para saber onde está a seguinte. Se a altura varia com a letra, **calcule-a** a partir da letra, como aqui.

> [!atencao] Uma linha só para o título
>
> Com altura igual para todos, títulos longos terminam em reticências. Quem procura entre três edições quase iguais precisa abrir uma por uma. Preferimos a rolagem firme e deixamos o título inteiro na ficha.
