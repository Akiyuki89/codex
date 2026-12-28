> [!definicao]
>
> São duas disputas em uma. A primeira é contra a **rede**: o pedido precisa chegar uma vez só, mesmo que o caminho engula mensagens. A segunda é entre **pessoas**: dois pedidos chegam no mesmo instante, e só um pode ganhar. A primeira se resolve no aparelho. A segunda, no servidor.

> [!analogia] O mesário e o caderno de votação
>
> Na seção eleitoral há uma fila e **um caderno**. O mesário acha o seu nome, você assina, e só então vota. Se você sair, ficar em dúvida e voltar perguntando “eu já votei?”, ele olha o caderno: a assinatura está lá. Perguntar de novo não dá um segundo voto. E com um caderno só, **um mesário por vez** escreve nele. Dois cadernos iguais, em duas mesas, seriam um desastre.

```animacao
caderno-do-mesario-fl
```

## O toque vai para o disco

Quem toca em “Quero este” dentro do metrô precisa poder guardar o celular. A **caixa de saída** anota o desejo no disco, e a entrega acontece quando der:

```dart pacotes/aplicacao/lib/src/meus_pedidos.dart
import 'dart:async';
import 'dart:convert';
import 'dart:math';
import 'dart:typed_data';

import 'package:regras/regras.dart';

import 'portas.dart';

/// Um pedido meu. [entregue] é falso enquanto o servidor não confirmou o que eu
/// [quero]: ter o livro ou desistir dele.
class const MeuPedido({
  required final String id,
  required final int codigo,
  required final String titulo,
  final bool quero = true,
  final bool entregue = false,
  final Situacao? situacao,
  final int naFrente = 0,
  final DateTime? ate,
  final String? recusa,
}) {
  Map<String, Object?> paraJson() => {
    'id': id,
    'codigo': codigo,
    'titulo': titulo,
    'quero': quero,
    'entregue': entregue,
    'situacao': situacao?.name,
    'naFrente': naFrente,
    'ate': ate?.toIso8601String(),
    'recusa': recusa,
  };

  static MeuPedido doJson(Map<String, Object?> j) => MeuPedido(
    id: j['id']! as String,
    codigo: j['codigo']! as int,
    titulo: j['titulo']! as String,
    quero: j['quero']! as bool,
    entregue: j['entregue']! as bool,
    situacao: Situacao.values.asNameMap()[j['situacao']],
    naFrente: j['naFrente']! as int,
    ate: DateTime.tryParse(j['ate'] as String? ?? ''),
    recusa: j['recusa'] as String?,
  );
}

/// A caixa de saída. O toque da pessoa vai para o disco, e só depois para a rede.
class MeusPedidos {
  MeusPedidos(this._guarda, this._central, {Random? sorte})
    : _sorte = sorte ?? Random.secure();

  final Guarda _guarda;
  final Central _central;
  final Random _sorte;
  final _mudou = StreamController<List<MeuPedido>>.broadcast();

  var _pedidos = <String, MeuPedido>{};
  Future<void> _gravando = Future.value();
  Future<bool>? _entregando;

  List<MeuPedido> get todos => List.unmodifiable(_pedidos.values);
  Stream<List<MeuPedido>> get mudancas => _mudou.stream;

  /// O que a tela mostra para um exemplar: o pedido mais novo dele.
  MeuPedido? de(int codigo) => _pedidos.values.where((p) => p.codigo == codigo).lastOrNull;

  Future<void> abrir() async {
    final bytes = await _guarda.ler('pedidos');
    if (bytes == null) return;
    final lista = jsonDecode(utf8.decode(bytes)) as List<Object?>;
    _pedidos = {
      for (final j in lista.cast<Map<String, Object?>>()) j['id']! as String: MeuPedido.doJson(j),
    };
    _mudou.add(todos);
  }

  Future<void> querer(int codigo, String titulo) async {
    final atual = de(codigo);
    final emAberto = atual != null && atual.quero && atual.recusa == null && (atual.situacao?.vivo ?? true);
    if (emAberto) return; // dois toques, um pedido
    await _trocar(MeuPedido(id: _novoId(), codigo: codigo, titulo: titulo));
  }

  Future<void> desistir(String id) async {
    final p = _pedidos[id];
    if (p == null || !p.quero) return;
    await _trocar(
      MeuPedido(id: id, codigo: p.codigo, titulo: p.titulo, quero: false, situacao: p.situacao),
    );
  }

  /// Entrega o que falta. Chamadas ao mesmo tempo esperam a mesma viagem.
  /// Devolve true se não sobrou nada por entregar.
  Future<bool> entregar() => _entregando ??= _entregar().whenComplete(() => _entregando = null);

  Future<bool> _entregar() async {
    while (true) {
      await _gravando; // nada sai pela rede antes de estar no disco
      final p = todos.where((p) => !p.entregue).firstOrNull;
      if (p == null) return true;
      try {
        final r = p.quero
            ? await _central.pedir(p.id, p.codigo)
            : await _central.desistir(p.id, p.codigo);
        await _anotar(p, r);
      } on Recusado catch (e) {
        await _anotarRecusa(p, e.motivo);
      } on SemResposta {
        return false; // a rede caiu: os outros esperam junto
      }
    }
  }

  /// Pergunta de novo como estão os pedidos vivos. Pedir de novo é perguntar.
  Future<void> conferir() async {
    for (final p in todos.where((p) => p.entregue && p.quero && (p.situacao?.vivo ?? false))) {
      try {
        await _anotar(p, await _central.pedir(p.id, p.codigo));
      } on Recusado catch (e) {
        await _anotarRecusa(p, e.motivo);
      }
    }
  }

  Future<void> _anotar(MeuPedido enviado, Resposta r) async {
    // A pessoa pode ter desistido enquanto a resposta voltava. Vale o último toque.
    if (_pedidos[enviado.id]?.quero != enviado.quero) return;
    if (r.id != enviado.id) _pedidos.remove(enviado.id);
    await _trocar(
      MeuPedido(
        id: r.id,
        codigo: enviado.codigo,
        titulo: enviado.titulo,
        quero: enviado.quero,
        entregue: true,
        situacao: r.situacao,
        naFrente: r.naFrente,
        ate: r.ate,
      ),
    );
  }

  Future<void> _anotarRecusa(MeuPedido p, String motivo) async {
    if (_pedidos[p.id]?.quero != p.quero) return;
    await _trocar(
      MeuPedido(id: p.id, codigo: p.codigo, titulo: p.titulo, quero: p.quero, entregue: true, recusa: motivo),
    );
  }

  Future<void> _trocar(MeuPedido p) {
    _pedidos[p.id] = p;
    final bytes = utf8.encode(jsonEncode([for (final p in _pedidos.values) p.paraJson()]));
    // Uma gravação por vez, na ordem dos toques. A tela só muda depois do disco.
    return _gravando = _gravando.catchError((_) {}).then((_) async {
      await _guarda.gravar('pedidos', bytes);
      _mudou.add(todos);
    });
  }

  String _novoId() {
    final bytes = Uint8List.fromList([for (var i = 0; i < 16; i++) _sorte.nextInt(256)]);
    return [for (final b in bytes) b.toRadixString(16).padLeft(2, '0')].join();
  }
}
```

