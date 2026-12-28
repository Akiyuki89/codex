> [!definicao]
>
> Uma **relação** liga duas tabelas: o empréstimo aponta para um livro e para um leitor. Uma **migração** é o conjunto de comandos que leva o banco, já com dados, do desenho antigo para o novo. No servidor, você migra um banco. No celular, são **milhares**, um por pessoa, em versões diferentes, e nenhum ao seu alcance.

> [!analogia] A reforma com gente morando
>
> Construir uma casa no terreno limpo é uma coisa. **Reformar com a família dentro** é outra. Não dá para derrubar e refazer: os móveis estão lá. O pedreiro segue uma lista, **um passo por vez**, e só avança quando o anterior está firme. Se a obra parar no meio, ninguém pode dormir em um quarto sem teto. E a casa que ficou dois anos fechada precisa passar pela reforma do ano passado **antes** da deste ano.

```animacao
reforma-na-casa-fl
```

## Ligar as tabelas

O Sebinho tinha só livros. A versão 2 ganha leitores, empréstimos e o ano de cada livro:

```dart banco.dart
import 'package:drift/drift.dart';

import 'banco.steps.dart';

part 'banco.g.dart';

@DataClassName('Livro')
class Livros extends Table {
  IntColumn get id => integer().autoIncrement()();
  TextColumn get titulo => text()();
  TextColumn get autor => text()();
  IntColumn get ano => integer().nullable()();
}

@DataClassName('Leitor')
class Leitores extends Table {
  IntColumn get id => integer().autoIncrement()();
  TextColumn get nome => text()();
}

@TableIndex(name: 'emprestimos_por_leitor', columns: {#leitor})
class Emprestimos extends Table {
  IntColumn get id => integer().autoIncrement()();
  IntColumn get livro => integer().references(Livros, #id)();
  IntColumn get leitor =>
      integer().references(Leitores, #id, onDelete: KeyAction.cascade)();
  DateTimeColumn get devolverAte => dateTime()();
}

@DriftDatabase(tables: [Livros, Leitores, Emprestimos])
class Banco extends _$Banco {
  Banco(super.ligacao);

  @override
  int get schemaVersion => 2;

  @override
  MigrationStrategy get migration => MigrationStrategy(
    onUpgrade: _passos,
    beforeOpen: (_) => customStatement('PRAGMA foreign_keys = ON'),
  );
}

final OnUpgrade _passos = stepByStep(
  from1To2: (m, esquema) async {
    await m.addColumn(esquema.livros, esquema.livros.ano);
    await m.createTable(esquema.leitores);
    await m.createTable(esquema.emprestimos);
    await m.createIndex(esquema.emprestimosPorLeitor);
  },
);
```


- **`references(Livros, #id)`**: a coluna `livro` guarda o `id` de um livro que **precisa existir**. É a [chave estrangeira](/conceitos/chave-estrangeira).
- **`onDelete: cascade`**: apagou o leitor, vão junto os empréstimos dele. No livro não pusemos nada, e o banco **recusa** apagar um livro emprestado.
- **`@TableIndex`** cria um índice: um atalho para achar os empréstimos de um leitor sem ler a tabela inteira.
- **`PRAGMA foreign_keys = ON`**: o SQLite vem com a cobrança das relações **desligada**, por compatibilidade com programas antigos. Ela precisa ser ligada a cada abertura.

## Buscar das duas

Um **`join`** cola as linhas que combinam:

```dart consultas.dart
import 'package:drift/drift.dart';

import 'banco.dart';

typedef Atraso = ({String leitor, String livro, DateTime devolverAte});

extension Consultas on Banco {
  Stream<List<Atraso>> atrasados(DateTime hoje) {
    final consulta =
        select(emprestimos).join([
            innerJoin(livros, livros.id.equalsExp(emprestimos.livro)),
            innerJoin(leitores, leitores.id.equalsExp(emprestimos.leitor)),
          ])
          ..where(emprestimos.devolverAte.isSmallerThanValue(hoje))
          ..orderBy([OrderingTerm.asc(emprestimos.devolverAte)]);
    return consulta.watch().map(
      (linhas) => [
        for (final l in linhas)
          (
            leitor: l.readTable(leitores).nome,
            livro: l.readTable(livros).titulo,
            devolverAte: l.readTable(emprestimos).devolverAte,
          ),
      ],
    );
  }

  Future<void> emprestar(int livro, int leitor, DateTime ate) =>
      into(emprestimos).insert(
        EmprestimosCompanion.insert(
          livro: livro,
          leitor: leitor,
          devolverAte: ate,
        ),
      );
}
```

