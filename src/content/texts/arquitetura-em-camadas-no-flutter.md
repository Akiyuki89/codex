> [!definicao]
>
> Uma **arquitetura em camadas** é um acordo sobre quem fala com quem. A tela fala com o seu controlador, o controlador com a aplicação, a aplicação com um contrato de dados, e só quem cumpre o contrato conhece o servidor. Este artigo monta uma funcionalidade real assim, do começo ao fim.

> [!analogia] A loja
>
> Na **vitrine**, tudo está bonito e com preço. No **balcão**, alguém ouve o pedido e resolve. No **estoque**, caixas, códigos e o caminhão do fornecedor. O cliente não entra no estoque. E o estoquista não discute a cor da vitrine. Quando a caixa muda de lugar na prateleira, o cliente **não percebe**.

```animacao
loja-de-tres-partes-fl
```

## O problema que pede isso

No Sebinho há duas partes da tela sobre a mesma coisa:

- a lista **Meus empréstimos**, com o botão Renovar;
- um **selo** no alto do aplicativo: “2 vencem esta semana”.

Na primeira versão, cada um fazia o seu `http.get`. A pessoa renovava um livro, a lista mudava, e o selo continuava dizendo 2. Alguém resolveu com uma variável global. Depois, com um aviso de um para o outro. Cada tela nova precisava saber de todas as anteriores.

O defeito não está no selo. É que havia **duas cópias da verdade**.

## O mapa

```arvore
lib/
├── emprestimo/
│   ├── dominio/
│   │   └── emprestimo.dart             # as regras
│   ├── aplicacao/
│   │   ├── emprestimos.dart            # o contrato: do que precisamos
│   │   └── renovar_emprestimo.dart     # a tarefa
│   ├── dados/
│   │   ├── api_de_emprestimos.dart     # o servidor
│   │   └── emprestimos_da_api.dart     # cumpre o contrato e guarda a verdade
│   └── tela/
│       ├── meus_emprestimos.dart       # o estado da lista
│       ├── tela_meus_emprestimos.dart
│       └── selo_de_prazos.dart
└── montagem.dart                       # junta tudo
```

**O caminho de um toque em Renovar**

```fluxo
A tela chama o controlador
O controlador chama a tarefa
A tarefa pergunta à regra e pede para guardar
Os dados mandam ao servidor e atualizam a verdade
A verdade avisa quem está olhando: a lista e o selo
```

A ordem sobe por um lado, e o dado novo desce por outro. A tela **nunca** muda a própria lista: ela pede e espera a notícia. Isso se chama **fluxo em um sentido só**.

## 1. Domínio: as regras

```dart emprestimo.dart
enum Recusa { atrasado, limite, fila }

class Emprestimo {
  const Emprestimo({
    required this.id,
    required this.titulo,
    required this.devolverEm,
    this.renovacoes = 0,
    this.fila = 0,
  });

  final String id;
  final String titulo;
  final DateTime devolverEm;
  final int renovacoes;
  final int fila;

  Recusa? recusa(DateTime hoje) {
    final dia = DateTime(hoje.year, hoje.month, hoje.day); // o último dia ainda vale
    if (dia.isAfter(devolverEm)) return Recusa.atrasado;
    if (renovacoes >= 2) return Recusa.limite;
    if (fila > 0) return Recusa.fila;
    return null;
  }

  bool venceAte(DateTime dia) => !devolverEm.isAfter(dia);

  Emprestimo renovado() => Emprestimo(
    id: id,
    titulo: titulo,
    devolverEm: DateTime(devolverEm.year, devolverEm.month, devolverEm.day + 14),
    renovacoes: renovacoes + 1,
    fila: fila,
  );
}
```

Nenhum `import`. Este arquivo rodaria em um servidor, em um relógio ou no terminal.

## 2. Aplicação: o contrato e a tarefa

O contrato oferece **uma janela** para a verdade. `observar` entrega a lista de agora e cada lista nova que aparecer:

```dart emprestimos.dart
import 'emprestimo.dart';

abstract interface class Emprestimos {
  /// A lista atual, e cada mudança que vier depois.
  Stream<List<Emprestimo>> observar();

  Future<Emprestimo> porId(String id);

  /// Busca a versão mais nova.
  Future<void> atualizar();

  Future<void> guardar(Emprestimo emprestimo);
}

/// O servidor não respondeu, ou não há rede.
class SemConexao implements Exception {
  const SemConexao();
}
```

```dart renovar_emprestimo.dart
import 'emprestimo.dart';
import 'emprestimos.dart';

class RenovarEmprestimo {
  RenovarEmprestimo(this._emprestimos, this._agora);

  final Emprestimos _emprestimos;
  final DateTime Function() _agora;

  /// Nulo: renovou. Senão, o motivo da recusa.
  Future<Recusa?> call(String id) async {
    final atual = await _emprestimos.porId(id);
    final recusa = atual.recusa(_agora());
    if (recusa == null) await _emprestimos.guardar(atual.renovado());
    return recusa;
  }
}
```

## 3. Dados: o servidor e a verdade

São dois papéis. A **API** sabe endereços e nomes de campos, e não guarda nada:

```dart api_de_emprestimos.dart
import 'dart:convert';

import 'package:http/http.dart' as http;

import 'emprestimo.dart';

class ApiDeEmprestimos {
  ApiDeEmprestimos(this._cliente);

  final http.Client _cliente;
  static final _base = Uri.parse('https://api.exemplo.com.br/meus-emprestimos');

  Future<List<Emprestimo>> todos() async {
    final corpo = jsonDecode(await _cliente.read(_base)) as List<Object?>;
    return [for (final item in corpo) _ler(item! as Map<String, Object?>)];
  }

  Future<Emprestimo> mudarPrazo(Emprestimo novo) async {
    final resposta = await _cliente.patch(
      _base.replace(path: '${_base.path}/${novo.id}'),
      body: jsonEncode({'devolver_em': novo.devolverEm.toIso8601String().substring(0, 10)}),
    );
    if (resposta.statusCode != 200) {
      throw http.ClientException('status ${resposta.statusCode}');
    }
    return _ler(jsonDecode(resposta.body) as Map<String, Object?>);
  }

  static Emprestimo _ler(Map<String, Object?> json) => Emprestimo(
    id: json['id']! as String,
    titulo: json['titulo']! as String,
    devolverEm: DateTime.parse(json['devolver_em']! as String),
    renovacoes: json['renovacoes'] as int? ?? 0,
    fila: json['fila'] as int? ?? 0,
  );
}
```

E o **repositório** cumpre o contrato. É o único lugar do aplicativo que tem a lista:

```dart emprestimos_da_api.dart
import 'dart:async';

import 'package:http/http.dart' show ClientException;

import 'api_de_emprestimos.dart';
import 'emprestimo.dart';
import 'emprestimos.dart';

class EmprestimosDaApi implements Emprestimos {
  EmprestimosDaApi(this._api);

  final ApiDeEmprestimos _api;
  final _mudancas = StreamController<List<Emprestimo>>.broadcast();
  List<Emprestimo>? _verdade;
  Future<void>? _buscando;

  @override
  Stream<List<Emprestimo>> observar() => Stream.multi((saida) {
    if (_verdade case final atual?) saida.add(atual);
    final escuta = _mudancas.stream.listen(saida.add);
    saida.onCancel = escuta.cancel;
  });

  // Duas telas pedindo juntas viram um pedido só.
  @override
  Future<void> atualizar() =>
      _buscando ??= _buscar().whenComplete(() => _buscando = null);

  Future<void> _buscar() async => _mudar(await _traduzindo(_api.todos));

  @override
  Future<Emprestimo> porId(String id) async {
    if (_verdade == null) await atualizar();
    return _verdade!.firstWhere((e) => e.id == id);
  }

  @override
  Future<void> guardar(Emprestimo emprestimo) async {
    // O que o servidor respondeu vale mais que o que pedimos.
    final confirmado = await _traduzindo(() => _api.mudarPrazo(emprestimo));
    _mudar([
      for (final e in _verdade ?? const <Emprestimo>[])
        e.id == confirmado.id ? confirmado : e,
    ]);
  }

  void _mudar(List<Emprestimo> nova) {
    nova = [...nova]..sort((a, b) => a.devolverEm.compareTo(b.devolverEm));
    _verdade = List.unmodifiable(nova);
    _mudancas.add(_verdade!);
  }

  /// O erro da biblioteca de rede não passa daqui.
  static Future<T> _traduzindo<T>(Future<T> Function() pedido) async {
    try {
      return await pedido();
    } on ClientException {
      throw const SemConexao();
    }
  }
}
```