O que olhar:

- **`quero` e `entregue`.** O primeiro é o que a pessoa deseja. O segundo diz se o servidor já sabe. Guardar os dois separados permite mudar de ideia no meio da viagem.
- **`_novoId`** sorteia 16 bytes. O número existe antes de qualquer resposta, e é ele que torna a repetição inofensiva. O nome disso é [idempotência](/conceitos/idempotencia-end-to-end).
- **`await _gravando`**, antes de cada envio. Se o pedido saísse antes de estar no disco e o aplicativo morresse, o servidor teria separado um livro que este aparelho não conhece.
- **`_entregando ??=`** faz duas chamadas ao mesmo tempo esperarem a **mesma** viagem.
- **`_anotar`** joga fora a resposta velha. A Lia desistiu enquanto o “separado” ainda voltava: vale o último toque.

## Quando tentar de novo

```dart pacotes/aplicacao/lib/src/carteiro.dart
import 'dart:async';
import 'dart:math';

import 'meus_pedidos.dart';
import 'portas.dart';

/// Decide quando tentar de novo. Cada falha dobra a espera, até um minuto. Um toque
/// da pessoa, ou a volta ao aplicativo, tenta na hora.
class Carteiro {
  Carteiro(this._meus, {required this.precisaEntrar, Random? sorte}) : _sorte = sorte ?? Random();

  final MeusPedidos _meus;
  final void Function() precisaEntrar;
  final Random _sorte;

  Timer? _proxima;
  var _falhas = 0;

  Future<void> tentar() async {
    _proxima?.cancel();
    try {
      if (!await _meus.entregar()) return _marcar(min(60, 1 << min(_falhas++, 6)));
      _falhas = 0;
      await _meus.conferir();
    } on PrecisaEntrar {
      return precisaEntrar();
    } on SemResposta {
      // Nada por entregar: basta perguntar de novo na próxima volta.
    }
    if (_meus.todos.any((p) => p.quero && (p.situacao?.vivo ?? false))) _marcar(60);
  }

  /// Metade da espera é fixa e metade é sorteada. Sem o sorteio, todos os aparelhos
  /// voltariam juntos quando o servidor acordasse, e o derrubariam outra vez.
  void _marcar(int segundos) {
    _proxima?.cancel();
    _proxima = Timer(Duration(milliseconds: segundos * 500 + _sorte.nextInt(segundos * 500)), tentar);
  }

  void parar() => _proxima?.cancel();
}
```

