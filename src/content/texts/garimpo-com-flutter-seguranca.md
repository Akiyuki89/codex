> [!definicao]
>
> Procurar um livro não pede cadastro. Só na hora de **guardar no seu nome** o Garimpo pergunta quem é você. Quanto menos ele souber, menos pode vazar: o servidor conhece um e-mail e uma lista de pedidos. Este artigo segue a ficha de acesso, do e-mail até o cofre do aparelho, e mostra as portas que ficam fechadas.

> [!analogia] A chapelaria do teatro
>
> Você entrega o casaco e recebe uma **ficha numerada**. Na saída, quem mostra a ficha leva o casaco. O atendente não sabe o seu nome, e não precisa. Por isso a ficha fica no bolso de dentro, e não em cima da mesa. E o caderno da chapelaria não tem **cópia** das fichas: tem só um carimbo de cada uma. Quem roubar o caderno não busca casaco nenhum.

```animacao
ficha-da-chapelaria-fl
```

## As ameaças

| Quem | O que tenta | O que encontra |
| --- | --- | --- |
| Curioso com o seu e-mail | Chutar o código de seis números | Dez chances por dia em um milhão: uma em cem mil |
| Quem copiou o banco | Usar as fichas guardadas | Resumos SHA-256, que não voltam a ser ficha |
| Leitor esperto | Desistir do pedido **dos outros** | “Este número de pedido já tem outro uso” |
| Leitor esperto | Chamar a rota do balcão | A mesma resposta de uma rota que não existe |
| Alguém no caminho | Trocar o arquivo do acervo | O HTTPS e, se passar, o resumo que não confere |
| Quem manda lixo | Corpo gigante, nome de arquivo com `..` | Limite de 4 KB e nomes em uma lista fechada |

## O código e a ficha

