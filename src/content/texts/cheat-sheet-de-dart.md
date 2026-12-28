> [!definicao]
>
> Uma página para **consultar**, e não para aprender. Vale para o Dart 3.14. Cada bloco termina com o caminho para o artigo que explica com calma. O que é de tela está na [cola do Flutter](/conceitos/cheat-sheet-de-flutter).

> [!analogia] A régua com fórmulas
>
> Na papelaria havia uma régua com as **fórmulas impressas** nas costas: área do círculo, volume do cubo. Ela não ensinava geometria a ninguém. Quem já sabia o que procurava virava a régua, achava em dois segundos e **voltava ao desenho**. Quem não sabia ficava olhando para letras. Serve para a mão não parar.

```animacao
regua-com-formulas-fl
```

## Guardar valores

```dart
const maximoDeLivros = 3;        // conhecido ao compilar
final hoje = DateTime(2026, 5, 10); // definido uma vez, ao rodar
var renovacoes = 0;              // pode mudar
late final String saudacao;      // definido depois, uma vez só

void main() {
  renovacoes += 1;
  saudacao = 'Olá, Bia';
  final livro = 'Vidas Secas';
  print('$saudacao: "$livro" tem ${livro.length} letras');
  print('$renovacoes de $maximoDeLivros, em ${hoje.day}/${hoje.month}');
  print('''
várias linhas
sem barra n''');
  print(r'texto cru: $não troca \n');
}
```

```text
Olá, Bia: "Vidas Secas" tem 11 letras
1 de 3, em 10/5
várias linhas
sem barra n
texto cru: $não troca \n
```

| Tipo | Exemplo | Repare |
| --- | --- | --- |
| `int`, `double` | `42`, `3.5` | `7 / 2` é `3.5`, e `7 ~/ 2` é `3` |
| `String` | `'texto'` | soma com `+` ou, melhor, `'$a $b'` |
| `bool` | `true` | não existe "valor que parece verdadeiro" |
| `List`, `Set`, `Map` | `[1]`, `{1}`, `{'a': 1}` | `{}` vazio é um `Map` |
| `Object?` | qualquer coisa | obriga a conferir o tipo |
| `dynamic` | qualquer coisa | desliga a conferência: evite |

Mais: [final e const](/conceitos/variaveis-final-e-const-em-dart), [tipos](/conceitos/tipos-basicos-em-dart), [textos](/conceitos/textos-e-interpolacao-em-dart), [late](/conceitos/late-e-inicializacao-tardia-em-dart), [dynamic](/conceitos/dynamic-object-e-var-em-dart), [dinheiro e datas](/conceitos/numeros-dinheiro-e-datas-em-dart).

## Nulos

| Escreva | Quando |
| --- | --- |
| `pessoa?.nome` | se `pessoa` for nula, o resultado é nulo |
| `apelido ?? 'sem apelido'` | um valor para o lugar do nulo |
| `cache ??= carregar()` | só atribui se estiver nulo |
| `lista?[0]` | índice em uma lista que pode faltar |
| `[1, ?talvez]` | entra na lista só se não for nulo |
| `if (x case final v?) ...` | usa `v` já sem o nulo |
| `pessoa!.nome` | quase nunca: se for nulo, quebra ali |

Mais: [null safety](/conceitos/null-safety-em-dart), [operadores](/conceitos/operadores-que-tratam-null-em-dart).

## Decidir e repetir

```dart
String faixa(int dias) => switch (dias) {
  < 0 => 'data inválida',
  0 => 'no prazo',
  >= 1 && <= 7 => 'atrasado',
  _ => 'muito atrasado',
};

void main() {
  for (final d in [-1, 0, 5, 30]) {
    print('$d: ${faixa(d)}');
  }
  for (var i = 0; i < 6; i++) {
    if (i == 1) continue; // pula
    if (i == 4) break; // sai
    print(i);
  }
  final aberto = DateTime(2026, 5, 10).weekday < DateTime.saturday;
  print(aberto ? 'aberto' : 'fechado');
}
```

```text
-1: data inválida
0: no prazo
5: atrasado
30: muito atrasado
0
2
3
fechado
```