As esperas crescem: até 1 segundo, até 2, até 4, e assim até 1 minuto. Em dez minutos sem rede são cerca de vinte tentativas, e não seiscentas. A bateria agradece.

## Uma decisão por vez

No servidor, este é o arquivo mais importante do projeto:

```dart servidor/lib/src/livro_de_pedidos.dart
import 'package:regras/regras.dart';
import 'package:sqlite3/sqlite3.dart';

/// O pedido foi entendido e negado.
class Negado implements Exception {
  const Negado(this.motivo);
  final String motivo;
}

/// Abre o banco. FULL faz o "é seu" esperar o disco: depois dele, nem queda de luz desfaz.
Database abrirBanco(String caminho) => sqlite3.open(caminho)
  ..execute('PRAGMA busy_timeout = 5000')
  ..execute('PRAGMA journal_mode = WAL')
  ..execute('PRAGMA synchronous = FULL')
  ..execute('PRAGMA foreign_keys = ON')
  ..execute('''
    CREATE TABLE IF NOT EXISTS leitores (
      id INTEGER PRIMARY KEY,
      email TEXT NOT NULL UNIQUE,
      atendente INTEGER NOT NULL DEFAULT 0
    ) STRICT;
    CREATE TABLE IF NOT EXISTS pedidos (
      ordem INTEGER PRIMARY KEY,
      id TEXT NOT NULL UNIQUE,
      exemplar INTEGER NOT NULL,
      leitor INTEGER NOT NULL REFERENCES leitores (id) ON DELETE CASCADE,
      situacao TEXT NOT NULL,
      ate INTEGER
    ) STRICT;
    CREATE INDEX IF NOT EXISTS por_exemplar ON pedidos (exemplar, ordem);
    CREATE INDEX IF NOT EXISTS por_leitor ON pedidos (leitor);
    -- A última tranca: mesmo com um defeito no código, dois não ficam com o livro.
    CREATE UNIQUE INDEX IF NOT EXISTS um_por_vez ON pedidos (exemplar)
      WHERE situacao IN ('separado', 'retirado');
  ''');

/// Toda mudança tranca o banco, lê a fila, aplica a regra e grava o que mudou.
class LivroDePedidos {
  LivroDePedidos(this._banco, {DateTime Function()? agora}) : _agora = agora ?? DateTime.now;

  final Database _banco;
  final DateTime Function() _agora;

  /// Devolve o pedido que vale para o leitor, que pode ser um anterior.
  (Pedido, int naFrente) pedir(String id, int exemplar, String leitor) => _mudar(exemplar, (fila) {
    _conferirDono(id, exemplar, leitor);
    final novo = fila.com(id) == null && fila.doLeitor(leitor) == null;
    if (novo && _vivosDe(leitor) >= Fila.maximoPorLeitor) {
      throw const Negado('São no máximo ${Fila.maximoPorLeitor} pedidos por pessoa.');
    }
    final depois = fila.pedir(id, leitor, _agora());
    return (depois, depois.doLeitor(leitor) ?? depois.com(id)!);
  });

  (Pedido, int naFrente) desistir(String id, int exemplar, String leitor) =>
      _mudar(exemplar, (fila) {
        _conferirDono(id, exemplar, leitor);
        final depois = fila.desistir(id, leitor, _agora());
        return (depois, depois.com(id)!);
      });

  /// No balcão, com o livro na mão.
  (Pedido, int naFrente) noBalcao(String id, {required bool devolvendo}) {
    final linha = _banco.select('SELECT exemplar FROM pedidos WHERE id = ?', [id]).firstOrNull;
    if (linha == null) throw const Negado('Pedido desconhecido.');
    return _mudar(linha['exemplar'] as int, (fila) {
      final depois = devolvendo ? fila.devolver(id, _agora()) : fila.retirar(id, _agora());
      final p = depois.com(id)!;
      final certa = devolvendo ? Situacao.devolvido : Situacao.retirado;
      if (p.situacao != certa) throw Negado('O pedido está como ${p.situacao.name}.');
      return (depois, p);
    });
  }

  /// Passa adiante o que venceu. Um relógio chama de minuto em minuto.
  int varrer() {
    final vencidos = _banco.select(
      "SELECT exemplar FROM pedidos WHERE situacao = 'separado' AND ate <= ?",
      [_agora().millisecondsSinceEpoch],
    );
    for (final v in vencidos) {
      _mudar(v['exemplar'] as int, (fila) {
        final depois = fila.acertar(_agora());
        return (depois, depois.pedidos.first);
      });
    }
    return vencidos.length;
  }

  Fila fila(int exemplar) => Fila([
    for (final l in _banco.select(
      'SELECT id, leitor, situacao, ate FROM pedidos WHERE exemplar = ? ORDER BY ordem',
      [exemplar],
    ))
      Pedido(
        id: l['id'] as String,
        leitor: '${l['leitor']}',
        situacao: Situacao.values.byName(l['situacao'] as String),
        ate: switch (l['ate']) {
          final int ms => DateTime.fromMillisecondsSinceEpoch(ms, isUtc: true),
          _ => null,
        },
      ),
  ]);

  (Pedido, int) _mudar(int exemplar, (Fila, Pedido) Function(Fila) regra) {
    // IMMEDIATE tranca antes de ler: ninguém mais decide enquanto esta fila é lida.
    _banco.execute('BEGIN IMMEDIATE');
    try {
      final antes = fila(exemplar);
      final (depois, pedido) = regra(antes);
      _gravar(exemplar, antes, depois);
      _banco.execute('COMMIT');
      return (pedido, depois.naFrente(pedido));
    } catch (_) {
      _banco.execute('ROLLBACK');
      rethrow;
    }
  }

  void _gravar(int exemplar, Fila antes, Fila depois) {
    for (final (i, p) in depois.pedidos.indexed) {
      final ate = p.ate?.millisecondsSinceEpoch;
      if (i >= antes.pedidos.length) {
        _banco.execute(
          'INSERT INTO pedidos (id, exemplar, leitor, situacao, ate) VALUES (?, ?, ?, ?, ?)',
          [p.id, exemplar, int.parse(p.leitor), p.situacao.name, ate],
        );
      } else if (antes.pedidos[i].situacao != p.situacao) {
        _banco.execute('UPDATE pedidos SET situacao = ?, ate = ? WHERE id = ?', [
          p.situacao.name,
          ate,
          p.id,
        ]);
      }
    }
  }

  void _conferirDono(String id, int exemplar, String leitor) {
    final l = _banco.select('SELECT exemplar, leitor FROM pedidos WHERE id = ?', [id]).firstOrNull;
    if (l != null && (l['exemplar'] != exemplar || '${l['leitor']}' != leitor)) {
      throw const Negado('Este número de pedido já tem outro uso.');
    }
  }

  int _vivosDe(String leitor) => _banco.select(
    "SELECT count(*) AS n FROM pedidos WHERE leitor = ? AND situacao IN ('esperando', 'separado', 'retirado')",
    [int.parse(leitor)],
  ).first['n'] as int;
}
```