## 4. Tela: estado, lista e selo

O controlador guarda o que a tela mostra: a lista, o que está sendo renovado e o último aviso. Ele escuta a verdade, e **não** a altera:

```dart meus_emprestimos.dart
import 'dart:async';

import 'package:flutter/foundation.dart';

import 'emprestimo.dart';
import 'emprestimos.dart';
import 'renovar_emprestimo.dart';

class MeusEmprestimos extends ChangeNotifier {
  MeusEmprestimos(this._emprestimos, this._renovar) {
    _escuta = _emprestimos.observar().listen((nova) {
      lista = nova;
      notifyListeners();
    });
    atualizar();
  }

  final Emprestimos _emprestimos;
  final RenovarEmprestimo _renovar;
  late final StreamSubscription<void> _escuta;

  /// Nula enquanto nada chegou.
  List<Emprestimo>? lista;
  String? renovando;
  String? aviso;

  Future<void> atualizar() => _tentar(() async {
    await _emprestimos.atualizar();
    return null;
  });

  Future<void> renovar(String id) async {
    if (renovando != null) return;
    renovando = id;
    notifyListeners();
    await _tentar(() async => switch (await _renovar(id)) {
      null => 'Renovado por mais duas semanas.',
      Recusa.atrasado => 'O prazo passou. Devolva o livro para renovar.',
      Recusa.limite => 'Você já renovou duas vezes.',
      Recusa.fila => 'Outra pessoa está esperando este livro.',
    });
    renovando = null;
    _avisarTela();
  }

  Future<void> _tentar(Future<String?> Function() tarefa) async {
    try {
      aviso = await tarefa();
    } on SemConexao {
      aviso = 'Sem conexão. Tente de novo.';
    }
    _avisarTela();
  }

  bool _fechado = false;
  void _avisarTela() {
    if (!_fechado) notifyListeners();
  }

  @override
  void dispose() {
    _fechado = true;
    _escuta.cancel();
    super.dispose();
  }
}
```

A tela só desenha o que está ali:

```dart tela_meus_emprestimos.dart
import 'package:material_ui/material_ui.dart';

import 'emprestimo.dart';
import 'meus_emprestimos.dart';

class TelaMeusEmprestimos extends StatelessWidget {
  const TelaMeusEmprestimos({super.key, required this.modelo});

  final MeusEmprestimos modelo;

  @override
  Widget build(BuildContext context) => ListenableBuilder(
    listenable: modelo,
    builder: (context, _) => Column(
      children: [
        if (modelo.aviso case final aviso?)
          Semantics(liveRegion: true, child: Text(aviso)),
        Expanded(
          child: switch (modelo.lista) {
            null => const Center(child: CircularProgressIndicator()),
            [] => const Center(child: Text('Nenhum livro com você.')),
            final lista => ListView(
              children: [for (final e in lista) _linha(e)],
            ),
          },
        ),
      ],
    ),
  );

  Widget _linha(Emprestimo e) => ListTile(
    title: Text(e.titulo),
    subtitle: Text('Até ${e.devolverEm.day}/${e.devolverEm.month}'),
    trailing: TextButton(
      onPressed: modelo.renovando == null ? () => modelo.renovar(e.id) : null,
      child: const Text('Renovar'),
    ),
  );
}
```

E o selo, que antes era o problema, tem uma dúzia de linhas e nenhum conhecimento da lista:

```dart selo_de_prazos.dart
import 'package:material_ui/material_ui.dart';

import 'emprestimos.dart';

class SeloDePrazos extends StatefulWidget {
  const SeloDePrazos({super.key, required this.emprestimos, required this.agora});

  final Emprestimos emprestimos;
  final DateTime Function() agora;

  @override
  State<SeloDePrazos> createState() => _SeloDePrazosState();
}

class _SeloDePrazosState extends State<SeloDePrazos> {
  // Criado uma vez. Dentro do build, cada redesenho abriria outra escuta.
  late final _mudancas = widget.emprestimos.observar();

  @override
  Widget build(BuildContext context) => StreamBuilder(
    stream: _mudancas,
    builder: (context, dados) {
      final limite = widget.agora().add(const Duration(days: 7));
      final quantos = dados.data?.where((e) => e.venceAte(limite)).length ?? 0;
      return switch (quantos) {
        0 => const SizedBox(),
        1 => const Text('1 vence esta semana'),
        _ => Text('$quantos vencem esta semana'),
      };
    },
  );
}
```

## 5. A montagem

Alguém precisa criar os objetos e entregar um ao outro. É o único arquivo que conhece todos:

```dart montagem.dart
import 'package:http/http.dart' as http;
import 'package:material_ui/material_ui.dart';

import 'api_de_emprestimos.dart';
import 'emprestimos_da_api.dart';
import 'meus_emprestimos.dart';
import 'renovar_emprestimo.dart';
import 'selo_de_prazos.dart';
import 'tela_meus_emprestimos.dart';

class Sebinho extends StatefulWidget {
  const Sebinho({super.key, required this.cliente, required this.agora});

  final http.Client cliente;
  final DateTime Function() agora;

  @override
  State<Sebinho> createState() => _SebinhoState();
}

class _SebinhoState extends State<Sebinho> {
  // Um só, para o aplicativo inteiro: é ele que guarda a verdade.
  late final _emprestimos = EmprestimosDaApi(ApiDeEmprestimos(widget.cliente));
  late final _modelo = MeusEmprestimos(
    _emprestimos,
    RenovarEmprestimo(_emprestimos, widget.agora),
  );

  @override
  void dispose() {
    _modelo.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) => MaterialApp(
    home: Scaffold(
      appBar: AppBar(title: SeloDePrazos(emprestimos: _emprestimos, agora: widget.agora)),
      body: TelaMeusEmprestimos(modelo: _modelo),
    ),
  );
}
```

No `main` de verdade, `cliente` é um `http.Client()` e `agora` é `DateTime.now`. No teste, são outros.

## Provando

Um teste atravessa **todas** as camadas, com um servidor de mentira na ponta:

```dart
import 'dart:convert';

import 'package:flutter_test/flutter_test.dart';
import 'package:http/http.dart' as http;
import 'package:http/testing.dart';
import 'package:material_ui/material_ui.dart';

import 'montagem.dart';

void main() {
  testWidgets('renovar na lista muda o selo', (tester) async {
    final banco = <String, Map<String, Object?>>{
      '1': {'id': '1', 'titulo': 'Iracema', 'devolver_em': '2027-03-03'},
      '2': {'id': '2', 'titulo': 'Vidas Secas', 'devolver_em': '2027-03-05', 'fila': 2},
      '3': {'id': '3', 'titulo': 'Dom Casmurro', 'devolver_em': '2027-04-01'},
    };
    final servidor = MockClient((pedido) async {
      print('  servidor: ${pedido.method} ${pedido.url.path}');
      if (pedido.method == 'GET') return http.Response.bytes(utf8.encode(jsonEncode([...banco.values])), 200);
      final livro = banco[pedido.url.pathSegments.last]!;
      livro.addAll(jsonDecode(pedido.body) as Map<String, Object?>);
      return http.Response(jsonEncode(livro), 200);
    });
    void mostrar(String quando) {
      final textos = tester.widgetList<Text>(find.byType(Text)).map((t) => t.data!);
      print('$quando: ${textos.where((t) => t != 'Renovar').join(' | ')}');
    }

    await tester.pumpWidget(Sebinho(cliente: servidor, agora: () => DateTime(2027, 3)));
    await tester.pumpAndSettle();
    mostrar('abriu');

    await tester.tap(find.text('Renovar').first);
    await tester.pumpAndSettle();
    mostrar('renovou Iracema');

    await tester.tap(find.text('Renovar').first);
    await tester.pumpAndSettle();
    mostrar('tentou Vidas Secas');
  });
}
```

