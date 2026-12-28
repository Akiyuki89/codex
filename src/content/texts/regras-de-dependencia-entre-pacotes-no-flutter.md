> [!definicao]
>
> Uma **regra de dependência entre pacotes** diz quais pacotes podem usar quais. Ela vale quando algo **recusa** a violação: o analisador, um programa na integração contínua ou os dois. Escrita só em um documento, é um desejo.

> [!analogia] As ruas do bairro
>
> Se toda rua fosse de mão dupla, cada um cortaria caminho pela frente da escola. O bairro decidiu: esta sobe, aquela desce, e ali **não passa carro**. As placas não impedem ninguém de verdade. O que segura é o **poste no meio da rua**. Regra de pacote precisa de poste.

```animacao
ruas-de-mao-unica-fl
```

## O furo que o workspace abre

É comum pensar que o `pubspec.yaml` já resolve. Se o pacote de regras não declara o `http`, não dá para importar o `http`. Testamos, no pacote `emprestimo`, que não declara nada:

```dart pacotes/emprestimo/lib/src/errado.dart
import 'package:http/http.dart' as http;
import 'package:nucleo/src/falha.dart';

Future<void> buscar() => http.get(Uri.parse('https://api.exemplo.com.br'));
Falha falha() => const SemConexao();
```

```bash
dart analyze pacotes/emprestimo
```

```text
   info - lib/src/errado.dart:1:8 - The imported package 'http' isn't a dependency of the importing package. - depend_on_referenced_packages
   info - lib/src/errado.dart:2:8 - Import of a library in the 'lib/src' directory of another package. - implementation_imports
   info - lib/src/errado.dart:2:8 - The imported package 'nucleo' isn't a dependency of the importing package. - depend_on_referenced_packages

3 issues found.
```

São três violações, todas `info`, e o comando terminou com **sucesso**. O código compila e roda.

O motivo é o [workspace](/conceitos/workspaces-do-dart-e-melos): existe **uma** lista de pacotes para o repositório todo. Se qualquer membro usa o `http`, ele está ao alcance de todos. Fora do workspace, o mesmo acontece com as dependências das suas dependências.

## Primeiro poste: o analisador

As duas regras já existem e vêm ligadas no `lints` e no `flutter_lints`. Só falta levá-las a sério:

```yaml analysis_options.yaml
include: package:flutter_lints/flutter.yaml
analyzer:
  errors:
    depend_on_referenced_packages: error
    implementation_imports: error
```

Rodando de novo, as três linhas viram `error`, e a saída, código 3. A integração contínua para.

- **`depend_on_referenced_packages`**: só importe o que está no **seu** `pubspec.yaml`.
- **`implementation_imports`**: não entre no `lib/src/` dos outros. Use a porta.

Coloque o arquivo na raiz do workspace. Os pacotes sem um `analysis_options.yaml` próprio usam o dela.

## Segundo poste: a tabela

O analisador garante que você **declarou**. Ele não sabe se **podia** declarar. Nada impede alguém de escrever `emprestimo_dados:` no `pubspec.yaml` das regras.

E isto surpreende: se os dois se declararem, em círculo, o `dart pub get` **aceita**. Testamos, e ele respondeu `Got dependencies!`.

A regra do projeto cabe em uma tabela, e o programa que a cobra, em uma página:

```dart ferramentas/regras_de_pacotes.dart
import 'dart:io';

import 'package:yaml/yaml.dart';

/// Quem pode depender de quem, dentro de casa.
const regras = {
  'nucleo': <String>{},
  'emprestimo': {'nucleo'},
  'emprestimo_dados': {'emprestimo', 'nucleo'},
  'sebinho': {'emprestimo', 'emprestimo_dados', 'nucleo'},
};

/// Estes ficam em Dart puro, e testam sem Flutter.
const semFlutter = {'nucleo', 'emprestimo', 'emprestimo_dados'};

void main() {
  final erros = <String>[];
  for (final pasta in ['apps', 'pacotes']) {
    for (final pacote in Directory(pasta).listSync().whereType<Directory>()) {
      final pubspec = loadYaml(File('${pacote.path}/pubspec.yaml').readAsStringSync()) as YamlMap;
      final nome = pubspec['name'] as String;
      final usa = (pubspec['dependencies'] as YamlMap?)?.keys.cast<String>() ?? const [];

      final pode = regras[nome];
      if (pode == null) {
        erros.add('$nome é novo: decida o que ele pode usar');
        continue;
      }
      for (final outro in usa) {
        if (regras.containsKey(outro) && !pode.contains(outro)) erros.add('$nome não pode usar $outro');
        if (outro == 'flutter' && semFlutter.contains(nome)) erros.add('$nome é Dart puro');
      }
    }
  }
  erros.forEach(stderr.writeln);
  exitCode = erros.isEmpty ? 0 : 1;
}
```