Há três camadas de proteção, uma atrás da outra:

1. **`BEGIN IMMEDIATE`** tranca o banco **antes** de ler. Um `BEGIN` comum só tranca na hora de escrever, quando a leitura já pode estar velha.
2. **A regra** recebe a fila, decide e devolve outra. É a mesma `Fila` dos testes.
3. **O índice `um_por_vez`** faz o próprio banco recusar um segundo dono. Ele só olha as linhas com o livro na mão de alguém, por causa do `WHERE`.

A terceira parece exagero, até o dia em que alguém escrever um script de manutenção que não passa pela regra.

Outra linha discreta é `synchronous = FULL`. Com ela, o “é seu” só sai **depois** de o disco confirmar. Um pedido custa 0,34 ms no lugar de 0,03. É o preço de não voltar atrás no que se prometeu.

## Dois processos, dois mil livros

Para ver a disputa de verdade, dois processos abrem o mesmo arquivo de banco e pedem os mesmos livros, com a mesma largada:

```dart provas/bin/disputa.dart
import 'dart:io';

import 'package:servidor/servidor.dart';
import 'package:sqlite3/sqlite3.dart';

const livros = 2000;

/// Dois processos, o mesmo arquivo de banco, os mesmos livros, na mesma ordem.
/// Do jeito ingênuo (olha se está livre e grava) e do nosso.
Future<void> main(List<String> args) async {
  if (args case [final modo, final caminho, final lado, final largada]) {
    return _filho(modo, caminho, int.parse(lado), int.parse(largada));
  }
  for (final modo in ['ingenuo', 'nosso']) {
    final pasta = Directory.systemTemp.createTempSync('disputa');
    final caminho = '${pasta.path}/b.db';
    final banco = abrirBanco(caminho)
      // Dois mil leitores, porque cada um só pode ter três pedidos.
      ..execute('''
        WITH RECURSIVE n(i) AS (SELECT 1 UNION ALL SELECT i + 1 FROM n WHERE i < 2000)
        INSERT INTO leitores (email) SELECT i || '@x.com' FROM n''');
    if (modo == 'ingenuo') banco.execute('DROP INDEX um_por_vez');
    final largada = '${DateTime.now().add(const Duration(seconds: 1)).millisecondsSinceEpoch}';
    final filhos = [
      for (final lado in ['1', '2'])
        await Process.start(
          Platform.resolvedExecutable,
          [modo, caminho, lado, largada],
          mode: ProcessStartMode.inheritStdio,
        ),
    ];
    for (final f in filhos) {
      if (await f.exitCode != 0) throw StateError('um filho falhou');
    }
    final donos = banco.select(
      "SELECT count(*) AS n FROM pedidos WHERE situacao = 'separado' GROUP BY exemplar",
    );
    final dois = donos.where((l) => l['n'] == 2).length;
    final doUm = banco.select(
      "SELECT count(*) AS n FROM pedidos WHERE situacao = 'separado' AND id LIKE '1-%'",
    ).first['n'];
    print('$modo: $livros livros, $dois com DOIS donos (o processo 1 levou $doUm)');
    banco.close();
    pasta.deleteSync(recursive: true);
  }
}

void _filho(String modo, String caminho, int lado, int largada) {
  // O jeito ingênuo abre sem o nosso índice, que recusaria o segundo dono.
  final banco = modo == 'nosso' ? abrirBanco(caminho) : sqlite3.open(caminho)
    ..execute('PRAGMA busy_timeout = 5000');
  final livro = LivroDePedidos(banco);
  for (var e = 1; e <= livros; e++) {
    // Uma largada a cada dois milésimos: os dois chegam juntos a cada livro.
    while (DateTime.now().millisecondsSinceEpoch < largada + 2 * e) {}
    final id = '$lado-$e';
    final leitor = lado + 2 * (e ~/ 3);
    if (modo == 'nosso') {
      livro.pedir(id, e, '$leitor');
    } else {
      final livre = banco.select('SELECT 1 FROM pedidos WHERE exemplar = ?', [e]).isEmpty;
      banco.execute(
        'INSERT INTO pedidos (id, exemplar, leitor, situacao) VALUES (?, ?, ?, ?)',
        [id, e, leitor, livre ? 'separado' : 'esperando'],
      );
    }
  }
  banco.close();
}
```