Mais: [switch como expressão](/conceitos/condicoes-e-switch-como-expressao-em-dart), [repetições](/conceitos/repeticoes-em-dart), [assert](/conceitos/assert-em-dart).

## Funções

```dart
int soma(int a, int b) => a + b;

int multa({required int dias, int porDia = 50}) => dias * porDia;

String etiqueta(String titulo, [String? autor]) =>
    autor == null ? titulo : '$titulo, de $autor';

typedef Regra = int Function(int dias);

int aplicar(Regra regra, int dias) => regra(dias);

int Function() contador() {
  var n = 0;
  return () => ++n; // lembra do n
}

void main() {
  print(soma(2, 3));
  print(multa(dias: 4));
  print(etiqueta('Dom Casmurro', 'Machado de Assis'));
  print(aplicar((dias) => dias * 100, 2));
  final proximo = contador();
  proximo();
  print(proximo());
}
```

```text
5
200
Dom Casmurro, de Machado de Assis
200
2
```

| Parâmetro | Como se declara | Como se chama |
| --- | --- | --- |
| por posição | `f(int a)` | `f(1)` |
| por posição, opcional | `f([int a = 0])` | `f()` |
| com nome, obrigatório | `f({required int a})` | `f(a: 1)` |
| com nome, opcional | `f({int a = 0})` | `f()` |

Mais: [parâmetros](/conceitos/funcoes-e-parametros-nomeados-em-dart), [closures](/conceitos/funcoes-anonimas-e-closures-em-dart), [escopo](/conceitos/escopo-em-dart), [typedef](/conceitos/typedef-em-dart).

## Classes

```dart
class Livro {
  const Livro(this.titulo, {this.paginas = 0});

  /// Construtor com nome.
  const Livro.semTitulo() : this('sem título');

  /// Factory: pode decidir o que devolver.
  factory Livro.doJson(Map<String, Object?> json) => switch (json) {
    {'titulo': final String t, 'paginas': final int p} => Livro(t, paginas: p),
    _ => throw FormatException('livro inválido: $json'),
  };

  final String titulo;
  final int paginas;

  bool get longo => paginas > 300;

  Livro copyWith({String? titulo, int? paginas}) =>
      Livro(titulo ?? this.titulo, paginas: paginas ?? this.paginas);

  @override
  bool operator ==(Object other) =>
      other is Livro && other.titulo == titulo && other.paginas == paginas;

  @override
  int get hashCode => Object.hash(titulo, paginas);

  @override
  String toString() => '$titulo ($paginas p.)';
}

// Construtor primário, desde o Dart 3.13.
class Ponto(final int x, final int y);

void main() {
  final livro = Livro.doJson({'titulo': 'Grande Sertão', 'paginas': 600});
  print('$livro, longo: ${livro.longo}');
  print(livro.copyWith(paginas: 100));
  print(const Livro('A') == const Livro('A'));
  print(Ponto(2, 3).y);
  final lista = <String>[]
    ..add('cascata')
    ..add('no mesmo objeto');
  print(lista);
}
```

```text
Grande Sertão (600 p.), longo: true
Grande Sertão (100 p.)
true
3
[cascata, no mesmo objeto]
```

| Palavra antes de `class` | De fora do arquivo, dá para |
| --- | --- |
| nenhuma | criar, estender e implementar |
| `abstract` | estender e implementar, não criar |
| `base` | criar e estender, não implementar |
| `interface` | criar e implementar, não estender |
| `final` | só criar |
| `sealed` | nada disso, e o `switch` conhece todas as filhas |
| `mixin` | misturar com `with`, além de usar como classe |

| Relação | Palavra |
| --- | --- |
| é um tipo de | `extends`, uma só |
| cumpre o contrato de | `implements`, várias |
| ganha as peças de | `with`, várias |

Mais: [construtores](/conceitos/classes-e-construtores-em-dart), [nomeados e factory](/conceitos/construtores-nomeados-const-e-factory-em-dart), [herança e mixins](/conceitos/heranca-interfaces-e-mixins-em-dart), [base, final e interface](/conceitos/classes-base-final-e-interface-em-dart), [igualdade](/conceitos/igualdade-e-hashcode-em-dart).