```text
  servidor: GET /meus-emprestimos
abriu: Iracema | Até 3/3 | Vidas Secas | Até 5/3 | Dom Casmurro | Até 1/4 | 2 vencem esta semana
  servidor: PATCH /meus-emprestimos/1
renovou Iracema: Renovado por mais duas semanas. | Vidas Secas | Até 5/3 | Iracema | Até 17/3 | Dom Casmurro | Até 1/4 | 1 vence esta semana
tentou Vidas Secas: Outra pessoa está esperando este livro. | Vidas Secas | Até 5/3 | Iracema | Até 17/3 | Dom Casmurro | Até 1/4 | 1 vence esta semana
```

Leia com calma, porque está tudo ali. **Um** `GET`, embora duas partes da tela usem os dados. O selo passou de 2 para 1 **sem ninguém avisá-lo**. E a segunda tentativa nem chegou ao servidor: a regra barrou antes.

Os outros testes são menores, um por camada:

| O que se testa | Com o quê |
| --- | --- |
| Regra: `recusa`, `renovado` | Nada. É Dart puro |
| Tarefa: a ordem dos passos | Um `Emprestimos` na memória |
| API: nomes dos campos, 404, texto torto | `MockClient` |
| Repositório: um pedido só, erro traduzido, ordem | Uma API falsa |
| Controlador: textos, botão travado | `Emprestimos` na memória |
| Tela: lista vazia, carga, aviso | O controlador, já no estado desejado |

## Compare com o guia do Flutter

A documentação oficial recomenda quase isto, com outros nomes: *View*, *ViewModel*, *Repository* e *Service*. O nosso `MeusEmprestimos` é o *ViewModel*, e a `ApiDeEmprestimos`, o *Service*. As diferenças:

- O guia deixa o *ViewModel* falar direto com o repositório e trata casos de uso como **opcionais**. Aqui, `atualizar` vai direto, e só `renovar`, que tem regra, passa por uma tarefa.
- O guia sugere uma classe `Command` para cada ação da tela, no lugar do nosso `renovando`. Está em [MVVM](/conceitos/mvvm-no-flutter).
- Para entregar os objetos, ele usa o pacote `provider`. Está em [injeção de dependência](/conceitos/injecao-de-dependencia-no-flutter).

## Quanto disso você precisa?

Cada peça responde a um problema. Sem o problema, não ponha a peça:

| Ponha | Quando |
| --- | --- |
| Regra em arquivo próprio | Sempre que houver uma regra |
| Controlador fora do widget | A tela tem mais de dois estados |
| Repositório | Duas telas usam o mesmo dado, ou há cache |
| Interface no meio | Você vai trocar a fonte, ou o teste exige |
| Tarefa em classe própria | Mais de um passo, ou mais de uma tela a usa |

Um aplicativo pequeno vive bem com três arquivos: regra, dados e tela.

> [!sim] Seguir um toque com o dedo
>
> Escolha um botão e leia do `onPressed` até o servidor, e de volta. Se o caminho passa por cada camada uma vez e volta pela verdade, a arquitetura está de pé.

> [!nao] Atualizar a tela à mão
>
> Depois de renovar, fazer `lista[2] = novo` no controlador, para “ficar mais rápido”. Agora há duas verdades, e o selo volta a mentir.

> [!atencao] Resposta na hora
>
> Para o prazo mudar antes de o servidor responder, mexa no **repositório**: ele mostra o novo valor, manda o pedido e desfaz se falhar. As telas não mudam uma linha. O guia do Flutter chama isso de estado otimista.
