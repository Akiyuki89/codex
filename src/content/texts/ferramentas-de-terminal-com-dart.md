> [!definicao]
>
> Uma **ferramenta de terminal** é um programa sem telas. Você digita um comando com opções, ele faz o trabalho e termina. O nome em inglês é **CLI**, *command-line interface*. Com Dart, ela usa a mesma linguagem e os mesmos pacotes do aplicativo.

> [!analogia] O bilhete na geladeira
>
> Você sai cedo e deixa um bilhete para o seu irmão: "regar **as samambaias**, **dois copos**, **sem molhar o cacto**". Ele não precisa de conversa, só do bilhete. Bilhete bem escrito diz o que fazer e com quais detalhes. E quando ele termina, deixa um sinal: **polegar para cima** se deu certo, ou outro bilhete dizendo o que faltou.

```animacao
bilhete-na-geladeira-fl
```

## Por que em Dart

Todo projeto junta tarefas repetidas: conferir as traduções, importar uma planilha, cobrar o [orçamento de tamanho](/conceitos/orcamento-de-performance-no-flutter). Elas costumam nascer em Bash e virar um arquivo que só uma pessoa entende.

| | Bash | Dart |
| --- | --- | --- |
| Três comandos em fila | ótimo | exagero |
| Ler JSON, CSV e datas | penoso | normal |
| Funciona no Windows do colega | nem sempre | sim |
| Tem testes | raro | os de sempre |
| Usa as classes do aplicativo | não | sim |

Rodar não pede compilação:

```bash
dart run tool/acervo.dart conferir livros.csv
```

A pasta `tool/` é o lugar combinado para scripts que só servem ao próprio projeto.

## As regras, sem terminal

O Sebinho recebe doações com uma planilha. Antes de importar, alguém confere. A conferência não sabe que existe terminal:

```dart conferencia.dart
class Problema {
  const Problema(this.linha, this.texto);

  final int linha;
  final String texto;
}

/// Espera "titulo;autor;ano", com o cabeçalho na primeira linha.
List<Problema> conferir(List<String> linhas, {required int anoAtual}) {
  final problemas = <Problema>[];
  final vistos = <String, int>{};
  for (final (i, linha) in linhas.indexed.skip(1)) {
    final numero = i + 1;
    if (linha.trim().isEmpty) continue;
    final partes = [for (final p in linha.split(';')) p.trim()];
    if (partes case [final titulo, final autor, final ano]) {
      if (titulo.isEmpty) problemas.add(Problema(numero, 'sem título'));
      final valor = int.tryParse(ano);
      if (valor == null || valor < 1450 || valor > anoAtual) {
        problemas.add(Problema(numero, 'ano estranho: "$ano"'));
      }
      final chave = '$titulo|$autor'.toLowerCase();
      if (vistos[chave] case final antes?) {
        problemas.add(Problema(numero, 'repete a linha $antes'));
      } else {
        vistos[chave] = numero;
      }
    } else {
      problemas.add(Problema(numero, 'esperava 3 colunas, há ${partes.length}'));
    }
  }
  return problemas;
}
```

O ano entra como parâmetro. Assim o teste não muda de resultado no Ano-Novo.

## Os comandos

O pacote **`args`** lê o que foi digitado. O `CommandRunner` organiza vários comandos, como o `git` faz com `git commit` e `git push`.

```dart comandos.dart
import 'dart:convert';
import 'dart:io';

import 'package:args/command_runner.dart';

import 'conferencia.dart';

CommandRunner<int> montarFerramenta() =>
    CommandRunner<int>('acervo', 'Ajudantes do acervo do Sebinho.')
      ..addCommand(ComandoConferir());

class ComandoConferir extends Command<int> {
  ComandoConferir() {
    argParser
      ..addFlag('json', negatable: false, help: 'Responde em JSON.')
      ..addOption(
        'maximo',
        abbr: 'm',
        defaultsTo: '0',
        help: 'Quantos problemas são aceitos.',
      );
  }

  @override
  String get name => 'conferir';

  @override
  String get description => 'Procura erros em uma planilha de doações.';

  @override
  String get invocation => 'acervo conferir <arquivo.csv>';

  @override
  Future<int> run() async {
    final opcoes = argResults!;
    final maximo = int.tryParse(opcoes.option('maximo')!);
    if (maximo == null) usageException('--maximo precisa ser um número.');
    if (opcoes.rest.length != 1) usageException('Diga qual é o arquivo.');

    final arquivo = File(opcoes.rest.single);
    if (!arquivo.existsSync()) {
      stderr.writeln('Não achei ${arquivo.path}');
      return 66; // não há entrada
    }

    final problemas = conferir(
      await arquivo.readAsLines(),
      anoAtual: DateTime.now().year,
    );
    if (opcoes.flag('json')) {
      stdout.writeln(
        jsonEncode([
          for (final p in problemas) {'linha': p.linha, 'texto': p.texto},
        ]),
      );
    } else {
      for (final p in problemas) {
        stdout.writeln('linha ${p.linha}: ${p.texto}');
      }
      stdout.writeln('${problemas.length} problemas, máximo $maximo');
    }
    return problemas.length > maximo ? 1 : 0;
  }
}
```

E o arquivo que o terminal chama fica com meia dúzia de linhas:

```dart tool/acervo.dart
import 'dart:io';

import 'package:args/command_runner.dart';

import 'comandos.dart';

Future<void> main(List<String> args) async {
  try {
    exitCode = await montarFerramenta().run(args) ?? 0;
  } on UsageException catch (e) {
    stderr.writeln(e);
    exitCode = 64; // comando mal escrito
  }
}
```

## Vendo funcionar

O programa abaixo cria uma planilha com defeitos e chama a ferramenta quatro vezes, como se alguém digitasse:

```dart
import 'dart:io';

import 'package:args/command_runner.dart';

import 'comandos.dart';

Future<void> main() async {
  final pasta = Directory.systemTemp.createTempSync('acervo');
  final csv = File('${pasta.path}/doacoes.csv')
    ..writeAsStringSync('''
titulo;autor;ano
Iracema;José de Alencar;1865
Vidas Secas;Graciliano Ramos;19338
iracema;josé de alencar;1865
Quincas Borba;1891
''');

  for (final args in [
    ['conferir', csv.path],
    ['conferir', '--json', '-m', '5', csv.path],
    ['conferir', 'nada.csv'],
    ['conferir'],
  ]) {
    print('\$ acervo ${args.join(' ').replaceAll('${pasta.path}/', '')}');
    int codigo;
    try {
      codigo = await montarFerramenta().run(args) ?? 0;
    } on UsageException catch (e) {
      print(e.message);
      codigo = 64;
    }
    await stdout.flush();
    print('saiu com $codigo\n');
  }
  pasta.deleteSync(recursive: true);
}
```

```text
$ acervo conferir doacoes.csv
linha 3: ano estranho: "19338"
linha 4: repete a linha 2
linha 5: esperava 3 colunas, há 2
3 problemas, máximo 0
saiu com 1

$ acervo conferir --json -m 5 doacoes.csv
[{"linha":3,"texto":"ano estranho: \"19338\""},{"linha":4,"texto":"repete a linha 2"},{"linha":5,"texto":"esperava 3 colunas, há 2"}]
saiu com 0

$ acervo conferir nada.csv
Não achei nada.csv
saiu com 66

$ acervo conferir
Diga qual é o arquivo.
saiu com 64
```

A ajuda vem de graça. Digitar `--help` mostra o que você descreveu:

```text acervo conferir --help
Procura erros em uma planilha de doações.

Usage: acervo conferir <arquivo.csv>
-h, --help      Print this usage information.
    --json      Responde em JSON.
-m, --maximo    Quantos problemas são aceitos.
                (defaults to "0")

Run "acervo help" to see global options.
```

## Os combinados do terminal

**O código de saída.** É o polegar para cima. Zero é sucesso. O CI olha só para ele. Uma ferramenta que imprime "ERRO" e sai com zero **passa** no CI.

| Código | Combinado |
| --- | --- |
| 0 | tudo certo |
| 1 | rodou, e o resultado é ruim |
| 64 | comando mal escrito |
| 66 | arquivo de entrada não existe |

Use `exitCode = 1` e deixe o programa acabar. A função `exit(1)` corta na hora, e textos ainda não escritos podem se perder.

**Duas saídas.** O resultado vai para `stdout`, e os avisos para `stderr`. Assim `acervo conferir --json livros.csv > erros.json` guarda só o JSON.

**Ler do teclado.** `stdin.readLineSync()` espera uma linha. Antes de perguntar, veja `stdin.hasTerminal`. No CI não há ninguém para responder, e a tarefa ficaria parada até estourar o tempo.

**Nada de senha em opção.** O que se digita fica no histórico do terminal. Leia de uma variável, com `Platform.environment['CHAVE']`.

## Entregar pronta

Para quem não tem o projeto, compile:

```bash
dart compile exe tool/acervo.dart -o acervo
./acervo conferir livros.csv
```

O arquivo roda sozinho e abre na hora, porque já é [código de máquina](/conceitos/como-o-dart-e-compilado). Para vários times, publique como pacote. O `pubspec.yaml` diz o nome do comando, que precisa existir em `bin/`:

```yaml pubspec.yaml
name: sebinho_acervo
executables:
  acervo:
```

E cada pessoa instala uma vez:

```bash
dart install sebinho_acervo                       # do pub.dev
dart install "sebinho_acervo@{path: ../acervo}"   # de uma pasta
dart run sebinho_acervo:acervo@ conferir livros.csv   # usa sem instalar, no Dart 3.12+
```

O `dart install` chegou no Dart 3.10 e ocupa o lugar do antigo `dart pub global activate`. Ele compila a ferramenta. Uma consequência: dentro dela, `Platform.resolvedExecutable` passa a ser a **própria ferramenta**, e não o comando `dart`. Se você precisa chamar o Dart de dentro, o pacote `cli_util` acha o caminho.

- [ ] Sai com número diferente de zero quando algo está errado
- [ ] `--help` explica cada opção
- [ ] As regras têm teste, sem passar pelo terminal
- [ ] Nenhuma pergunta trava o CI

> [!sim] Quando usar
>
> Conferências, importações e geração de arquivos do projeto, sobretudo as que leem dados ou usam classes do aplicativo.

> [!nao] Quando não usar
>
> Para encadear três comandos prontos. Um script curto de terminal resolve, e todo mundo lê.

> [!atencao] Resumindo
>
> O bilhete diz o que fazer, o ajudante faz calado e deixa o sinal no fim. Regras em funções comuns, opções com args e um código de saída honesto.