```dart servidor/lib/src/portaria.dart
import 'dart:convert';
import 'dart:math';
import 'dart:typed_data';

import 'package:crypto/crypto.dart';
import 'package:sqlite3/sqlite3.dart';

typedef Leitor = ({String id, bool atendente});

/// Entrada sem senha: um código de seis números, por e-mail, vira uma ficha.
class Portaria {
  Portaria(this._banco, this._segredo, this._enviar, {DateTime Function()? agora})
    : _agora = agora ?? DateTime.now {
    _banco.execute('''
      CREATE TABLE IF NOT EXISTS codigos (
        email TEXT PRIMARY KEY,
        resumo BLOB NOT NULL,
        enviado INTEGER NOT NULL,
        erros INTEGER NOT NULL,
        errosDesde INTEGER NOT NULL
      ) STRICT;
      CREATE TABLE IF NOT EXISTS fichas (
        resumo BLOB PRIMARY KEY,
        leitor INTEGER NOT NULL REFERENCES leitores (id) ON DELETE CASCADE,
        vence INTEGER NOT NULL
      ) STRICT, WITHOUT ROWID;
    ''');
  }

  static const validade = Duration(minutes: 10);
  static const entreCodigos = Duration(minutes: 1);
  static const errosPorDia = 10;
  static const validadeDaFicha = Duration(days: 90);

  final Database _banco;
  final List<int> _segredo;
  final Future<void> Function(String email, String codigo) _enviar;
  final DateTime Function() _agora;
  final _sorte = Random.secure();

  int get _ms => _agora().millisecondsSinceEpoch;

  /// Não conta a ninguém se o código saiu ou não: a resposta é sempre igual.
  Future<void> pedirCodigo(String email) async {
    final antes = _banco.select('SELECT * FROM codigos WHERE email = ?', [email]).firstOrNull;
    if (antes != null && _ms - (antes['enviado'] as int) < entreCodigos.inMilliseconds) return;
    // Os erros não zeram com um código novo. Senão, bastaria pedir outro e seguir chutando.
    final zera = antes == null || _ms - (antes['errosDesde'] as int) > const Duration(days: 1).inMilliseconds;
    final codigo = '${_sorte.nextInt(1000000)}'.padLeft(6, '0');
    _banco.execute('INSERT OR REPLACE INTO codigos VALUES (?, ?, ?, ?, ?)', [
      email,
      _resumo('$email|$codigo'),
      _ms,
      zera ? 0 : antes['erros'],
      zera ? _ms : antes['errosDesde'],
    ]);
    await _enviar(email, codigo);
  }

  /// A ficha, ou nulo. Nada diz se o errado foi o e-mail, o código ou o prazo.
  String? entrar(String email, String codigo) {
    final c = _banco.select('SELECT * FROM codigos WHERE email = ?', [email]).firstOrNull;
    final resumo = _resumo('$email|$codigo');
    final guardado = c?['resumo'] as Uint8List? ?? Uint8List(32);
    final serve = _iguais(resumo, guardado);
    if (c == null ||
        (c['erros'] as int) >= errosPorDia ||
        _ms - (c['enviado'] as int) > validade.inMilliseconds) {
      return null;
    }
    if (!serve) {
      _banco.execute('UPDATE codigos SET erros = erros + 1 WHERE email = ?', [email]);
      return null;
    }
    _banco.execute('DELETE FROM codigos WHERE email = ?', [email]); // vale uma vez só
    _banco.execute('INSERT OR IGNORE INTO leitores (email) VALUES (?)', [email]);
    final leitor = _banco.select('SELECT id FROM leitores WHERE email = ?', [email]).first['id'];
    final ficha = base64Url.encode([for (var i = 0; i < 32; i++) _sorte.nextInt(256)]);
    _banco.execute('INSERT INTO fichas VALUES (?, ?, ?)', [
      _digest(ficha), // quem roubar o banco leva resumos, e não fichas
      leitor,
      _ms + validadeDaFicha.inMilliseconds,
    ]);
    return ficha;
  }

  Leitor? quem(String ficha) {
    final l = _banco.select(
      'SELECT l.id, l.atendente FROM fichas f JOIN leitores l ON l.id = f.leitor WHERE f.resumo = ? AND f.vence > ?',
      [_digest(ficha), _ms],
    ).firstOrNull;
    return l == null ? null : (id: '${l['id']}', atendente: l['atendente'] == 1);
  }

  Uint8List _digest(String texto) => Uint8List.fromList(sha256.convert(utf8.encode(texto)).bytes);

  /// Seis números são poucos: sem o segredo do servidor, um milhão de contas os revelaria.
  Uint8List _resumo(String texto) =>
      Uint8List.fromList(Hmac(sha256, _segredo).convert(utf8.encode(texto)).bytes);

  /// Compara tudo, mesmo depois da primeira diferença: o tempo não dá pistas.
  bool _iguais(Uint8List a, Uint8List b) {
    var diferenca = a.length ^ b.length;
    for (var i = 0; i < min(a.length, b.length); i++) {
      diferenca |= a[i] ^ b[i];
    }
    return diferenca == 0;
  }
}
```

O que olhar:

- **Os erros não zeram com um código novo.** É um furo fácil de deixar passar. Sem essa linha, bastaria pedir outro código a cada dez chutes e continuar para sempre.
- **O código é misturado com um segredo do servidor** (HMAC). Seis números são só um milhão de combinações. Um resumo simples seria desfeito em um instante por quem copiasse o banco.
- **A ficha não precisa disso.** São 32 bytes sorteados. Não há o que chutar, e o SHA-256 simples basta.
- **A resposta é sempre igual.** “Se o e-mail existe, o código está a caminho.” O servidor não conta a estranhos quem é leitor do sebo.

## As rotas