## Enum, sealed, record e extensões

```dart
enum Estado {
  novo('como novo'),
  usado('com marcas');

  const Estado(this.rotulo);
  final String rotulo;
}

sealed class Resultado {}

class Achou(final String titulo) extends Resultado;

class NaoAchou() extends Resultado;

String dizer(Resultado r) => switch (r) {
  Achou(:final titulo) => 'achou $titulo',
  NaoAchou() => 'nada aqui', // sem "_": o compilador cobra todos
};

extension Primeiro on String {
  String get primeiraPalavra => split(' ').first;
}

extension type Isbn(String valor) {
  bool get valido => valor.length == 13;
}

({int min, int max}) extremos(List<int> n) => (
  min: n.reduce((a, b) => a < b ? a : b),
  max: n.reduce((a, b) => a > b ? a : b),
);

void main() {
  print(Estado.usado.rotulo);
  print(Estado.values.byName('novo').index);
  print(dizer(Achou('Iracema')));
  print('Vidas Secas'.primeiraPalavra);
  print(Isbn('9788535910667').valido);
  final (:min, :max) = extremos([4, 9, 2]);
  print('$min a $max');
  const Estado e = .novo; // ponto curto: o tipo já é conhecido
  print(e.name);
}
```

```text
com marcas
0
achou Iracema
Vidas
true
2 a 9
novo
```

Mais: [enums](/conceitos/enums-em-dart), [sealed](/conceitos/classes-sealed-em-dart), [records](/conceitos/records-em-dart), [extensions e extension types](/conceitos/extensions-e-extension-types-em-dart).

## Padrões

| Padrão | Casa com |
| --- | --- |
| `42`, `'a'` | aquele valor |
| `> 5 && < 10` | a faixa |
| `'a' \|\| 'b'` | qualquer um dos dois |
| `final x` | tudo, e guarda em `x` |
| `final x?` | o que não for nulo |
| `[final a, ..., final b]` | lista: o primeiro e o último |
| `{'id': final int id}` | mapa que tem essa chave com esse tipo |
| `(final a, final b)` | record de dois |
| `Livro(:final titulo)` | objeto daquele tipo, e pega o campo |
| `_` | tudo, sem guardar |
| `caso when condição` | o padrão e mais uma condição |

```dart
void main() {
  final resposta = {
    'livros': [
      {'id': 1, 'titulo': 'Iracema'},
      {'id': 2, 'titulo': 'Senhora'},
    ],
  };
  if (resposta case {'livros': [{'titulo': final String primeiro}, ...]}) {
    print('o primeiro é $primeiro');
  }
  var (a, b) = (1, 2);
  (a, b) = (b, a); // troca
  print('$a $b');
  for (final MapEntry(:key, :value) in {'novos': 3, 'usados': 9}.entries) {
    print('$key: $value');
  }
}
```

```text
o primeiro é Iracema
2 1
novos: 3
usados: 9
```

Mais: [padrões](/conceitos/padroes-e-desestruturacao-em-dart).

## Coleções

```dart
void main() {
  final livros = [
    (titulo: 'Iracema', bairro: 'Centro', dias: 3),
    (titulo: 'Senhora', bairro: 'Norte', dias: 0),
    (titulo: 'Dom Casmurro', bairro: 'Centro', dias: 9),
  ];
  print(livros.where((l) => l.dias > 0).map((l) => l.titulo).toList());
  print(livros.fold<int>(0, (soma, l) => soma + l.dias));
  print(livros.any((l) => l.dias > 7));
  print(livros.every((l) => l.dias > 7));

  final emOrdem = [...livros]..sort((a, b) => b.dias.compareTo(a.dias));
  print(emOrdem.first.titulo);

  final porBairro = <String, int>{};
  for (final l in livros) {
    porBairro.update(l.bairro, (n) => n + 1, ifAbsent: () => 1);
  }
  print(porBairro);

  final comAviso = livros.isNotEmpty;
  print([
    if (comAviso) 'aviso',
    for (final l in livros) l.titulo.toUpperCase(),
    ...['fim'],
  ]);
  print({1, 2, 3}.intersection({2, 3, 4}));
}
```

