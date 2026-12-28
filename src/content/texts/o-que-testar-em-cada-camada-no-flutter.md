> [!definicao]
>
> Um **teste automático** é um código que usa o seu código e confere o resultado. **Testar por camada** é escolher, para cada coisa que pode dar errado, o teste **menor** que a percebe. Uma conta errada não precisa do aplicativo inteiro aberto para aparecer.

> [!analogia] Provar o molho, o prato e o jantar
>
> A cozinheira prova o **molho** na colher, dez vezes, enquanto ele ferve. Prova o **prato** montado uma ou duas vezes. E, antes da festa, faz um **jantar** de ensaio com a mesa posta. Se ela só provasse no jantar, saberia que algo está salgado, mas não o quê, e já seria tarde. Se só provasse o molho, ninguém veria que faltou garfo.

```animacao
colher-prato-mesa-fl
```

## Os tamanhos

| | Regra | Peça de tela | Aplicativo |
| --- | --- | --- | --- |
| Nome | teste de **unidade** | teste de **widget** | teste de **integração** |
| O que roda | uma classe ou função | uma tela, em memória | o aplicativo, em um aparelho |
| Confiança que dá | menor | maior | a maior |
| Custo de manter | menor | maior | o maior |
| Velocidade | rápido | rápido | lento |
| Quantos ter | muitos | vários | poucos, dos caminhos essenciais |

As linhas de confiança, custo e velocidade são as que a documentação do Flutter usa. Existe um quarto tipo, o [golden test](/conceitos/golden-tests-no-flutter), que compara **figuras**.

## Um recurso, três testes

O Sebinho deixa renovar um empréstimo. Há uma regra, um pedido ao servidor e um botão. Cada um pode quebrar sozinho.

### O molho: a regra

```dart renovacao.dart
enum Impedimento { reservado, limite, atrasado }

class Emprestimo {
  const Emprestimo({
    required this.id,
    required this.vence,
    this.renovacoes = 0,
    this.temFila = false,
  });

  final int id;
  final DateTime vence;
  final int renovacoes;
  final bool temFila;
}

/// Nulo quer dizer que pode renovar.
Impedimento? impedimento(Emprestimo e, {required DateTime hoje}) {
  if (hoje.isAfter(e.vence)) return Impedimento.atrasado;
  if (e.temFila) return Impedimento.reservado;
  if (e.renovacoes >= 2) return Impedimento.limite;
  return null;
}
```

Aqui moram os casos de **borda**: o próprio dia do vencimento, a segunda renovação, dois impedimentos juntos. É o teste mais barato, então é onde se testa **tudo**:

```dart renovacao_test.dart
import 'package:flutter_test/flutter_test.dart';

import 'renovacao.dart';

void main() {
  final vence = DateTime(2026, 5, 10);
  Emprestimo com({int renovacoes = 0, bool fila = false}) => Emprestimo(
    id: 1, vence: vence, renovacoes: renovacoes, temFila: fila);

  final casos = [
    ('no dia do vencimento', com(), vence, null),
    ('um dia depois', com(), DateTime(2026, 5, 11), Impedimento.atrasado),
    ('segunda renovação', com(renovacoes: 1), vence, null),
    ('terceira', com(renovacoes: 2), vence, Impedimento.limite),
    ('com fila e no limite', com(renovacoes: 2, fila: true), vence,
        Impedimento.reservado),
  ];
  for (final (nome, emprestimo, hoje, esperado) in casos) {
    test(nome, () {
      expect(impedimento(emprestimo, hoje: hoje), esperado);
      print('$nome: ${esperado?.name ?? 'pode'}');
    });
  }
}
```

```text
no dia do vencimento: pode
um dia depois: atrasado
segunda renovação: pode
terceira: limite
com fila e no limite: reservado
```

Uma tabela de casos dentro do teste deixa claro o que falta. Para cobrir mais um, é mais uma linha.

### O garfo: a conversa com o servidor

O que quebra aqui é outra coisa: endereço errado, campo com outro nome, código de resposta esquecido. O servidor entra de mentira:

```dart emprestimos_na_api.dart
import 'dart:convert';

import 'package:http/http.dart' as http;

class RenovacaoRecusada implements Exception {}

class EmprestimosNaApi {
  EmprestimosNaApi(this._cliente, this._base);

  final http.Client _cliente;
  final Uri _base;

  Future<DateTime> renovar(int id) async {
    final r = await _cliente.post(_base.resolve('/emprestimos/$id/renovar'));
    if (r.statusCode == 409) throw RenovacaoRecusada();
    if (r.statusCode != 200) throw http.ClientException('HTTP ${r.statusCode}');
    final corpo = jsonDecode(r.body) as Map<String, Object?>;
    return DateTime.parse(corpo['vence']! as String);
  }
}
```