```dart servidor/lib/src/rotas.dart
import 'dart:convert';
import 'dart:io';
import 'dart:typed_data';

import 'package:regras/regras.dart';
import 'package:shelf/shelf.dart';
import 'package:shelf_router/shelf_router.dart';

import 'livro_de_pedidos.dart';
import 'portaria.dart';
import 'vitrine.dart';

final _email = RegExp(r'^[^\s@]{1,64}@[^\s@]{1,190}\.[^\s@]{2,24}$');
final _id = RegExp(r'^[0-9a-f]{32}$');
final _nomeDeArquivo = RegExp(r'^(base|novidades)-[0-9]{1,9}\.sebo$');

/// As rotas. Cada uma confere o que chega, chama quem sabe e traduz a resposta.
class Rotas {
  Rotas(this._livro, this._portaria, this._vitrine);

  final LivroDePedidos _livro;
  final Portaria _portaria;
  final Vitrine _vitrine;

  Handler get tratador {
    final rotas = Router()
      ..get('/acervo', _manifesto)
      ..get('/acervo/<nome>', _arquivo)
      ..post('/entrar', _pedirCodigo)
      ..post('/entrar/codigo', _entrar)
      ..put('/pedidos/<id>', (Request r, String id) => _pedido(r, id, _livro.pedir))
      ..delete('/pedidos/<id>', (Request r, String id) => _pedido(r, id, _livro.desistir))
      ..post('/balcao/<acao|retirada|devolucao>/<id>', _balcao);
    return const Pipeline().addMiddleware(_errosEmJson).addHandler(rotas.call);
  }

  Response _manifesto(Request _) {
    final m = _vitrine.manifesto();
    return m == null
        ? _json(503, {'erro': 'O acervo ainda não foi publicado.'})
        : _json(200, m, {'cache-control': 'no-cache'});
  }

  Response _arquivo(Request _, String nome) {
    final arquivo = File('${_vitrine.pasta.path}/$nome.gz');
    if (!_nomeDeArquivo.hasMatch(nome) || !arquivo.existsSync()) {
      return _json(404, {'erro': 'Não existe.'});
    }
    return Response.ok(
      arquivo.openRead(),
      headers: {
        'content-type': 'application/octet-stream',
        'content-encoding': 'gzip',
        'cache-control': 'public, max-age=31536000, immutable',
      },
    );
  }

  Future<Response> _pedirCodigo(Request r) async {
    await _portaria.pedirCodigo(_emailDe(await _corpo(r)));
    return _json(202, {'aviso': 'Se o e-mail existe, o código está a caminho.'});
  }

  Future<Response> _entrar(Request r) async {
    final corpo = await _corpo(r);
    final ficha = _portaria.entrar(_emailDe(corpo), '${corpo['codigo']}'.trim());
    return ficha == null
        ? _json(403, {'erro': 'Código errado ou vencido.'})
        : _json(200, {'ficha': ficha});
  }

  Response _pedido(
    Request r,
    String id,
    (Pedido, int) Function(String id, int exemplar, String leitor) fazer,
  ) {
    final leitor = _quem(r);
    if (leitor == null) return _json(401, {'erro': 'Entre primeiro.'});
    final exemplar = int.tryParse(r.url.queryParameters['exemplar'] ?? '');
    if (!_id.hasMatch(id) || exemplar == null) return _json(400, {'erro': 'Pedido mal escrito.'});
    if (r.method == 'PUT' && _vitrine.estante()?.comCodigo(exemplar) == null) {
      return _json(410, {'erro': 'Este exemplar saiu do acervo.'});
    }
    return _resposta(fazer(id, exemplar, leitor.id));
  }

  Response _balcao(Request r, String acao, String id) {
    // Quem não é atendente recebe a mesma resposta de uma rota que não existe.
    if (!(_quem(r)?.atendente ?? false)) return _json(404, {'erro': 'Não existe.'});
    return _resposta(_livro.noBalcao(id, devolvendo: acao == 'devolucao'));
  }

  Leitor? _quem(Request r) {
    final h = r.headers['authorization'] ?? '';
    return h.startsWith('Bearer ') ? _portaria.quem(h.substring(7)) : null;
  }

  Response _resposta((Pedido, int) r) {
    final (p, naFrente) = r;
    return _json(200, {
      'id': p.id,
      'situacao': p.situacao.name,
      'naFrente': naFrente,
      'ate': p.ate?.toUtc().toIso8601String(),
    });
  }

  String _emailDe(Map<String, Object?> corpo) {
    final email = '${corpo['email']}'.trim().toLowerCase();
    if (!_email.hasMatch(email)) throw const FormatException('E-mail mal escrito.');
    return email;
  }

  Future<Map<String, Object?>> _corpo(Request r) async {
    final bytes = BytesBuilder(copy: false);
    await for (final pedaco in r.read()) {
      bytes.add(pedaco);
      if (bytes.length > 4096) throw const FormatException('Corpo grande demais.');
    }
    final j = jsonDecode(utf8.decode(bytes.takeBytes()));
    return j is Map<String, Object?> ? j : throw const FormatException('Esperava um objeto.');
  }
}

Response _json(int codigo, Object corpo, [Map<String, String>? extras]) => Response(
  codigo,
  body: jsonEncode(corpo),
  headers: {
    'content-type': 'application/json; charset=utf-8',
    'cache-control': 'no-store',
    ...?extras,
  },
);

Middleware get _errosEmJson =>
    (seguinte) => (r) async {
      try {
        return await seguinte(r);
      } on Negado catch (e) {
        return _json(409, {'erro': e.motivo});
      } on FormatException catch (e) {
        return _json(400, {'erro': e.message});
      } on HijackException {
        rethrow;
      } catch (e, pilha) {
        stderr.writeln('${r.method} /${r.url.path}: $e\n$pilha');
        return _json(500, {'erro': 'Falha nossa. Tente de novo.'});
      }
    };
```