```text
[Iracema, Dom Casmurro]
12
true
false
Dom Casmurro
{Centro: 2, Norte: 1}
[aviso, IRACEMA, SENHORA, DOM CASMURRO, fim]
{2, 3}
```

| Quero | Escreva |
| --- | --- |
| O primeiro que serve, ou nulo | `lista.where(f).firstOrNull` |
| Sem repetidos | `{...lista}.toList()` ou `lista.toSet()` |
| Só os de um tipo | `lista.whereType<Livro>()` |
| Tirar os nulos | `lista.nonNulls` |
| Um pedaço | `lista.skip(10).take(5)` |
| Juntar listas de dentro | `lista.expand((l) => l.paginas)` |
| Com a posição | `for (final (i, l) in lista.indexed)` |
| Virar texto | `lista.join(', ')` |
| Proteger de mudança | `List.unmodifiable(lista)` |
| Lista para mapa | `{for (final l in lista) l.id: l}` |
| Agrupar | `groupBy(lista, f)`, do pacote `collection` |

`where` e `map` são **preguiçosos**: só trabalham quando alguém pede o resultado, e trabalham **de novo** a cada pedido. Feche com `toList()`.

Mais: [list, set e map](/conceitos/list-set-e-map-em-dart), [transformações](/conceitos/iterable-e-transformacoes-em-dart), [spread, if e for](/conceitos/spread-if-e-for-dentro-de-colecoes-em-dart), [agrupar e ordenar](/conceitos/ordenar-agrupar-e-juntar-em-dart), [preguiçosas](/conceitos/operacoes-preguicosas-em-dart).

## Erros

```dart
class SemRede implements Exception {
  const SemRede(this.host);
  final String host;

  @override
  String toString() => 'sem rede para $host';
}

void ler(String texto) {
  try {
    if (texto.isEmpty) throw const SemRede('sebinho.example');
    print(int.parse(texto));
  } on SemRede catch (e) {
    print(e);
  } on FormatException catch (e, pilha) {
    print('${e.message} (${pilha.toString().isNotEmpty})');
    // rethrow;  passaria adiante, com a pilha original
  } finally {
    print('sempre passa aqui');
  }
}

void main() {
  ler('7');
  ler('');
  ler('sete');
  print(int.tryParse('sete') ?? 0);
}
```

```text
7
sempre passa aqui
sem rede para sebinho.example
sempre passa aqui
Invalid radix-10 number (true)
sempre passa aqui
0
```

`Exception` é o que pode acontecer: trate. `Error` é defeito do código: conserte. Mais: [exceções](/conceitos/excecoes-em-dart), [Error e Exception](/conceitos/error-e-exception-em-dart), [erros próprios](/conceitos/erros-proprios-em-dart), [erros como valores](/conceitos/erros-como-valores-em-dart).

## Esperar

```dart
import 'dart:async';

Future<String> buscar(String titulo, int ms) async {
  await Future<void>.delayed(Duration(milliseconds: ms));
  return titulo;
}

Stream<int> contar(int ate) async* {
  for (var i = 1; i <= ate; i++) {
    yield i;
  }
}

Future<void> main() async {
  final (a, b) = await (buscar('Iracema', 20), buscar('Senhora', 10)).wait;
  print('$a e $b');

  print(await Future.wait([buscar('x', 5), buscar('y', 1)]));

  try {
    await buscar('lento', 500).timeout(const Duration(milliseconds: 20));
  } on TimeoutException {
    print('demorou demais');
  }

  await for (final n in contar(3)) {
    print(n);
  }
  print(await contar(4).where((n) => n.isEven).toList());
}
```

```text
Iracema e Senhora
[x, y]
demorou demais
1
2
3
[2, 4]
```

| Preciso | Uso |
| --- | --- |
| Um valor, depois | `Future` com `await` |
| Vários valores, aos poucos | `Stream` com `await for` ou `listen` |
| Dois pedidos juntos | `(f1, f2).wait` ou `Future.wait` |
| Disparar sem esperar, de propósito | `unawaited(f)` |
| Repetir | `Timer.periodic`, com `cancel` no fim |
| Controlar um fluxo | `StreamController`, com `close` no fim |
| Conta pesada sem travar | `Isolate.run(() => conta())` |

