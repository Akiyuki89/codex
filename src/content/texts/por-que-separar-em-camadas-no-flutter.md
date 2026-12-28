> [!definicao]
>
> **Separar em camadas** é dividir o código pelo **motivo que o faria mudar**. O endereço do servidor muda por um motivo. A regra da renovação, por outro. A cor do botão, por um terceiro. Cada um mora em um lugar, e mudar um não obriga a mexer nos outros.

> [!analogia] A gaveta da bagunça
>
> Toda cozinha tem uma gaveta com pilha, barbante, tesoura, vela e a conta da luz. Enquanto há dez coisas, você acha tudo. Com cem, procurar a pilha espeta o dedo na tesoura. Ninguém decidiu fazer a gaveta assim. Ela foi enchendo, porque guardar ali era **sempre o mais rápido naquele dia**.

```animacao
gaveta-da-bagunca-fl
```

## A tela que faz tudo

No Sebinho, a pessoa abre um empréstimo e pode **renovar** o prazo. As regras são poucas: no máximo duas renovações, ninguém esperando o livro, e nada de atraso. Se o novo dia cair em um domingo, passa para segunda.

A primeira versão ficou assim. Ela funciona:

```dart antes.dart
import 'dart:convert';

import 'package:http/http.dart' as http;
import 'package:material_ui/material_ui.dart';
import 'package:shared_preferences/shared_preferences.dart';

class TelaDoEmprestimo extends StatefulWidget {
  const TelaDoEmprestimo({super.key, required this.id});
  final String id;

  @override
  State<TelaDoEmprestimo> createState() => _TelaDoEmprestimoState();
}

class _TelaDoEmprestimoState extends State<TelaDoEmprestimo> {
  Map<String, dynamic>? dados;

  @override
  void initState() {
    super.initState();
    _carregar();
  }

  Future<void> _carregar() async {
    final prefs = await SharedPreferences.getInstance();
    try {
      final r = await http.get(Uri.parse('https://api.exemplo.com.br/emprestimos/${widget.id}'));
      await prefs.setString('emprestimo_${widget.id}', r.body);
      setState(() => dados = jsonDecode(r.body));
    } catch (e) {
      final guardado = prefs.getString('emprestimo_${widget.id}');
      if (guardado != null) setState(() => dados = jsonDecode(guardado));
    }
  }

  Future<void> _renovar() async {
    final prazo = DateTime.parse(dados!['devolver_em']);
    if (DateTime.now().isAfter(prazo)) {
      _avisar('Devolva o livro para renovar.');
      return;
    }
    if (dados!['renovacoes'] >= 2) {
      _avisar('Você já renovou duas vezes.');
      return;
    }
    if (dados!['fila'] > 0) {
      _avisar('Outra pessoa está esperando este livro.');
      return;
    }
    var novo = prazo.add(const Duration(days: 14));
    if (novo.weekday == DateTime.sunday) novo = novo.add(const Duration(days: 1));
    final r = await http.post(
      Uri.parse('https://api.exemplo.com.br/emprestimos/${widget.id}/renovar'),
      body: jsonEncode({'devolver_em': novo.toIso8601String().substring(0, 10)}),
    );
    if (r.statusCode == 200) {
      setState(() {
        dados!['devolver_em'] = novo.toIso8601String().substring(0, 10);
        dados!['renovacoes'] += 1;
      });
      _avisar('Renovado.');
    } else {
      _avisar('Erro ${r.statusCode}');
    }
  }

  void _avisar(String texto) =>
      ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(texto)));

  @override
  Widget build(BuildContext context) {
    if (dados == null) return const Scaffold(body: Center(child: CircularProgressIndicator()));
    final d = DateTime.parse(dados!['devolver_em']);
    return Scaffold(
      appBar: AppBar(title: Text(dados!['titulo'])),
      body: Text('Devolver até ${d.day}/${d.month}/${d.year}'),
      floatingActionButton: dados!['renovacoes'] < 2
          ? FloatingActionButton.extended(onPressed: _renovar, label: const Text('Renovar'))
          : null,
    );
  }
}
```

Oitenta linhas, e nenhuma é absurda. Quem escreveu entregou no prazo. O problema aparece **depois**.

## O que chega no mês seguinte

