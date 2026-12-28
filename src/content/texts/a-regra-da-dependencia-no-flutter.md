> [!definicao]
>
> **A regra da dependência** diz que o código de dentro **não conhece** o de fora. Em Dart, “conhecer” tem uma forma visível: a linha `import`. O domínio não importa a aplicação, a aplicação não importa os dados nem a tela, e ninguém do centro importa o Flutter.

> [!analogia] Os planetas e o Sol
>
> A Terra gira em torno do Sol, e não o contrário. Se um planeta mudar de órbita, o Sol **nem fica sabendo**. Mas se o Sol mudar, todos os planetas sentem. Por isso faz sentido que o mais estável fique no meio. A regra do empréstimo é o Sol. A biblioteca de rede é um cometa.

```animacao
planetas-e-o-sol-fl
```

## Por que para dentro

Se A importa B, uma mudança em B pode quebrar A. Então a pergunta é: **o que muda mais?**

- O pacote de rede lança uma versão por mês.
- O servidor muda um campo a cada trimestre.
- A tela muda toda semana.
- “Duas renovações no máximo” não mudou em dez anos.

O que muda pouco não pode depender do que muda muito. É só isso.

**Quem pode importar quem**

```fluxo
tela: conhece a aplicação e o domínio
dados: conhece a aplicação e o domínio
aplicação: conhece o domínio
domínio: não conhece ninguém
```

Repare que **dados e tela não se conhecem**. São dois cometas em lados opostos.

## O import que aponta para fora

A renovação precisa salvar. Salvar é no banco. O caminho natural seria este:

```dart renovar_emprestimo.dart
import 'package:sebinho/dados/emprestimos_sqlite.dart'; // para fora

class RenovarEmprestimo {
  final _emprestimos = EmprestimosSqlite();
}
```

A partir dessa linha, a tarefa “renovar” **não existe sem o SQLite**. Para testá-la, é preciso um banco. Para trocar o banco, é preciso abri-la.

A saída tem nome, **inversão de dependência**, e é uma troca de dono. Quem precisa escreve o pedido, e quem atende se adapta a ele:

```dart renovar_emprestimo.dart
/// O que esta tarefa precisa. Escrito aqui, com as palavras daqui.
abstract interface class GuardaDePrazos {
  Future<DateTime> prazo(String livro);
  Future<void> mudarPrazo(String livro, DateTime novo);
}

class RenovarEmprestimo {
  RenovarEmprestimo(this._guarda);
  final GuardaDePrazos _guarda;

  Future<DateTime> call(String livro) async {
    final novo = (await _guarda.prazo(livro)).add(const Duration(days: 14));
    await _guarda.mudarPrazo(livro, novo);
    return novo;
  }
}
```

```dart
import 'renovar_emprestimo.dart'; // o arquivo de fora importa o de dentro

class GuardaNaMemoria implements GuardaDePrazos {
  final _prazos = {'Dom Casmurro': DateTime(2027, 3, 2)};

  @override
  Future<DateTime> prazo(String livro) async => _prazos[livro]!;

  @override
  Future<void> mudarPrazo(String livro, DateTime novo) async => _prazos[livro] = novo;
}

Future<void> main() async {
  final renovar = RenovarEmprestimo(GuardaNaMemoria());
  print(await renovar('Dom Casmurro'));
}
```

```text
2027-03-16 00:00:00.000
```

Olhe as duas setas, porque elas **não são a mesma**:

| | Vai de | Para |
| --- | --- | --- |
| A **chamada**, quando o programa roda | Aplicação | Dados |
| O **import**, no código | Dados | Aplicação |

O centro continua chamando a borda. Ele só deixou de saber quem ela é.

> **A interface mora com quem pede.** Se `GuardaDePrazos` estivesse na pasta `dados/`, o import continuaria apontando para fora, com um passo a mais. É o erro mais comum: criar a interface e guardá-la no lugar errado.

## Interface para tudo?

Não. Ela se paga quando atravessa a fronteira para algo que **muda ou atrapalha o teste**: rede, banco, relógio, plugin. Uma função que calcula a multa não precisa de interface. É Dart puro, e pode ser chamada direto.

Em Dart há ainda um atalho: **toda classe serve de interface**. Dá para escrever `class Falso implements EmprestimosNaApi` sem declarar nada antes. Isso ajuda o teste, mas não inverte o import. Quem precisa inverter é quem está no centro.

## O que o centro pode importar

| Import | No domínio |
| --- | --- |
| `dart:core`, `dart:math`, `dart:convert` | Pode, embora JSON ali costume ser sinal de dados fora do lugar |
| `package:meta`, `package:collection` | Pode |
| `package:flutter/foundation.dart` | Evite. Se for só por `@immutable`, use o `meta` |
| `package:flutter/widgets.dart` | Não |
| `package:http`, `drift`, `firebase_*` | Não |
| `dart:io`, `dart:ui` | Não. O primeiro nem existe na web |

