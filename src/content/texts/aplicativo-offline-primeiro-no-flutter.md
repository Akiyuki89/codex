> [!definicao]
>
> Um aplicativo é **offline primeiro** (_offline-first_) quando funciona com o que tem **no aparelho** e usa a rede para se atualizar. O caminho comum é o inverso: a tela pede à rede e, sem ela, mostra um erro. Aqui, o banco local é a **fonte única** do que aparece.

> [!analogia] A caderneta do vendedor ambulante
>
> O vendedor passa de casa em casa com uma **caderneta**. Nela estão os preços, os fregueses e quem deve o quê. Ele não telefona para a sede a cada pergunta: olha na caderneta e responde na hora. Quando passa na sede, **copia as novidades** e entrega o que anotou. Se a sede estiver fechada, ele vende do mesmo jeito, com os preços de ontem. E, se alguém perguntar, ele sabe dizer: “isto é de ontem”.

```animacao
caderneta-do-ambulante-fl
```

## O sentido das setas

Compare os dois desenhos:

**Caminho comum**

```fluxo
A tela pede à rede
A rede responde, ou não
A tela mostra, ou dá erro
```

**Offline primeiro**

```fluxo
A tela observa o banco e já mostra algo
O repositório pede à rede, por trás
A resposta é gravada no banco
O banco avisa, e a tela muda sozinha
```

A rede **nunca fala com a tela**. Parece detalhe, e é o que apaga uma família inteira de defeitos: a tela que mostra uma coisa e o banco que guarda outra.

## O banco, com data

```dart banco.dart
import 'package:drift/drift.dart';

part 'banco.g.dart';

@DataClassName('LivroGuardado')
class Livros extends Table {
  IntColumn get id => integer()();
  TextColumn get titulo => text()();
  IntColumn get livres => integer()();

  @override
  Set<Column> get primaryKey => {id};
}

@DataClassName('Visita')
class Visitas extends Table {
  TextColumn get assunto => text()();
  DateTimeColumn get quando => dateTime()();

  @override
  Set<Column> get primaryKey => {assunto};
}

@DriftDatabase(tables: [Livros, Visitas])
class Banco extends _$Banco {
  Banco(super.ligacao);

  @override
  int get schemaVersion => 1;
}
```

O `id` vem **do servidor**, e por isso não é `autoIncrement`. A tabela `Visitas` guarda quando cada assunto foi atualizado pela última vez.

## O repositório

```dart repositorio.dart
import 'package:drift/drift.dart';

import 'banco.dart';

typedef LivroDaRede = ({int id, String titulo, int livres});

enum Atualizacao { feita, aindaNova, semRede }

class RepositorioDeLivros {
  RepositorioDeLivros(this._banco, this._buscarNaRede, {DateTime Function()? agora})
    : _agora = agora ?? DateTime.now;

  static const _assunto = 'livros';
  static const validade = Duration(minutes: 10);

  final Banco _banco;
  final Future<List<LivroDaRede>> Function() _buscarNaRede;
  final DateTime Function() _agora;

  Stream<List<LivroGuardado>> observar() => (_banco.select(
    _banco.livros,
  )..orderBy([(l) => OrderingTerm.asc(l.titulo)])).watch();

  Stream<DateTime?> atualizadoEm() => (_banco.select(
    _banco.visitas,
  )..where((v) => v.assunto.equals(_assunto))).map((v) => v.quando).watchSingleOrNull();

  Future<Atualizacao> atualizar({bool forcar = false}) async {
    final ultima = await atualizadoEm().first;
    if (!forcar && ultima != null && _agora().difference(ultima) < validade) {
      return Atualizacao.aindaNova;
    }
    final List<LivroDaRede> daRede;
    try {
      daRede = await _buscarNaRede();
    } on Exception {
      return Atualizacao.semRede;
    }
    await _banco.transaction(() async {
      await (_banco.delete(_banco.livros)
            ..where((l) => l.id.isNotIn([for (final d in daRede) d.id])))
          .go();
      await _banco.batch(
        (lote) => lote.insertAllOnConflictUpdate(_banco.livros, [
          for (final d in daRede)
            LivrosCompanion.insert(
              id: Value(d.id),
              titulo: d.titulo,
              livres: d.livres,
            ),
        ]),
      );
      await _banco
          .into(_banco.visitas)
          .insertOnConflictUpdate(Visita(assunto: _assunto, quando: _agora()));
    });
    return Atualizacao.feita;
  }
}
```

- **`observar`** não sabe que existe rede. **`atualizar`** não devolve livros: só conta como foi.
- **`insertAllOnConflictUpdate`** cria os que faltam e atualiza os que já existem. O nome popular é _upsert_.
- O `delete` tira o que o servidor não tem mais. Sem ele, um livro retirado do acervo ficaria para sempre no aparelho.
- A **transação** faz as três mudanças valerem juntas. Quem observa vê o antes e o depois, nunca o meio.
- O relógio entra de fora, para o teste [controlar o tempo](/conceitos/testar-navegacao-e-tempo-no-flutter).

Uma manhã inteira, em um teste. A rede cai no meio:

```text
   tela: []
8h00 abriu -> feita
   tela: [Iracema (1), Mar Morto (2)]
8h05 voltou à tela -> aindaNova
9h05 no metrô -> semRede
9h35 saiu do metrô -> feita
   tela: [Mar Morto (0)]
```

No metrô, a tela **não mudou**. A lista das 8h continuou ali, usável. Saindo de lá, o livro devolvido ao dono sumiu e o número se acertou, sem a tela pedir.

## Na tela

A tela observa a lista e chama `atualizar()` ao abrir, ao voltar para a frente e no [puxar para atualizar](/conceitos/puxar-para-atualizar-no-flutter), este com `forcar: true`. O resultado decide só um **aviso pequeno**:

| Situação | O que mostrar |
| --- | --- |
| Há dados, atualização falhou | A lista, e uma faixa: “Sem conexão. Dados de 8h00” |
| Há dados, atualizando | A lista, e uma linha fina de progresso no topo |
| Nada guardado, atualizando | Aí sim, a espera em tela cheia |
| Nada guardado, falhou | O erro em tela cheia, com “tentar de novo” |

A tela cheia de erro só existe na **primeira vez**.

## Gravar também?

Ler offline é a metade tranquila. Para gravar, há três respostas, e cada **ação** tem a sua:

1. **Só com rede.** Pagar, reservar o último exemplar. Quem decide é o servidor, e fingir que deu certo seria mentir. Sem rede, o botão explica por quê.
2. **Grava aqui e manda depois.** Anotação, nota do livro, “já li”. Vai para o banco na hora e para uma [fila](/conceitos/fila-de-acoes-pendentes-no-flutter).
3. **Grava aqui e pode haver briga.** O mesmo dado mudado em dois aparelhos. Aí entra a [sincronização com conflitos](/conceitos/sincronizacao-e-conflitos-no-flutter).

> [!sim] Ligue o modo avião e use
>
> É o teste mais barato que existe. Abra, navegue, feche e abra outra vez. Cada tela em branco é uma tarefa para a lista.

> [!nao] Guardar tudo o que o servidor tem
>
> A pessoa não precisa do acervo inteiro. Guarde o que ela viu, o que é dela e o que vai precisar sem sinal.

> [!atencao] Offline primeiro custa caro
>
> São duas cópias da verdade, migrações de banco e conflitos. Um aplicativo que só faz sentido ao vivo, como o painel de um pregão, não ganha nada com isso. Um [cache](/conceitos/cache-de-rede-e-de-imagens-no-flutter) que mostra o último resultado pode ser o meio-termo certo.
