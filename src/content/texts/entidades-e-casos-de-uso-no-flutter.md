> [!definicao]
>
> **Entidade** é uma coisa do negócio que tem identidade e muda com o tempo: este exemplar, este empréstimo. **Objeto de valor** é um dado sem identidade, que só vale pelo conteúdo: dez reais, um ISBN. **Caso de uso** é uma tarefa completa que alguém quer realizar: emprestar um livro.

> [!analogia] O xadrez
>
> O bispo anda na diagonal. Isso vale na praça, no campeonato e no celular, e é **a peça que sabe**. Uma jogada é outra coisa: você escolhe a peça, confere, move, aperta o relógio, anota. São **passos, em ordem**. As regras são as entidades. A jogada é o caso de uso. Trocar o relógio de marca não muda como o bispo anda.

```animacao
xadrez-e-jogadas-fl
```

## Valores que já nascem certos

Um ISBN é o número do livro, com treze algarismos, e o último confere os outros. Se ele viaja como `String`, cada função precisa se perguntar se está certo. Um **objeto de valor** responde uma vez, na entrada:

```dart valores.dart
/// O número do livro, já conferido.
extension type const Isbn._(String valor) {
  /// Nulo quando não é um ISBN de treze algarismos válido.
  static Isbn? ler(String texto) {
    final limpo = texto.replaceAll(RegExp('[- ]'), '');
    if (!RegExp(r'^97[89]\d{10}$').hasMatch(limpo)) return null;

    var soma = 0;
    for (var i = 0; i < 13; i++) {
      soma += int.parse(limpo[i]) * (i.isEven ? 1 : 3);
    }
    return soma % 10 == 0 ? Isbn._(limpo) : null;
  }
}

/// Dinheiro em centavos. Com `double`, 0.1 + 0.2 não dá 0.3.
extension type const Centavos(int valor) {
  Centavos operator +(Centavos outro) => Centavos(valor + outro.valor);
  Centavos operator *(int vezes) => Centavos(valor * vezes);
  bool operator >(Centavos outro) => valor > outro.valor;
}
```

```dart
import 'valores.dart';

void main() {
  print(Isbn.ler('978-85-359-0277-8'));
  print(Isbn.ler('978-85-359-0277-1'));
  print(Centavos(50) * 3 > Centavos(100));
}
```

```text
9788535902778
null
true
```

O segundo tem um algarismo trocado e não vira ISBN. Daqui para dentro, quem recebe um `Isbn` **não confere mais nada**. O construtor `_` é privado, então não há outro jeito de criar um.

A `extension type` existe só para o compilador: na memória, continua sendo a `String`. E o compilador não deixa mais trocar o ISBN pelo código do leitor, o que com duas `String` passaria calado.

## Um estado de cada vez

O exemplar pode estar na estante, com alguém, ou no restauro. A versão que aparece primeiro é esta:

```dart
class Exemplar {
  bool emprestado;
  bool emRestauro;
  String? leitor;
  DateTime? devolverEm;
}
```

Ela permite um exemplar emprestado **sem leitor**, ou emprestado e no restauro ao mesmo tempo. Ninguém quer isso, e o código aceita. Com uma classe `sealed`, o absurdo não se escreve:

```dart exemplar.dart
import 'valores.dart';

sealed class Situacao {
  const Situacao();
}

class NaEstante extends Situacao {
  const NaEstante();
}

class NoRestauro extends Situacao {
  const NoRestauro(this.desde);
  final DateTime desde;
}

class ComLeitor extends Situacao {
  const ComLeitor(this.leitor, this.devolverEm, {this.renovacoes = 0});

  final String leitor;
  final DateTime devolverEm;
  final int renovacoes;
}

class Exemplar {
  const Exemplar(this.codigo, this.isbn, [this.situacao = const NaEstante()]);

  final String codigo;
  final Isbn isbn;
  final Situacao situacao;

  static const _porDia = Centavos(50);
  static const _teto = Centavos(1000);

  /// Quanto se deve se devolver hoje.
  Centavos multa(DateTime hoje) {
    final com = situacao;
    if (com is! ComLeitor || !hoje.isAfter(com.devolverEm)) return const Centavos(0);
    final valor = _porDia * hoje.difference(com.devolverEm).inDays;
    return valor > _teto ? _teto : valor;
  }

  Exemplar emprestado(String leitor, DateTime hoje) {
    if (situacao is! NaEstante) throw StateError('o exemplar $codigo não está na estante');
    return Exemplar(codigo, isbn, ComLeitor(leitor, _diaUtil(hoje, 14)));
  }

  Exemplar devolvido() => Exemplar(codigo, isbn);

  static DateTime _diaUtil(DateTime de, int dias) {
    final dia = DateTime(de.year, de.month, de.day + dias);
    return dia.weekday == DateTime.sunday ? DateTime(dia.year, dia.month, dia.day + 1) : dia;
  }

  // Dois objetos com o mesmo código são o mesmo exemplar, mesmo em dias diferentes.
  @override
  bool operator ==(Object other) => other is Exemplar && other.codigo == codigo;

  @override
  int get hashCode => codigo.hashCode;
}
```