## Um teste que vigia

Combinado de reunião dura até a sexta-feira corrida. Um teste não esquece. Este lê os arquivos, descobre a camada pela pasta e confere cada `import`:

```dart test/imports_test.dart
import 'dart:io';

/// O que cada camada pode importar, além dela mesma.
const permitido = {
  'dominio': <String>{},
  'aplicacao': {'dominio'},
  'dados': {'aplicacao', 'dominio'},
  'tela': {'aplicacao', 'dominio'},
};

/// Pacotes que o centro aceita.
const pacotesDoCentro = {'meta', 'collection'};

final _import = RegExp(r'''^(?:import|export)\s+['"]([^'"]+)['"]''', multiLine: true);

List<String> violacoes(Directory lib) => [
  for (final arquivo in lib.listSync(recursive: true).whereType<File>())
    if (arquivo.path.endsWith('.dart')) ..._conferir(arquivo, lib),
]..sort();

Iterable<String> _conferir(File arquivo, Directory lib) sync* {
  final caminho = arquivo.path.substring(lib.path.length + 1);
  final camada = caminho.split('/').firstWhere(permitido.containsKey, orElse: () => '');
  if (camada.isEmpty) return;
  final centro = camada == 'dominio' || camada == 'aplicacao';

  for (final achado in _import.allMatches(arquivo.readAsStringSync())) {
    final alvo = achado.group(1)!;
    final externo = alvo.startsWith('package:') && !alvo.startsWith('package:sebinho/');

    if (externo) {
      final pacote = alvo.substring(8).split('/').first;
      if (centro && !pacotesDoCentro.contains(pacote)) yield '$caminho usa o pacote $pacote';
      continue;
    }
    if (centro && (alvo == 'dart:io' || alvo == 'dart:ui')) yield '$caminho usa $alvo';

    final outra = alvo.split(RegExp('[:/]')).where(permitido.containsKey).firstOrNull;
    if (outra != null && outra != camada && !permitido[camada]!.contains(outra)) {
      yield '$caminho ($camada) importa $outra';
    }
  }
}
```

No projeto, o teste é uma linha: `expect(violacoes(Directory('lib')), isEmpty)`. Para ver o que ele diz, criamos uma pasta com quatro arquivos, e três fora da regra:

```dart
import 'dart:io';

import 'imports_test.dart';

void main() {
  final lib = Directory.systemTemp.createTempSync('sebinho');
  final arquivos = {
    'emprestimo/dominio/emprestimo.dart': "import 'package:flutter/widgets.dart';",
    'emprestimo/aplicacao/renovar.dart': "import '../dados/emprestimos_sqlite.dart';",
    'emprestimo/dados/emprestimos_sqlite.dart': "import '../aplicacao/renovar.dart';",
    'emprestimo/tela/tela_do_emprestimo.dart':
        "import 'package:sebinho/emprestimo/dados/emprestimos_sqlite.dart';",
  };
  arquivos.forEach((nome, texto) => File('${lib.path}/$nome')
    ..createSync(recursive: true)
    ..writeAsStringSync(texto));

  violacoes(lib).forEach(print);
  lib.deleteSync(recursive: true);
}
```

```text
emprestimo/aplicacao/renovar.dart (aplicacao) importa dados
emprestimo/dominio/emprestimo.dart usa o pacote flutter
emprestimo/tela/tela_do_emprestimo.dart (tela) importa dados
```

O único que passou foi o de `dados`, que importa para dentro. A mensagem diz o arquivo e o motivo, e quem errou conserta em um minuto, antes da revisão.

Se o projeto já está fora da regra, não apague o teste. Guarde a contagem de hoje e exija que ela **só diminua**, como em [migrar aos poucos](/conceitos/migrar-um-projeto-baguncado-aos-poucos-no-flutter).

## Alguém precisa conhecer todos

Se a aplicação não sabe do SQLite, e o SQLite não sabe da tela, quem junta? Um arquivo de **montagem**, perto do `main`. Ele importa todo mundo, cria os objetos e entrega um ao outro. Fica fora da regra de propósito, e é o único. É o assunto de [injeção de dependência](/conceitos/injecao-de-dependencia-no-flutter).

> [!sim] Trocar sem abrir o centro
>
> Sair do SQLite para o Drift muda a pasta `dados` e a montagem. O caso de uso não aparece no commit.

> [!nao] Interface que copia a biblioteca
>
> Um método `query(String sql)` na interface do centro. O nome é seu, mas o banco continua lá dentro. Peça em palavras do negócio: `atrasados()`.

> [!atencao] Exceção também é import
>
> Se a aplicação tem `on SqliteException catch`, ela conhece o SQLite. Traduza o erro nos dados, antes de ele sair.
