> [!definicao]
>
> A **fila de ações pendentes** é uma tabela do banco local com tudo o que a pessoa fez e o servidor ainda não sabe. A mudança aparece na tela na hora. Um **entregador** percorre a fila e manda uma por uma, quando dá. O nome do padrão é _outbox_, caixa de saída.

> [!analogia] Cartões-postais no avião
>
> Durante o voo, você escreve cinco **cartões-postais**. Ninguém os recebe ainda, mas eles **já existem**: estão na mala, selados e numerados. Ao pousar, você os põe na caixa do correio, na ordem em que escreveu. Se a caixa estiver trancada, tenta mais tarde. Se o correio devolver um, com “endereço não existe”, não adianta mandar igual amanhã. E, na dúvida se um já foi, o número no canto deixa o amigo jogar fora o repetido.

```animacao
cartoes-postais-no-voo-fl
```

## Por que não basta uma lista na memória

Guardar as ações em uma `List` e mandar quando a rede voltar funciona no teste. Na vida real, a pessoa fecha o aplicativo dentro do metrô, e a lista some. A fila precisa estar **no disco**, gravada **junto** com a mudança:

```dart banco.dart
import 'package:drift/drift.dart';

part 'banco.g.dart';

class Notas extends Table {
  IntColumn get livro => integer()();
  IntColumn get estrelas => integer()();

  @override
  Set<Column> get primaryKey => {livro};
}

@DataClassName('Acao')
class Acoes extends Table {
  IntColumn get ordem => integer().autoIncrement()();
  TextColumn get chave => text().unique()();
  TextColumn get tipo => text()();
  TextColumn get dados => text()();
  IntColumn get tentativas => integer().withDefault(const Constant(0))();
}

@DriftDatabase(tables: [Notas, Acoes])
class Banco extends _$Banco {
  Banco(super.ligacao);

  @override
  int get schemaVersion => 1;
}
```

- **`ordem`** é a posição na fila. **`chave`** identifica a ação para sempre, inclusive no servidor.
- **`dados`** é um JSON. Assim, uma tabela só serve para qualquer tipo de ação.

## Anotar

```dart avaliacoes.dart
import 'dart:convert';

import 'package:uuid/uuid.dart';

import 'banco.dart';

class Avaliacoes {
  Avaliacoes(this._banco);

  final Banco _banco;

  Future<void> avaliar(int livro, int estrelas) => _banco.transaction(() async {
    await _banco
        .into(_banco.notas)
        .insertOnConflictUpdate(Nota(livro: livro, estrelas: estrelas));
    await _banco
        .into(_banco.acoes)
        .insert(
          AcoesCompanion.insert(
            chave: const Uuid().v4(),
            tipo: 'avaliar',
            dados: jsonEncode({'livro': livro, 'estrelas': estrelas}),
          ),
        );
  });
}
```

A **transação** é o coração do padrão. Sem ela, o aplicativo pode fechar entre os dois comandos. Sobraria uma nota que a tela mostra e que o servidor **nunca** vai conhecer.

O **`Uuid`**, do pacote `uuid`, gera um número único sem perguntar a ninguém. Ele nasce **aqui**, e não na hora de enviar: se nascesse no envio, cada tentativa teria um número, e o servidor não reconheceria a repetição.

## Entregar