Três escolhas que valem para qualquer entidade:

- **Ela não muda por dentro.** `emprestado()` devolve outra. Quem guardou a antiga não leva susto.
- **Ela se defende.** Emprestar o que não está na estante é erro de quem programou, e por isso lança `StateError`. Se fosse algo que a pessoa pode causar, seria uma resposta.
- **A igualdade é o código.** Dois valores são iguais pelo conteúdo. Duas entidades, pela identidade. Algumas equipes preferem comparar tudo, porque o Flutter usa a igualdade para decidir se redesenha. Escolha uma regra e escreva.

> **Entidade não é a linha do banco.** Aqui não há `fromJson`, nem `@Column`. O formato que vem de fora tem a sua própria classe, em [mapear dados entre camadas](/conceitos/mapear-dados-entre-camadas-no-flutter).

## A tarefa inteira

Emprestar envolve o exemplar, o leitor e o registro. Nenhuma entidade sozinha dá conta. É aqui que entra o caso de uso:

```dart emprestar_livro.dart
import 'exemplar.dart';
import 'valores.dart';

class Leitor {
  const Leitor(this.id, {this.comEle = const [], this.deve = const Centavos(0)});

  final String id;
  final List<String> comEle;
  final Centavos deve;

  static const maximo = 3;
}

abstract interface class Leitores {
  Future<Leitor?> porId(String id);
}

abstract interface class Exemplares {
  Future<Exemplar?> porCodigo(String codigo);
  Future<void> guardar(Exemplar exemplar);
}

/// Tudo o que pode acontecer. A tela trata cada um.
sealed class ResultadoDoEmprestimo {
  const ResultadoDoEmprestimo();
}

class Emprestou extends ResultadoDoEmprestimo {
  const Emprestou(this.devolverEm);
  final DateTime devolverEm;
}

class NaoEncontrado extends ResultadoDoEmprestimo {
  const NaoEncontrado();
}

class ComMulta extends ResultadoDoEmprestimo {
  const ComMulta(this.valor);
  final Centavos valor;
}

class LivrosDemais extends ResultadoDoEmprestimo {
  const LivrosDemais();
}

class ForaDaEstante extends ResultadoDoEmprestimo {
  const ForaDaEstante();
}

/// Uma pessoa leva um exemplar para casa.
class EmprestarLivro {
  EmprestarLivro(this._leitores, this._exemplares, this._agora);

  final Leitores _leitores;
  final Exemplares _exemplares;
  final DateTime Function() _agora;

  Future<ResultadoDoEmprestimo> call({required String leitor, required String codigo}) async {
    final (quem, exemplar) = await (_leitores.porId(leitor), _exemplares.porCodigo(codigo)).wait;
    if (quem == null || exemplar == null) return const NaoEncontrado();
    if (quem.deve > const Centavos(0)) return ComMulta(quem.deve);
    if (quem.comEle.length >= Leitor.maximo) return const LivrosDemais();
    if (exemplar.situacao is! NaEstante) return const ForaDaEstante();

    final novo = exemplar.emprestado(quem.id, _agora());
    await _exemplares.guardar(novo);
    return Emprestou((novo.situacao as ComLeitor).devolverEm);
  }
}
```

O nome é um **verbo com complemento**. A classe tem um método público só, `call`, que em Dart se chama como se fosse função: `await emprestar(leitor: ..., codigo: ...)`. Lendo a pasta `aplicacao/`, você vê a lista do que o aplicativo faz.