O que olhar:

- **Cada rota confere o formato antes de tudo.** O número do pedido tem 32 letras de 0 a f. O nome do arquivo segue um desenho fixo, e por isso `..%2Fpedidos.db` recebe um 404.
- **`_conferirDono`**, no [livro de pedidos](/conceitos/garimpo-com-flutter-disputa), barra quem usa o número de outra pessoa. Conhecer um número não dá poder sobre ele.
- **O erro de verdade fica no servidor.** Para fora vai “Falha nossa. Tente de novo”. Pilha de erro mostra caminhos e versões a quem não devia ver.

## Do outro lado da rede

```yaml pacotes/dados/pubspec.yaml
name: dados
publish_to: none
environment:
  sdk: ^3.14.0
resolution: workspace

dependencies:
  aplicacao: any
  http: ^1.7.0
  regras: any
  web: ^1.1.2

dev_dependencies:
  test: ^1.32.0
```

```dart pacotes/dados/lib/src/central_na_rede.dart
import 'dart:async';
import 'dart:convert';
import 'dart:typed_data';

import 'package:aplicacao/aplicacao.dart';
import 'package:http/http.dart' as http;
import 'package:regras/regras.dart';

class CentralNaRede implements Central, Portaria {
  CentralNaRede(this._http, this._endereco, this._cofre);

  final http.Client _http;
  final Uri _endereco;
  final Cofre _cofre;

  static const _paciencia = Duration(seconds: 15);

  @override
  Future<Manifesto> manifesto() async {
    final j = await _json('GET', '/acervo');
    Arquivo arquivo(Object? a) {
      final m = a! as Map<String, Object?>;
      return (nome: m['nome']! as String, bytes: m['bytes']! as int, sha256: m['sha256']! as String);
    }

    return (
      base: j['base']! as int,
      edicao: j['edicao']! as int,
      arquivoDaBase: arquivo(j['arquivoDaBase']),
      novidades: j['novidades'] == null ? null : arquivo(j['novidades']),
    );
  }

  @override
  Future<Uint8List> baixar(Arquivo arquivo) => _rede(() async {
    final r = await _http.send(http.Request('GET', _endereco.resolve('/acervo/${arquivo.nome}')));
    if (r.statusCode != 200) throw SemResposta('HTTP ${r.statusCode}');
    final bytes = BytesBuilder(copy: false);
    await for (final pedaco in r.stream) {
      bytes.add(pedaco);
      // Quem manda mais do que disse não enche a memória do aparelho.
      if (bytes.length > arquivo.bytes) throw const SemResposta('arquivo maior que o combinado');
    }
    return bytes.takeBytes();
  }, paciencia: const Duration(minutes: 2));

  @override
  Future<Resposta> pedir(String id, int codigo) => _pedido('PUT', id, codigo);

  @override
  Future<Resposta> desistir(String id, int codigo) => _pedido('DELETE', id, codigo);

  Future<Resposta> _pedido(String verbo, String id, int codigo) async {
    final j = await _json(verbo, '/pedidos/$id?exemplar=$codigo', comFicha: true);
    return (
      id: j['id']! as String,
      situacao: Situacao.values.byName(j['situacao']! as String),
      naFrente: j['naFrente']! as int,
      ate: DateTime.tryParse(j['ate'] as String? ?? ''),
    );
  }

  @override
  Future<void> pedirCodigo(String email) => _json('POST', '/entrar', corpo: {'email': email});

  @override
  Future<void> entrar(String email, String codigo) async {
    final j = await _json('POST', '/entrar/codigo', corpo: {'email': email, 'codigo': codigo});
    await _cofre.guardar(j['ficha']! as String);
  }

  Future<Map<String, Object?>> _json(
    String verbo,
    String caminho, {
    Map<String, Object?>? corpo,
    bool comFicha = false,
  }) async {
    final ficha = comFicha ? await _cofre.ler() : null;
    if (comFicha && ficha == null) {
      await manifesto(); // sem internet, falha aqui: não adianta pedir o e-mail agora
      throw const PrecisaEntrar();
    }
    final r = await _rede(() async {
      final pedido = http.Request(verbo, _endereco.resolve(caminho));
      if (ficha != null) pedido.headers['authorization'] = 'Bearer $ficha';
      if (corpo != null) {
        pedido.headers['content-type'] = 'application/json';
        pedido.body = jsonEncode(corpo);
      }
      return http.Response.fromStream(await _http.send(pedido));
    });
    if (r.statusCode == 401 && comFicha) {
      await _cofre.guardar(null); // a ficha venceu
      throw const PrecisaEntrar();
    }
    // 5xx e 429 são passageiros. Os outros 4xx dão a mesma resposta amanhã.
    if (r.statusCode >= 500 || r.statusCode == 429) throw SemResposta('HTTP ${r.statusCode}');
    final j = _objeto(r.body);
    if (r.statusCode >= 400) throw Recusado(j['erro'] as String? ?? 'HTTP ${r.statusCode}');
    return j;
  }

  /// O Wi-Fi do café responde 200 com uma página de aviso no lugar do servidor.
  Map<String, Object?> _objeto(String corpo) {
    try {
      if (jsonDecode(corpo) case final Map<String, Object?> j) return j;
    } on FormatException {
      // cai no aviso abaixo
    }
    throw const SemResposta('quem respondeu não foi o nosso servidor');
  }

  /// Todo jeito de a rede falhar vira o mesmo aviso: ninguém sabe se o servidor recebeu.
  /// São muitos tipos de exceção, e nem todos o pacote http embrulha.
  Future<T> _rede<T>(Future<T> Function() ir, {Duration paciencia = _paciencia}) async {
    try {
      return await ir().timeout(paciencia);
    } on SemResposta {
      rethrow;
    } on Exception catch (e) {
      throw SemResposta('$e');
    }
  }
}
```