Para testar, fizemos três estragos: o pacote de regras passou a usar o de dados e o Flutter, e apareceu um pacote novo sem combinar.

```text
emprestimo não pode usar emprestimo_dados
emprestimo é Dart puro
avisos é novo: decida o que ele pode usar
```

A última linha é a mais valiosa. Ela obriga a conversa **no dia** em que o pacote nasce. E a tabela vira o mapa do projeto, que nunca fica desatualizado, porque o programa a usa.

Se as regras forem todas verdadeiras e a tabela não tiver volta, também não há círculo. Para uma conferência rápida, o Melos mostra:

```bash
dart run melos list --cycles
```

```text
1 cycles in dependencies found:
[ emprestimo_dados -> emprestimo ]
```

## O que sobrou

Com o tempo, o `pubspec.yaml` junta o que ninguém mais usa. O pacote `dependency_validator` compara a lista com os imports:

```bash
cd pacotes/emprestimo
dart run dependency_validator
```

```text
Validating dependencies for emprestimo...
These packages are used in lib/, bin/, or hook/ but are not dependencies:
  * http
  * nucleo
```

Ele acusa quatro situações: usada sem declarar, declarada sem usar, declarada só para desenvolvimento mas usada em `lib/`, e o contrário.

## E as ferramentas prontas?

Existem pacotes de regras de arquitetura para o analisador, com nomes como `import_lint`. Eles mostram o erro **dentro do editor**, na hora, o que é melhor que esperar o servidor. Antes de adotar, confira duas coisas:

- **Está em dia?** Essas ferramentas dependem do `analyzer`, que muda muito. Na nossa tentativa, em dezembro de 2026, o `import_lint` 2.0 pedia uma versão antiga e **não resolvia** junto com o `test` do mesmo workspace.
- **O que acontece quando ele parar?** O programa de uma página é seu, usa um pacote só e funciona com qualquer versão do Dart.

Entre pacotes, o programa sobre os `pubspec.yaml` basta. Para regras **entre pastas** do mesmo pacote, use o teste que lê os imports, em [a regra da dependência](/conceitos/a-regra-da-dependencia-no-flutter).

## Onde cada coisa roda

| Conferência | No editor | No servidor |
| --- | --- | --- |
| Os dois avisos do Dart, como erro | Sim | `dart analyze` |
| A tabela de pacotes | Não | Antes dos testes. Leva menos de um segundo |
| Dependência sobrando | Não | Uma vez por semana basta |

## Quando a regra atrapalha

Vai acontecer: um prazo, e o caminho certo leva dois dias. Não desligue o programa. Escreva a exceção **na tabela**, com o motivo e o nome da tarefa que a desfaz. Uma exceção à vista é uma dívida. Uma escondida é a nova regra.

> [!sim] Mensagem que ensina
>
> “`emprestimo` é Dart puro” e, ao lado, o endereço da página que explica. Quem errou conserta sem perguntar a ninguém.

> [!nao] `// ignore: implementation_imports`
>
> Entrar no `src` do outro pacote porque a função é útil. No próximo mês ela muda de nome, e o dono não sabia que você existia. Peça para exportá-la.

> [!atencao] A seta conta a história
>
> Antes de aceitar uma linha nova em `dependencies`, desenhe a seta. Se ela sobe da regra para a tela, ou fecha um círculo, o problema não é a permissão. É o lugar daquele código.
