> [!definicao]
>
> O **SQLite** é um banco de dados que cabe em **um arquivo**, sem servidor. Os celulares já o usam por dentro. O **Drift** é a camada em Dart por cima dele: você descreve as **tabelas** como classes, e ele gera o código que grava, procura e **avisa quando algo muda**.

> [!analogia] O fichário de gavetinhas
>
> Antes dos computadores, a biblioteca tinha um **fichário**: uma gaveta para títulos, outra para leitores. Cada ficha tem os **mesmos campos**, na mesma ordem. Quem quer “livros do Jorge Amado, do mais novo ao mais velho” não lê o acervo todo: vai à gaveta certa e tira as fichas. Agora imagine que o fichário **toca um sininho** quando alguém troca uma ficha da sua pesquisa. É isso que o Drift acrescenta.

```animacao
fichario-de-gavetinhas-fl
```

## Quando é hora de um banco

As [preferências](/conceitos/shared-preferences-no-flutter) guardam meia dúzia de escolhas. Um arquivo guarda um texto inteiro. O banco entra quando há **muitos itens parecidos** e você precisa **procurar, ordenar, contar** ou mudar **um** sem mexer nos outros.

```bash
flutter pub add drift drift_flutter path_provider
flutter pub add --dev drift_dev build_runner
```

## A gaveta e as fichas

```dart banco.dart
import 'package:drift/drift.dart';
import 'package:drift_flutter/drift_flutter.dart';
import 'package:path_provider/path_provider.dart';

part 'banco.g.dart';

@DataClassName('Livro')
class Livros extends Table {
  IntColumn get id => integer().autoIncrement()();
  TextColumn get titulo => text().withLength(min: 1, max: 200)();
  TextColumn get autor => text()();
  IntColumn get ano => integer().nullable()();
  BoolColumn get lido => boolean().withDefault(const Constant(false))();
}

@DriftDatabase(tables: [Livros])
class Banco extends _$Banco {
  Banco([QueryExecutor? ligacao]) : super(ligacao ?? _abrir());

  @override
  int get schemaVersion => 1;

  static QueryExecutor _abrir() => driftDatabase(
    name: 'sebinho',
    native: const DriftNativeOptions(
      databaseDirectory: getApplicationSupportDirectory,
    ),
  );

  Stream<List<Livro>> porLer() =>
      (select(livros)
            ..where((l) => l.lido.equals(false))
            ..orderBy([(l) => OrderingTerm.asc(l.titulo)]))
          .watch();

  Future<int> guardar(String titulo, String autor, {int? ano}) =>
      into(livros).insert(
        LivrosCompanion.insert(titulo: titulo, autor: autor, ano: Value(ano)),
      );

  Future<void> marcarLido(int id) =>
      (update(livros)..where((l) => l.id.equals(id))).write(
        const LivrosCompanion(lido: Value(true)),
      );

  Future<void> apagar(int id) =>
      (delete(livros)..where((l) => l.id.equals(id))).go();
}
```

Depois, `dart run build_runner build`. A leitura, parte por parte:

- **`Livros`** é a tabela. Cada `get` é uma coluna, e os **dois pares de parênteses** no fim fazem parte da escrita: o último diz “terminei de descrever”.
- **`autoIncrement`** faz o banco dar o número de cada ficha. **`nullable`** permite ficar em branco. **`withDefault`** preenche sozinho.
- **`Livro`** é a classe de **uma** ficha, gerada para você.
- **`LivrosCompanion`** é a ficha **incompleta**, para gravar. Na criação, falta o `id`. Na mudança, só vai o que muda.
- **`Value(ano)`** separa “grave nulo” de “não mexa”. É o problema do [`copyWith`](/conceitos/imutabilidade-e-copywith-no-flutter), resolvido.
- **`_abrir`** cria o arquivo na [pasta de suporte](/conceitos/arquivos-e-pastas-no-flutter) e põe o banco para trabalhar em outro isolate, longe da tela.

## O sininho

**`watch`** devolve um [`Stream`](/conceitos/streams-em-dart). Ele entrega a lista agora e **de novo a cada mudança** na tabela:

```dart banco_test.dart
import 'package:drift/native.dart';
import 'package:flutter_test/flutter_test.dart';

import 'banco.dart';

void main() {
  test('a lista se atualiza sozinha', () async {
    final banco = Banco(NativeDatabase.memory());
    final escuta = banco.porLer().listen(
      (livros) => print([for (final l in livros) l.titulo]),
    );
    await pumpEventQueue();

    final id = await banco.guardar('Vidas Secas', 'Graciliano Ramos');
    await pumpEventQueue();
    await banco.guardar('Mar Morto', 'Jorge Amado', ano: 1936);
    await pumpEventQueue();
    await banco.marcarLido(id);
    await pumpEventQueue();

    await escuta.cancel();
    await banco.close();
  });
}
```