Três linhas deste arquivo nasceram de testes que falharam:

- **`on Exception`, no lugar de um tipo só.** A primeira versão tratava `ClientException`, que é o que o pacote `http` promete. No [teste de caos](/conceitos/garimpo-com-flutter-desempenho-e-entrega), com o servidor morrendo no meio, escapou um `OSError` puro, e o aplicativo caiu.
- **`_objeto`.** O Wi-Fi do café responde **200** com uma página de “aceite os termos”. Sem este cuidado, o aplicativo tentaria ler HTML como JSON.
- **`await manifesto()`, antes de pedir o e-mail.** No navegador, sem rede, a pergunta “Quem é você?” aparecia à toa: não havia como mandar o código.

O limite em `baixar` também é defesa. Quem manda mais bytes do que anunciou é cortado antes de encher a memória.

## Onde a ficha dorme

`CofreDoSistema`, na [montagem](/conceitos/garimpo-com-flutter-arquitetura), usa o [`flutter_secure_storage`](/conceitos/dados-sensiveis-no-flutter). No celular e no computador, ela vai para o cofre do sistema.

**No navegador, o cofre não é um cofre.** Lá o pacote cifra a ficha, mas deixa a chave no mesmo armazenamento, ao lado dela. Um script malicioso dentro da página leria as duas coisas. A defesa é não deixar esse script entrar, com a [política de conteúdo](/conceitos/content-security-policy) que o [servidor envia](/conceitos/garimpo-com-flutter-web). O passo seguinte seria um cookie `HttpOnly`, que nenhum script lê.

## A pergunta na tela