| Pedido | Onde se mexe |
| --- | --- |
| “Sócio do clube renova três vezes” | No `_renovar` **e** no `build`, que também tem um 2 |
| “O servidor vai mandar `prazo` em vez de `devolver_em`” | Em quatro linhas, todas texto livre |
| “Mostrar o botão também na lista” | Copiar a regra para outra tela, ou importar uma tela na outra |
| “Provar que domingo passa para segunda” | Montar a tela, um servidor falso, um disco falso, e esperar uma data que caia no domingo |

A última linha é o sinal mais claro. Se é **difícil testar uma regra de três palavras**, é porque ela está colada em coisas que não têm nada a ver com ela.

Há também defeitos que já estão ali, escondidos no meio. Se a pessoa sair da tela durante a carga, o `setState` falha. Se tocar duas vezes no botão, renova duas vezes. Ninguém viu, porque para ver é preciso ler as oitenta linhas pensando em quatro assuntos.

## Separando pelos motivos

A regra vai para um arquivo que **não importa nada**:

```dart emprestimo.dart
enum Recusa { atrasado, limite, fila }

class Emprestimo {
  const Emprestimo({
    required this.id,
    required this.titulo,
    required this.devolverEm,
    required this.renovacoes,
    required this.fila,
  });

  static const limite = 2;

  final String id;
  final String titulo;
  final DateTime devolverEm;
  final int renovacoes;
  final int fila;

  /// Por que não dá para renovar hoje. Nulo: dá.
  Recusa? recusa(DateTime hoje) {
    if (hoje.isAfter(devolverEm)) return Recusa.atrasado;
    if (renovacoes >= limite) return Recusa.limite;
    if (fila > 0) return Recusa.fila;
    return null;
  }

  Emprestimo renovado() {
    final prazo = DateTime(devolverEm.year, devolverEm.month, devolverEm.day + 14);
    final fechado = prazo.weekday == DateTime.sunday;
    return Emprestimo(
      id: id,
      titulo: titulo,
      devolverEm: fechado ? DateTime(prazo.year, prazo.month, prazo.day + 1) : prazo,
      renovacoes: renovacoes + 1,
      fila: fila,
    );
  }
}
```

Quem fala com o servidor e com o disco sabe o nome de cada campo, e **só ele** sabe:

```dart emprestimos.dart
import 'dart:convert';

import 'package:http/http.dart' as http;
import 'package:shared_preferences/shared_preferences.dart';

import 'emprestimo.dart';

class Emprestimos {
  static final _base = Uri.parse('https://api.exemplo.com.br/emprestimos/');

  Future<Emprestimo> buscar(String id) async {
    final disco = await SharedPreferences.getInstance();
    final chave = 'emprestimo_$id';
    try {
      final resposta = await http.get(_base.resolve(id));
      if (resposta.statusCode != 200) throw http.ClientException('${resposta.statusCode}');
      await disco.setString(chave, resposta.body);
      return _ler(id, resposta.body);
    } on http.ClientException {
      final guardado = disco.getString(chave);
      if (guardado == null) rethrow;
      return _ler(id, guardado);
    }
  }

  Future<void> salvar(Emprestimo novo) async {
    final resposta = await http.post(
      _base.resolve('${novo.id}/renovar'),
      body: jsonEncode({'devolver_em': _dia(novo.devolverEm)}),
    );
    if (resposta.statusCode != 200) throw http.ClientException('${resposta.statusCode}');
  }

  static Emprestimo _ler(String id, String corpo) => switch (jsonDecode(corpo)) {
    {
      'titulo': final String titulo,
      'devolver_em': final String dia,
      'renovacoes': final int renovacoes,
      'fila': final int fila,
    } =>
      Emprestimo(
        id: id,
        titulo: titulo,
        devolverEm: DateTime.parse(dia),
        renovacoes: renovacoes,
        fila: fila,
      ),
    _ => throw const FormatException('empréstimo em formato desconhecido'),
  };

  static String _dia(DateTime d) => d.toIso8601String().substring(0, 10);
}
```

E a tela fica com o que é de tela: mostrar, ouvir o toque, escolher as palavras.