O teste conta quatro histórias, com guardas de mentira. As quatro passam:

```dart
import 'package:test/test.dart';

import 'emprestar_livro.dart';
import 'exemplar.dart';
import 'valores.dart';

class LeitoresNaMemoria implements Leitores {
  static const _todos = [
    Leitor('ana'),
    Leitor('bia', deve: Centavos(350)),
    Leitor('caio', comEle: ['A1', 'A2', 'A3']),
  ];

  @override
  Future<Leitor?> porId(String id) async => _todos.where((l) => l.id == id).firstOrNull;
}

class ExemplaresNaMemoria implements Exemplares {
  ExemplaresNaMemoria(Exemplar unico) : _dados = {unico.codigo: unico};
  final Map<String, Exemplar> _dados;

  @override
  Future<Exemplar?> porCodigo(String codigo) async => _dados[codigo];

  @override
  Future<void> guardar(Exemplar e) async => _dados[e.codigo] = e;
}

void main() {
  late EmprestarLivro emprestar;

  setUp(() {
    final isbn = Isbn.ler('9788535902778')!;
    emprestar = EmprestarLivro(
      LeitoresNaMemoria(),
      ExemplaresNaMemoria(Exemplar('D7', isbn)),
      () => DateTime(2027, 3, 7), // catorze dias depois é domingo
    );
  });

  test('empresta, e o domingo vira segunda', () async {
    expect(
      await emprestar(leitor: 'ana', codigo: 'D7'),
      isA<Emprestou>().having((r) => r.devolverEm, 'prazo', DateTime(2027, 3, 22)),
    );
  });

  test('o mesmo exemplar não sai duas vezes', () async {
    await emprestar(leitor: 'ana', codigo: 'D7');
    expect(await emprestar(leitor: 'ana', codigo: 'D7'), isA<ForaDaEstante>());
  });

  test('quem deve não leva', () async {
    expect(await emprestar(leitor: 'bia', codigo: 'D7'), isA<ComMulta>());
  });

  test('quem já tem três não leva', () async {
    expect(await emprestar(leitor: 'caio', codigo: 'D7'), isA<LivrosDemais>());
  });
}
```

> **E se dois balcões emprestarem juntos?** Os dois leem “na estante”, os dois guardam. O caso de uso no celular não resolve isso sozinho. Quem dá a última palavra é o **servidor**, com uma gravação condicional. A regra aqui serve para responder rápido e poupar viagem.

## Regra de quem?

| A regra... | Mora em |
| --- | --- |
| Usa só um dado, como o dígito do ISBN | Objeto de valor |
| Usa só o que a coisa sabe de si, como a multa | Entidade |
| Precisa de **duas** coisas, ou de uma ordem de passos | Caso de uso |
| Diz como mostrar | Tela |

Quando a mesma conferência aparece em dois casos de uso, ela está pedindo para descer: vira um método da entidade, ou uma função do domínio.

## Quando não criar

Este caso de uso não faz nada:

```dart
class BuscarLivros {
  BuscarLivros(this._livros);
  final Livros _livros;

  Future<List<Livro>> call() => _livros.todos();
}
```

Ele repassa. O guia oficial do Flutter sugere criar o caso de uso quando houver **dados de mais de um repositório**, lógica **complicada** ou a **mesma lógica em duas telas**. Fora disso, a tela conversa com o repositório por meio do seu `ViewModel`, e está certo.

Algumas equipes criam sempre, para a pasta ficar igual. Também funciona. Combine e saiba o preço: três arquivos a mais por listagem.

> [!sim] Nome que a biblioteca usa
>
> `EmprestarLivro`, `DevolverLivro`, `LivrosDemais`. Quem atende no balcão lê o teste e diz se está certo.

> [!nao] Entidade só com campos
>
> Uma classe com dez campos públicos, e todas as regras em `EmprestimoHelper` e `EmprestimoUtils`. Os dados andam sozinhos, e cada tela confere do seu jeito.

> [!atencao] Caso de uso não chama caso de uso
>
> Quando `RenovarTudo` chama `Renovar` dez vezes, são dez leituras e dez gravações. Puxe a regra comum para o domínio, e deixe cada tarefa com a sua ordem.