```dart entregador.dart
import 'dart:convert';

import 'package:drift/drift.dart';

import 'banco.dart';

enum Entrega { aceita, recusada, semRede }

typedef Enviar =
    Future<Entrega> Function(
      String chave,
      String tipo,
      Map<String, Object?> dados,
    );

class Entregador {
  Entregador(this._banco, this._enviar, {required this.aoRecusar});

  final Banco _banco;
  final Enviar _enviar;
  final Future<void> Function(Acao acao) aoRecusar;
  Future<void>? _rodada;

  Stream<int> faltam() => _banco.acoes.count().watchSingle();

  Future<void> andar() =>
      _rodada ??= _percorrer().whenComplete(() => _rodada = null);

  Future<void> _percorrer() async {
    while (true) {
      final proxima =
          await (_banco.select(_banco.acoes)
                ..orderBy([(a) => OrderingTerm.asc(a.ordem)])
                ..limit(1))
              .getSingleOrNull();
      if (proxima == null) return;

      final resultado = await _enviar(
        proxima.chave,
        proxima.tipo,
        jsonDecode(proxima.dados) as Map<String, Object?>,
      );
      switch (resultado) {
        case Entrega.aceita:
          await _tirar(proxima);
        case Entrega.recusada:
          await _tirar(proxima);
          await aoRecusar(proxima);
        case Entrega.semRede:
          await (_banco.update(_banco.acoes)
                ..where((a) => a.ordem.equals(proxima.ordem)))
              .write(AcoesCompanion(tentativas: Value(proxima.tentativas + 1)));
          return;
      }
    }
  }

  Future<void> _tirar(Acao a) => (_banco.delete(
    _banco.acoes,
  )..where((x) => x.ordem.equals(a.ordem))).go();
}
```

Os três resultados pedem três comportamentos:

- **Aceita**: sai da fila.
- **Recusada** (erros 4xx, como “este livro não existe mais”): sai também. Se ficasse, travaria todas as de trás **para sempre**. O `aoRecusar` desfaz a mudança local e conta à pessoa.
- **Sem rede**: para tudo e guarda o lugar. Pular para a próxima quebraria a ordem, e a ordem importa: “criou a lista” vem antes de “pôs um livro na lista”.

O **`_rodada`** garante um entregador por vez. Se a rede volta e, no mesmo instante, a pessoa abre o aplicativo, a segunda chamada recebe a rodada que já está em curso.

O voo inteiro, em um teste. O servidor recusa o livro 9 e, na primeira entrega, **processa e não responde**:

```text
No voo, com três notas dadas
   servidor: nada chegou
   faltam 3
Pousou, e a primeira resposta se perdeu
   servidor: livro 7 com 5
   faltam 3
Tentou outra vez
   servidor: livro 7 com 5 (repetido, ignorou); livro 9 recusado; avisou a pessoa; livro 8 com 4
   faltam 0
```

O livro 7 chegou **duas vezes** e contou uma. É a chave trabalhando, do lado do servidor. Sem essa parte lá, a fila duplica coisas. A explicação completa está em [idempotência de ponta a ponta](/conceitos/idempotencia-end-to-end).

## Quando a fila anda

Chame `andar()` em quatro momentos, sem medo de exagerar, porque o `_rodada` protege:

1. Logo depois de anotar uma ação.
2. Quando o aplicativo [volta para a frente](/conceitos/websocket-no-flutter).
3. Quando a rede volta. O pacote `connectivity_plus` avisa com `onConnectivityChanged`. Ele diz que **há uma rede**, e não que ela funciona. Serve como convite para tentar.
4. De tempos em tempos, com o aplicativo fechado, por uma [tarefa em segundo plano](/conceitos/tarefas-em-segundo-plano-no-flutter). O sistema decide a hora, que pode ser bem depois.

## Mostrar que falta enviar

A pessoa merece saber. Um relógio pequeno ao lado da nota, ou “3 alterações aguardando conexão”, sai direto de `faltam()`. Quando um item for recusado, diga **qual** e **por quê**, em uma mensagem que não some em três segundos.

> [!sim] Junte as repetidas
>
> Deu 3 estrelas, mudou para 4, depois 5, tudo sem sinal. Para ações do tipo “o valor agora é este”, guarde só a última. Para “some um”, não junte: cada uma conta.

> [!nao] Pôr pagamento na fila
>
> A pessoa vê “pago”, guarda o celular, e a cobrança sai horas depois, ou é recusada. O que envolve dinheiro ou disputa por vaga exige resposta na hora.

> [!atencao] A fila é da pessoa, e não do aparelho
>
> A Ana sai da conta com duas ações pendentes, e o Beto entra. O entregador manda as notas da Ana com a credencial do Beto. Guarde de quem é cada ação e, no “sair”, avise: “há 2 alterações não enviadas”.