O `watch` observa as **três** tabelas. Corrigiu o nome do leitor, a lista de atrasos se atualiza.

Evite o caminho tentador: buscar os empréstimos e, para cada um, buscar o livro. Com 200 empréstimos, são 201 consultas. O `join` faz uma.

## O dia da mudança

Você acrescentou a coluna `ano` e rodou no seu celular de testes, com o aplicativo recém-instalado. Funciona. Publica. Quem **atualizou** recebe `no such column: ano`, porque o arquivo do aparelho foi criado pela versão 1. O Drift só cria tabelas quando o arquivo não existe.

O roteiro certo usa uma ferramenta do próprio Drift. Diga onde está o banco:

```yaml build.yaml
targets:
  $default:
    builders:
      drift_dev:
        options:
          databases:
            sebinho: lib/banco.dart
```

E siga esta ordem:

**Mudar uma tabela**

```fluxo
make-migrations, antes de mexer: guarda o desenho da versão 1
Mude as tabelas e aumente schemaVersion para 2
make-migrations outra vez: guarda a versão 2 e gera os passos e os testes
Escreva o passo from1To2
Rode os testes gerados
```

```bash
dart run drift_dev make-migrations
```

Ele cria o arquivo `banco.steps.dart`, com o **`stepByStep`** que aparece no código lá de cima. Cada passo recebe o **`esquema`** daquela versão, uma foto do banco. É isso que mantém o passo antigo funcionando mesmo se, daqui a um ano, a tabela `leitores` mudar de nome.

Guarde a pasta `drift_schemas/` no Git. Sem ela, não há como testar o passado.

## A prova com dados dentro

Um arquivo da versão 1, com um livro, aberto pelo aplicativo novo:

```text
Antes:   versão 1, colunas [id, titulo, autor]
Depois:  versão 2, Mar Morto, ano null
Atraso:  Ana, Mar Morto
Emprestar o livro 99:  recusado, FOREIGN KEY constraint failed
Apagar livro emprestado: recusado
Apagou a Ana: 0 empréstimos
```

O livro continuou lá. O teste que o `make-migrations` gera vai além: monta cada versão antiga, sobe até a atual e **compara o desenho** com o de um banco novo. Em um projeto separado, com este mesmo código, os dois testes gerados passaram. Preencha os modelos com linhas de exemplo quando o passo **mexe em dados**, e não só acrescenta.

## Mudanças que pedem cuidado

| Mudança | Como |
| --- | --- |
| Tabela nova, coluna nova opcional | `createTable`, `addColumn` |
| Coluna nova obrigatória | Dê um valor padrão, ou o `addColumn` falha com linhas existentes |
| Trocar o tipo ou apagar coluna | `m.alterTable`, que recria a tabela e copia as linhas |
| Dividir uma coluna em duas | `alterTable` com `columnTransformer`, e **teste com dados** |

O Drift **não** põe cada passo em uma transação sozinho. Se o celular desligar no meio, o passo fica pela metade e tenta de novo na próxima abertura, em cima do que já fez. A documentação mostra como embrulhar cada um em uma transação com `runMigrationSteps`. Para migrações com mais de um comando, vale a pena.

> [!sim] Migrações pequenas e somadas
>
> Um passo por versão publicada. Passo publicado **não se edita**: já rodou em aparelhos que você não vê.

> [!nao] Apagar o banco quando a versão muda
>
> Resolve no seu aparelho e apaga as anotações de quem confiou em você. Só vale para um cache, que se baixa de novo.

> [!atencao] A volta não existe
>
> Deu problema, e alguém publica às pressas o código antigo, com `schemaVersion` 1. No aparelho, o banco já está na 2. Testamos: o Drift recusa com `asked to downgrade from versions 2 to 1`, e nenhuma consulta funciona até a pessoa receber outra versão. O conserto é sempre **para a frente**: volte o código que quiser, mas mantenha o número do banco e os passos.