```dart depois.dart
import 'package:http/http.dart' show ClientException;
import 'package:material_ui/material_ui.dart';

import 'emprestimo.dart';
import 'emprestimos.dart';

class TelaDoEmprestimo extends StatefulWidget {
  const TelaDoEmprestimo({super.key, required this.id});
  final String id;

  @override
  State<TelaDoEmprestimo> createState() => _TelaDoEmprestimoState();
}

class _TelaDoEmprestimoState extends State<TelaDoEmprestimo> {
  final _emprestimos = Emprestimos();
  Emprestimo? _atual;
  bool _enviando = false;

  @override
  void initState() {
    super.initState();
    _carregar();
  }

  Future<void> _carregar() async {
    final emprestimo = await _emprestimos.buscar(widget.id);
    if (mounted) setState(() => _atual = emprestimo);
  }

  Future<void> _renovar(Emprestimo atual) async {
    if (_enviando) return;
    if (atual.recusa(DateTime.now()) case final recusa?) return _avisar(_frase(recusa));

    _enviando = true;
    try {
      final novo = atual.renovado();
      await _emprestimos.salvar(novo);
      if (!mounted) return;
      setState(() => _atual = novo);
      _avisar('Renovado.');
    } on ClientException {
      if (mounted) _avisar('Não conseguimos renovar. Tente de novo.');
    } finally {
      _enviando = false;
    }
  }

  static String _frase(Recusa recusa) => switch (recusa) {
    Recusa.atrasado => 'Devolva o livro para renovar.',
    Recusa.limite => 'Você já renovou duas vezes.',
    Recusa.fila => 'Outra pessoa está esperando este livro.',
  };

  void _avisar(String texto) =>
      ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(texto)));

  @override
  Widget build(BuildContext context) {
    final atual = _atual;
    if (atual == null) return const Scaffold(body: Center(child: CircularProgressIndicator()));
    final d = atual.devolverEm;
    return Scaffold(
      appBar: AppBar(title: Text(atual.titulo)),
      body: Text('Devolver até ${d.day}/${d.month}/${d.year}'),
      floatingActionButton: atual.renovacoes < Emprestimo.limite
          ? FloatingActionButton.extended(
              onPressed: () => _renovar(atual),
              label: const Text('Renovar'),
            )
          : null,
    );
  }
}
```

## O mesmo teste nas duas

Uma arrumação só vale se nada mudou para quem usa. Escrevemos um teste **pela tela** e o rodamos nas duas versões, sem trocar uma linha:

```dart
import 'dart:convert';

import 'package:flutter_test/flutter_test.dart';
import 'package:http/http.dart' as http;
import 'package:http/testing.dart';
import 'package:material_ui/material_ui.dart';
import 'package:shared_preferences/shared_preferences.dart';

import 'antes.dart' as antes;
import 'depois.dart' as depois;

void main() {
  final telas = <String, Widget Function()>{
    'antes': () => const antes.TelaDoEmprestimo(id: '42'),
    'depois': () => const depois.TelaDoEmprestimo(id: '42'),
  };

  for (final MapEntry(key: versao, value: criar) in telas.entries) {
    testWidgets(versao, (tester) async {
      SharedPreferences.setMockInitialValues({});
      final enviados = <String>[];
      final servidor = MockClient((pedido) async {
        if (pedido.method == 'POST') enviados.add(pedido.body);
        return http.Response(
          jsonEncode({'titulo': 'Dom Casmurro', 'devolver_em': '2099-03-02', 'renovacoes': 1, 'fila': 0}),
          200,
        );
      });

      await http.runWithClient(() async {
        await tester.pumpWidget(MaterialApp(home: criar()));
        await tester.pumpAndSettle();
        await tester.tap(find.text('Renovar'));
        await tester.pumpAndSettle();
      }, () => servidor);

      print('$versao: enviou $enviados');
      print('  na tela: ${tester.widget<Text>(find.textContaining('Devolver')).data}');
      print('  o botão sumiu: ${find.text('Renovar').evaluate().isEmpty}');
    });
  }
}
```

```text
antes: enviou [{"devolver_em":"2099-03-16"}]
  na tela: Devolver até 16/3/2099
  o botão sumiu: true
depois: enviou [{"devolver_em":"2099-03-16"}]
  na tela: Devolver até 16/3/2099
  o botão sumiu: true
```