```dart emprestimos_na_api_test.dart
import 'package:flutter_test/flutter_test.dart';
import 'package:http/http.dart' as http;
import 'package:http/testing.dart';

import 'emprestimos_na_api.dart';

void main() {
  EmprestimosNaApi api(http.Response resposta) => EmprestimosNaApi(
    MockClient((pedido) async {
      print('${pedido.method} ${pedido.url.path} -> ${resposta.statusCode}');
      return resposta;
    }),
    Uri.parse('https://api.sebinho.example'),
  );

  test('lê a nova data', () async {
    final data = await api(http.Response('{"vence":"2026-05-24"}', 200)).renovar(7);
    expect(data, DateTime(2026, 5, 24));
  });

  test('409 vira recusa', () async {
    await expectLater(
      api(http.Response('', 409)).renovar(7),
      throwsA(isA<RenovacaoRecusada>()),
    );
  });
}
```

```text
POST /emprestimos/7/renovar -> 200
POST /emprestimos/7/renovar -> 409
```

### O prato: a tela

A tela não repete os casos da regra. Ela confere se cada **situação** aparece e se o botão chama quem deve:

```dart botao_renovar.dart
import 'package:material_ui/material_ui.dart';

import 'renovacao.dart';

class BotaoRenovar extends StatelessWidget {
  const BotaoRenovar({super.key, required this.impede, required this.renovar});

  final Impedimento? impede;
  final VoidCallback renovar;

  @override
  Widget build(BuildContext context) => Column(
    mainAxisSize: MainAxisSize.min,
    children: [
      FilledButton(
        onPressed: impede == null ? renovar : null,
        child: const Text('Renovar'),
      ),
      if (impede case final motivo?)
        Text(switch (motivo) {
          Impedimento.reservado => 'Alguém está esperando este livro',
          Impedimento.limite => 'Você já renovou duas vezes',
          Impedimento.atrasado => 'Devolva primeiro: está atrasado',
        }),
    ],
  );
}
```

```dart botao_renovar_test.dart
import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';

import 'botao_renovar.dart';
import 'renovacao.dart';

void main() {
  Future<int> tocar(WidgetTester tester, Impedimento? impede) async {
    var chamadas = 0;
    await tester.pumpWidget(
      MaterialApp(
        home: Scaffold(
          body: BotaoRenovar(impede: impede, renovar: () => chamadas++),
        ),
      ),
    );
    await tester.tap(find.text('Renovar'));
    return chamadas;
  }

  testWidgets('livre, o toque chama', (tester) async {
    expect(await tocar(tester, null), 1);
  });

  testWidgets('impedido, explica e não chama', (tester) async {
    expect(await tocar(tester, Impedimento.reservado), 0);
    expect(find.text('Alguém está esperando este livro'), findsOneWidget);
  });
}
```

### O jantar: o caminho inteiro

Um teste de [integração](/conceitos/testes-de-integracao-no-flutter) abre o aplicativo em um celular, entra, acha o empréstimo e renova. **Um** caminho, o que dá certo. Os casos de borda já foram provados na colher.

## Quem percebe o quê

| O defeito | Regra | Rede | Tela | Aplicativo |
| --- | --- | --- | --- | --- |
| "dois" virou "três" na regra | sim | | | talvez |
| O campo `vence` mudou de nome | | sim | | talvez |
| O botão sumiu atrás do teclado | | | talvez | sim |
| Esqueci de ligar o botão à função | | | sim | sim |
| Falta a permissão de internet no Android | | | | sim |
| O servidor de verdade mudou sem avisar | | | | só se falar com ele |

O teste do aplicativo percebe quase tudo. E mesmo assim ele não substitui os outros: diz **que** quebrou, e não **onde**, leva minutos e depende de um aparelho.

## O que não testar

- **O Flutter.** Que um `Padding` põe espaço, a equipe dele já testa.
- **O pacote.** Teste o **seu uso** dele, na borda.
- **O jeito de fazer.** "O método `_filtrar` foi chamado uma vez" quebra a cada melhoria do código. "Digitei *ira* e só ficou Iracema" continua valendo.
- **Código gerado.** O gerador já tem os testes dele.
- **Um getter que só devolve um campo.** Não há o que errar.

## Por onde começar

**Em um projeto sem nenhum teste**

```fluxo
Escreva um teste do caminho mais importante, no aplicativo.
Tire uma regra de dentro de uma tela.
Cubra essa regra com uma tabela de casos.
Quando aparecer um defeito, escreva antes o teste que falha.
Conserte até ele passar.
Repita a cada defeito e a cada regra nova.
```

O passo do defeito é o que mais rende. Ele escreve testes exatamente onde o projeto costuma errar.

Se tirar a regra de dentro da tela parecer impossível, o problema é do desenho. Código difícil de testar quase sempre é código em que tudo depende de tudo. As [camadas](/conceitos/dominio-aplicacao-dados-e-tela-no-flutter) resolvem os dois de uma vez.

> [!sim] Quando usar
>
> Sempre que alguém depender do recurso e o projeto for viver mais que alguns meses. Regras com casos de borda vêm primeiro.

> [!nao] Quando não usar
>
> Em protótipo que vai para o lixo na semana que vem. Teste protege o que fica.

> [!atencao] Resumindo
>
> Prove o molho dez vezes, o prato algumas e o jantar uma. Escolha o menor teste que percebe o defeito, e confira o que a pessoa vê, não o jeito como você cozinhou.