```text disputa
ingenuo: 2000 livros, 1704 com DOIS donos (o processo 1 levou 1841)
nosso: 2000 livros, 0 com DOIS donos (o processo 1 levou 1003)
```

O jeito ingênuo é o que quase todo mundo escreve primeiro: olha se está livre e, se estiver, grava. Entre **olhar** e **gravar** cabe outra pessoa. Com um usuário de teste, isso nunca aparece.

O número muda a cada rodada: entre 1.700 e 1.900. O nosso foi zero em todas. Repare também na justiça: cada processo levou cerca de metade.

## Dizer a verdade na tela

O que a pessoa lê depende do que **sabemos**, e não do que esperamos:

```dart app/lib/situacao.dart
import 'package:aplicacao/aplicacao.dart';
import 'package:regras/regras.dart';

bool emAberto(MeuPedido p) => p.quero && p.recusa == null && (p.situacao?.vivo ?? true);

/// O pedido, dito por extenso. Nunca promete o que o servidor ainda não confirmou.
String comoEsta(MeuPedido p) {
  if (p.recusa case final motivo?) return motivo;
  if (!p.entregue) {
    return p.quero
        ? 'Anotado neste aparelho. Ainda não está reservado: falta falar com o servidor.'
        : 'Desistência anotada. Ela segue quando houver internet.';
  }
  return switch (p.situacao) {
    Situacao.separado => 'Separado para você até ${_quando(p.ate!.toLocal())}.',
    Situacao.esperando when p.naFrente == 1 => 'Na fila. Há 1 pessoa na sua frente.',
    Situacao.esperando => 'Na fila. Há ${p.naFrente} pessoas na sua frente.',
    Situacao.retirado => 'Com você. Boa leitura!',
    Situacao.devolvido => 'Devolvido. Obrigado!',
    Situacao.venceu => 'O prazo para buscar passou, e o livro seguiu para o próximo.',
    Situacao.desistiu || null => 'Você desistiu deste livro.',
  };
}

String _quando(DateTime d) {
  String dois(int n) => '$n'.padLeft(2, '0');
  return '${dois(d.day)}/${dois(d.month)}, às ${dois(d.hour)}h${dois(d.minute)}';
}
```