```text
[]
[Vidas Secas]
[Mar Morto, Vidas Secas]
[Mar Morto]
```

Ninguém pediu a lista de novo. Quem marca um livro como lido não precisa saber que existe uma tela mostrando a lista.

**`NativeDatabase.memory()`** abre um banco na memória, só para o teste. É SQLite de verdade: o que passa aqui usa as mesmas regras do celular.

## Na tela

```dart tela.dart
import 'package:material_ui/material_ui.dart';

import 'banco.dart';

class PorLer extends StatefulWidget {
  const PorLer({super.key, required this.banco});

  final Banco banco;

  @override
  State<PorLer> createState() => _PorLerState();
}

class _PorLerState extends State<PorLer> {
  late final _livros = widget.banco.porLer();

  @override
  Widget build(BuildContext context) => StreamBuilder(
    stream: _livros,
    builder: (context, foto) => switch (foto) {
      AsyncSnapshot(hasError: true) => const Text('Não deu para abrir a lista'),
      AsyncSnapshot(data: final livros?) => ListView(
        children: [
          for (final l in livros)
            ListTile(
              title: Text(l.titulo),
              subtitle: Text(l.autor),
              onTap: () => widget.banco.marcarLido(l.id),
            ),
        ],
      ),
      _ => const Center(child: CircularProgressIndicator()),
    },
  );
}
```

O `Stream` fica guardado no `State`. Criado no `build`, seria uma consulta nova a cada desenho.

## Procurar, contar e escrever SQL

A linguagem do Drift cobre quase tudo. Quando o SQL for mais claro, escreva SQL:

```dart consultas.dart
import 'package:drift/drift.dart';

import 'banco.dart';

extension Consultas on Banco {
  Future<List<Livro>> buscar(String trecho) =>
      (select(livros)
            ..where((l) => l.titulo.contains(trecho) | l.autor.contains(trecho))
            ..limit(20))
          .get();

  Future<Map<String, int>> quantosPorAutor() async {
    final linhas = await customSelect(
      'SELECT autor, count(*) AS total FROM livros GROUP BY autor ORDER BY autor',
      readsFrom: {livros},
    ).get();
    return {for (final l in linhas) l.read('autor'): l.read('total')};
  }

  Future<void> receberVarios(List<LivrosCompanion> novos) =>
      batch((lote) => lote.insertAll(livros, novos));
}
```

O `customSelect` é conferido **só ao rodar**. Por isso, tenha um teste para cada um.

O **`batch`** grava muitos itens de uma vez. A diferença não é de gosto. No disco desta máquina, com 2.000 livros:

```text
Um insert por vez: 3953 ms
Com batch:         12 ms
```

É a mediana de três rodadas, em um computador. No celular, os números são outros, e a ordem é a mesma: cada `insert` solto é uma ida completa ao disco, e o lote é uma só.

## E os outros?

| Pacote | O que é |
| --- | --- |
| **`drift`** | SQLite com tabelas em Dart, consultas conferidas e telas que se atualizam |
| `sqflite` | SQLite puro: você escreve o SQL e converte os mapas à mão |
| `sqlite3` | A base que o Drift usa. Para quem quer controle total |

Bancos que não são SQL aparecem e somem com frequência no mundo Flutter. O SQLite existe desde 2000 e abre em qualquer ferramenta. Para dados que precisam durar, isso pesa.

> [!sim] O banco atrás de um repositório
>
> A tela recebe `Stream<List<Livro>>` e não importa o Drift. Trocar de banco, ou testar sem ele, vira assunto de [um arquivo só](/conceitos/repositorios-rede-banco-e-cache-no-flutter).

> [!nao] Abrir o banco duas vezes
>
> Duas instâncias da classe `Banco` para o mesmo arquivo não se avisam: uma grava, e o `watch` da outra não toca. Crie uma na abertura e passe adiante.

> [!atencao] Data tem armadilha
>
> Uma coluna `dateTime()` guarda, por padrão, os **segundos** desde 1970. Os milésimos somem, e uma comparação exata entre o que você gravou e o que leu falha. Existe a opção de guardar como texto, com `store_date_time_values_as_text: true` no `build.yaml`. Decida **antes** da primeira versão publicada: mudar depois exige migração.