Agora veja o teste da **regra**, que antes não existia porque dava trabalho demais:

```dart
import 'package:flutter_test/flutter_test.dart';

import 'emprestimo.dart';

Emprestimo com({String ate = '2027-03-02', int renovacoes = 0, int fila = 0}) => Emprestimo(
  id: '42',
  titulo: 'Dom Casmurro',
  devolverEm: DateTime.parse(ate),
  renovacoes: renovacoes,
  fila: fila,
);

void main() {
  test('renovação', () {
    final hoje = DateTime(2027, 3);
    print(com().recusa(hoje));
    print(com(renovacoes: 2).recusa(hoje));
    print(com(fila: 1).recusa(hoje));
    print(com(ate: '2027-02-10').recusa(hoje));

    final novo = com(ate: '2027-03-07').renovado().devolverEm; // 21/03/2027 é domingo
    print('${novo.day}/${novo.month}, dia ${novo.weekday} da semana');
  });
}
```

```text
null
Recusa.limite
Recusa.fila
Recusa.atrasado
22/3, dia 1 da semana
```

Cinco casos, sem tela, sem servidor, sem esperar domingo. No nosso computador, cada caso da regra levou cerca de **um milésimo de milissegundo**. Cada teste pela tela, uns **45 milissegundos**. É essa distância que faz uma equipe ter quinhentos testes, e não cinco.

Com a regra sozinha na mesa, aparece mais um defeito. O prazo é guardado como **meia-noite**, e `DateTime.now()` tem hora. Quem tenta renovar no último dia, às dez da manhã, já ouve que atrasou:

```dart
bool atrasou(DateTime prazo, DateTime agora) => agora.isAfter(prazo);

bool atrasouDeVerdade(DateTime prazo, DateTime agora) =>
    DateTime(agora.year, agora.month, agora.day).isAfter(prazo);

void main() {
  final prazo = DateTime(2027, 3, 2);
  final noUltimoDia = DateTime(2027, 3, 2, 10);
  print('${atrasou(prazo, noUltimoDia)} ${atrasouDeVerdade(prazo, noUltimoDia)}');
}
```

```text
true false
```

O engano está igual nas duas versões, de propósito. Primeiro se arruma **sem mudar nada**, e o teste confirma. Depois se corrige, em um passo separado. Agora a correção é uma linha, em um arquivo só, com um caso de teste ao lado.

## O que melhorou de verdade

Não foi o número de linhas: a segunda versão tem o **dobro**. O que mudou:

- “Sócio renova três vezes” mexe em **um** arquivo, e o botão acompanha.
- O nome do campo do servidor aparece em um lugar só.
- A lista de empréstimos usa `recusa()` sem conhecer a tela.
- Um campo que falta vira um erro com nome, e não um `null` que explode longe dali.
- Os defeitos escondidos ficaram visíveis, porque sobrou pouca coisa em volta.

A tela ainda cria o próprio `Emprestimos()`, e a regra e a ordem dos passos ainda dividem a casa com o `setState`. Os próximos artigos resolvem isso, um motivo por vez.

## Quando não separar

Camada custa: mais arquivos, mais nomes, mais caminho entre o toque e o resultado. Um protótipo que será jogado fora, uma tela de “sobre”, um aplicativo de duas telas feito por uma pessoa: escreva direto.

A hora de separar costuma dar sinais:

1. A **mesma regra** apareceu em dois lugares.
2. Um teste simples pede um servidor falso.
3. Você abre o arquivo e precisa **procurar** onde mexer.
4. Duas pessoas brigam no Git pelo mesmo arquivo, toda semana.

> [!sim] Começar pela regra
>
> Se for para separar uma coisa só, separe a decisão. Um arquivo sem nenhum `import` já paga o esforço, mesmo com o resto junto.

> [!nao] Camadas de enfeite
>
> Cinco classes que só repassam a chamada para a próxima. Quem lê atravessa todas e não acha decisão nenhuma. Isso é a gaveta da bagunça com divisórias.

> [!atencao] Pergunte “quem pediria isto?”
>
> O dono da biblioteca pede a regra. A equipe do servidor pede o formato. A desenhista pede a cor. Se três pessoas diferentes fariam você abrir o mesmo arquivo, ele tem três assuntos.