E a lista dos pedidos, que usa as mesmas frases:

```dart app/lib/lista_de_pedidos.dart
import 'dart:async';

import 'package:aplicacao/aplicacao.dart';
import 'package:material_ui/material_ui.dart';
import 'package:regras/regras.dart';

import 'capa_de_papel.dart';
import 'situacao.dart';

class ListaDePedidos extends StatelessWidget {
  const ListaDePedidos({required this.meus, required this.aoMexer, super.key});

  final MeusPedidos meus;
  final Future<void> Function() aoMexer;

  @override
  Widget build(BuildContext context) => Scaffold(
    appBar: AppBar(title: const Text('Meus pedidos')),
    body: StreamBuilder(
      stream: meus.mudancas,
      builder: (context, _) {
        final todos = meus.todos.reversed.toList(); // o mais novo no alto
        if (todos.isEmpty) return const Center(child: Text('Você ainda não pediu nenhum livro.'));
        return ListView.builder(
          itemCount: todos.length,
          itemBuilder: (_, i) {
            final p = todos[i];
            return ListTile(
              key: ValueKey(p.id),
              leading: CapaDePapel(titulo: p.titulo),
              title: Text(p.titulo),
              subtitle: Text(comoEsta(p)),
              trailing: emAberto(p) && p.situacao != Situacao.retirado
                  ? IconButton(
                      icon: const Icon(Icons.close),
                      tooltip: 'Desistir de ${p.titulo}',
                      onPressed: () async {
                        await meus.desistir(p.id);
                        unawaited(aoMexer());
                      },
                    )
                  : null,
            );
          },
        );
      },
    ),
  );
}
```

A tela escuta `mudancas`, que só avisa depois de o disco confirmar. Por isso ela nunca mostra um pedido que sumiria ao reabrir.

## Os testes que derrubam a rede

A central de mentira tem dois ganchos, `antes` e `depois` de cada viagem. Com eles, o teste escolhe o instante do desastre:

```dart pacotes/aplicacao/test/aplicacao_test.dart (trecho)
test('desistir com o pedido no ar: vale o último toque', () async {
  final noMeio = Completer<void>(), segue = Completer<void>();
  central.depois = () {
    if (!noMeio.isCompleted) noMeio.complete();
    return segue.future;
  };
  await meus.querer(7, 'Iracema');
  final entrega = meus.entregar();
  await noMeio.future; // o servidor já separou, a resposta ainda não chegou
  await meus.desistir(meus.de(7)!.id);
  segue.complete();
  await entrega;
  expect(central.fila.pedidos.single.situacao, Situacao.desistiu);
  expect(meus.de(7)!.situacao, Situacao.desistiu);
});
```

São 12 testes na aplicação e 10 no servidor.

> [!nao] Tentar de novo com outro número
>
> Sortear o número **dentro** do envio parece igual, e o teste comum passa. Mas a resposta perdida vira um segundo pedido, com outro número, e o servidor não tem como saber que é a mesma pessoa insistindo. O número nasce com o toque, e não com a viagem.

> [!atencao] Um escritor por vez
>
> O SQLite deixa só um processo escrever de cada vez. Aqui, 0,34 ms por pedido dá e sobra para um bairro. Para uma cidade com vários servidores em máquinas diferentes, o caminho é um banco em rede, com as mesmas três camadas. O texto do `BEGIN` muda, e a `Fila` não.