```dart app/lib/entrar.dart
import 'package:aplicacao/aplicacao.dart';
import 'package:flutter/services.dart';
import 'package:material_ui/material_ui.dart';

/// Pede o e-mail e depois o código. Devolve true se entrou.
class Entrar extends StatefulWidget {
  const Entrar({required this.portaria, super.key});
  final Portaria portaria;
  @override
  State<Entrar> createState() => _EntrarState();
}

class _EntrarState extends State<Entrar> {
  final _email = TextEditingController(), _codigo = TextEditingController();
  var _enviado = false, _ocupado = false;
  String? _erro;

  @override
  void dispose() {
    _email.dispose();
    _codigo.dispose();
    super.dispose();
  }

  Future<void> _seguir() async {
    if (_ocupado) return;
    setState(() {
      _ocupado = true;
      _erro = null;
    });
    try {
      if (_enviado) {
        await widget.portaria.entrar(_email.text.trim(), _codigo.text.trim());
        if (mounted) Navigator.of(context).pop(true);
      } else {
        await widget.portaria.pedirCodigo(_email.text.trim());
        _enviado = true;
      }
    } on Recusado catch (e) {
      _erro = e.motivo;
    } on SemResposta {
      _erro = 'Sem internet agora. Seu pedido continua guardado.';
    }
    if (mounted) setState(() => _ocupado = false);
  }

  @override
  Widget build(BuildContext context) => AlertDialog(
    scrollable: true, // com letra grande e teclado aberto, ainda cabe
    title: const Text('Quem é você?'),
    content: Column(
      mainAxisSize: MainAxisSize.min,
      children: [
        const Text('Para guardar o livro no seu nome, enviamos um código por e-mail.'),
        const SizedBox(height: 16),
        TextField(
          controller: _email,
          enabled: !_enviado,
          autofocus: true,
          keyboardType: TextInputType.emailAddress,
          autofillHints: const [AutofillHints.email],
          decoration: InputDecoration(labelText: 'E-mail', errorText: _enviado ? null : _erro),
          onSubmitted: (_) => _seguir(),
        ),
        if (_enviado)
          TextField(
            controller: _codigo,
            autofocus: true,
            keyboardType: TextInputType.number,
            autofillHints: const [AutofillHints.oneTimeCode],
            inputFormatters: [FilteringTextInputFormatter.digitsOnly, LengthLimitingTextInputFormatter(6)],
            decoration: InputDecoration(labelText: 'Código de 6 números', errorText: _erro),
            onSubmitted: (_) => _seguir(),
          ),
      ],
    ),
    actions: [
      TextButton(onPressed: () => Navigator.of(context).pop(false), child: const Text('Agora não')),
      FilledButton(onPressed: _ocupado ? null : _seguir, child: Text(_enviado ? 'Entrar' : 'Enviar código')),
    ],
  );
}
```

Quem toca em “Agora não” volta para a lista, e o pedido **continua guardado**. O código também pode ser preenchido pelo sistema, por causa de `oneTimeCode`.

## Os testes

Os do servidor batem nas rotas sem abrir porta de rede. Este é o do chute:

```dart servidor/test/servidor_test.dart (trecho)
test('chutar o código: dez erros por dia, mesmo pedindo códigos novos', () async {
  String errado() => enviados['lia@x.com'] == '000000' ? '000001' : '000000';
  for (var i = 0; i < 10; i++) {
    await ir('POST', '/entrar', corpo: {'email': 'lia@x.com'});
    final (codigo, _) = await ir('POST', '/entrar/codigo', corpo: {'email': 'lia@x.com', 'codigo': errado()});
    expect(codigo, 403);
    agora = agora.add(const Duration(minutes: 2));
  }
  await ir('POST', '/entrar', corpo: {'email': 'lia@x.com'});
  final certo = {'email': 'lia@x.com', 'codigo': enviados['lia@x.com']};
  expect((await ir('POST', '/entrar/codigo', corpo: certo)).$1, 403);
});
```

No fim, até o código **certo** é recusado. Outro teste procura a ficha dentro do arquivo do banco, byte a byte, e não a encontra.

> [!nao] Confiar no que o aparelho diz
>
> O aplicativo já impede quatro pedidos ao mesmo tempo? Não importa. Qualquer pessoa monta um pedido na mão, sem o aplicativo. Limite, dono e prazo são conferidos **no servidor**. As conferências da tela servem para ser gentil, e não para proteger.

> [!atencao] Trancar também incomoda
>
> Dez erros travam a entrada por um dia, e um chato pode travar a **sua** de propósito. Quem já entrou não é afetado, porque a ficha vale 90 dias. Falta também um limite por endereço de internet, que costuma ficar no proxy, na frente do servidor.