Mais: [async e await](/conceitos/future-async-e-await-em-dart), [vários futures](/conceitos/varios-futures-ao-mesmo-tempo-em-dart), [cancelar](/conceitos/cancelar-e-limitar-o-tempo-em-dart), [streams](/conceitos/streams-em-dart), [event loop](/conceitos/o-event-loop-do-dart), [isolates](/conceitos/isolate-run-e-trabalho-longo-em-dart).

## Generics

| Escreva | Significa |
| --- | --- |
| `class Caixa<T>` | serve para qualquer tipo |
| `T primeiro<T>(List<T> l)` | função que devolve o tipo que recebeu |
| `<T extends Comparable<T>>` | só tipos que se comparam |
| `Caixa<Livro?>` | o conteúdo pode ser nulo |

Mais: [generics](/conceitos/generics-em-dart).

## Arquivos e imports

| Linha | Para quê |
| --- | --- |
| `import 'dart:convert';` | biblioteca que vem com o Dart |
| `import 'package:clock/clock.dart';` | pacote do `pubspec.yaml` |
| `import 'livro.dart';` | arquivo vizinho |
| `... as http;` | dá um apelido, para nomes repetidos |
| `... show max;` e `... hide Text;` | só estes, ou todos menos estes |
| `... deferred as leitor;` | carregado depois |
| `export 'src/livro.dart';` | repassa a quem importar este |
| nome que começa com `_` | só visto dentro do próprio arquivo |

Mais: [bibliotecas e visibilidade](/conceitos/bibliotecas-imports-e-visibilidade-em-dart).

## No terminal

| Comando | Faz |
| --- | --- |
| `dart run arquivo.dart` | roda |
| `dart run --enable-asserts arquivo.dart` | roda conferindo os `assert` |
| `dart format .` | arruma o espaço e as quebras |
| `dart analyze` | aponta erros e avisos |
| `dart fix --dry-run` e `--apply` | mostra e aplica consertos automáticos |
| `dart test` | roda os testes |
| `dart pub add http` | acrescenta um pacote |
| `dart pub outdated` | mostra o que ficou velho |
| `dart compile exe bin/x.dart` | gera um executável |
| `dart install nome` | instala uma ferramenta de um pacote |
| `dart migrate` | sobe a versão da linguagem do projeto |

Mais: [ferramentas de terminal](/conceitos/ferramentas-de-terminal-com-dart), [atualizar a versão](/conceitos/atualizar-a-versao-do-flutter), [convenções](/conceitos/convencoes-e-analise-de-codigo-no-flutter).

## O que chegou em cada versão

Cada novidade só vale se o `sdk` do `pubspec.yaml` pedir ao menos aquela versão.

| Versão | Novidade | Exemplo |
| --- | --- | --- |
| 3.0 | records, padrões, `switch` como expressão, `sealed` e as outras palavras de classe | `(1, 'a')` |
| 3.3 | extension types | `extension type Isbn(String v) {}` |
| 3.6 | separador de milhar nos números | `1_000_000` |
| 3.7 | `_` pode se repetir, e não guarda nada | `(_, _) => 0` |
| 3.8 | elemento que só entra se não for nulo | `[?talvez]` |
| 3.10 | ponto curto | `Estado e = .novo` |
| 3.12 | campo privado como parâmetro com nome | `Conta({required this._saldo})`, chamado com `saldo:` |
| 3.13 | construtor primário | `class Ponto(final int x);` |
| 3.14 | nada na linguagem, mas chegou o comando de migração | `dart migrate` |

## Nomes

| O quê | Como |
| --- | --- |
| Classe, enum, typedef | `CartaoDoLivro` |
| Variável, função, constante | `prazoEmDias` |
| Arquivo, pasta, pacote | `cartao_do_livro.dart` |
| Privado do arquivo | `_interno` |

> [!atencao] Resumindo
>
> Vire a régua, ache a linha e volte ao desenho. Se a linha não fizer sentido sozinha, é hora de abrir o artigo dela.
