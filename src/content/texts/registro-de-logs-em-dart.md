> [!definicao]
>
> Um **log** é uma **anotação** que o programa faz enquanto roda: a hora, o lugar, o que aconteceu e quão grave foi. Serve para reconstruir a história de um problema que aconteceu **longe de você**.

> [!analogia] O livro do condomínio
>
> Na portaria há um livro: “22h10, bloco B, vazamento na garagem, chamado o encanador”. Cada linha tem **hora, lugar, gravidade e fato**. Ninguém escreve “o vento soprou”, ou o livro acaba em um dia. E ninguém anota a **senha do cofre** da moradora, porque qualquer um folheia o livro.

```animacao
livro-do-condominio-fl
```

## Por que não só print

`print('chegou aqui 2')` resolve por cinco minutos. Depois são oitenta linhas sem hora, sem origem e sem jeito de desligar. O lint `avoid_print`, que já vem ligado nos projetos Flutter, existe por isso.

## O pacote logging

É do time do Dart: `flutter pub add logging`.

```dart main.dart
import 'package:logging/logging.dart';

final _log = Logger('emprestimo');

void emprestar(String titulo) {
  _log.fine('conferindo $titulo');
  try {
    if (titulo == 'Helena') throw StateError('sem exemplares');
    _log.info('emprestado: $titulo');
  } on StateError catch (e, pilha) {
    _log.warning('recusado: $titulo', e, pilha);
  }
}

void main() {
  Logger.root.level = Level.INFO;
  Logger.root.onRecord.listen((r) {
    print('${r.level.name} [${r.loggerName}] ${r.message}');
    if (r.error != null) print('  causa: ${r.error}');
  });

  emprestar('Iracema');
  emprestar('Helena');
}
```

```text
INFO [emprestimo] emprestado: Iracema
WARNING [emprestimo] recusado: Helena
  causa: Bad state: sem exemplares
```

São **duas partes separadas**:

- Quem **anota**: `Logger('emprestimo')`, com o nome do assunto. Só diz o que houve.
- Quem **guarda**: o `listen` do `main`, uma vez só. Ele decide se vai para o terminal, um arquivo ou um serviço.

O `fine` não apareceu, porque o nível mínimo é `INFO`. Na investigação, você baixa para `Level.ALL`, sem mexer em mais nada. E, sem ninguém no `listen`, **nada é escrito**: é o engano comum de quem começa.

## Os níveis

| Nível | Para quê | Exemplo |
| --- | --- | --- |
| `fine`, `finer`, `finest` | Detalhe de investigação | Parâmetros de uma consulta |
| `config` | Como o programa foi montado | Ambiente de testes ligado |
| `info` | Fato normal que interessa | Empréstimo feito |
| `warning` | Estranho, mas seguiu | Segunda tentativa funcionou |
| `severe` | Falhou de verdade | Não deu para salvar |
| `shout` | Pare tudo | Banco de dados corrompido |

## Conta cara só se precisar

Montar uma mensagem longa custa, mesmo que ela seja descartada. Entregue uma **função**:

```dart main.dart
import 'package:logging/logging.dart';

String resumoDoAcervo() {
  print('(calculando o resumo...)');
  return '1284 livros';
}

void main() {
  Logger.root.level = Level.INFO;
  Logger.root.onRecord.listen((r) => print('${r.level.name}: ${r.message}'));

  Logger('acervo').fine(resumoDoAcervo);
  Logger('acervo').info(resumoDoAcervo);
}
```

```text
(calculando o resumo...)
INFO: 1284 livros
```

O resumo foi calculado **uma** vez, só para o `info`. No `fine`, a função nem foi chamada.

## No Flutter

- **`debugPrint`** escreve como o `print`, mas dosa a velocidade, porque o Android descarta linhas quando elas vêm rápido demais. Ele também aparece **na loja**, apesar do nome.
- **`log`**, de `dart:developer`, manda para a aba Logging do [DevTools](/conceitos/flutter-devtools), com nome e nível.
- **`flutter logs`** mostra no terminal o que o aparelho ligado está escrevendo.

No aplicativo publicado, ninguém lê o terminal. Mande `warning` para cima a um [serviço de relatório](/conceitos/relatorio-de-falhas-em-producao-no-flutter):

```dart registro.dart
import 'package:flutter/foundation.dart';
import 'package:logging/logging.dart';

void ligarRegistro(void Function(LogRecord) enviar) {
  Logger.root.level = kReleaseMode ? Level.WARNING : Level.ALL;
  Logger.root.onRecord.listen((r) {
    if (kReleaseMode) {
      enviar(r);
    } else {
      debugPrint('${r.level.name} ${r.loggerName}: ${r.message}');
    }
  });
}
```

`kReleaseMode` é verdadeiro só na versão da loja.

## Uma boa linha

| Ruim | Boa |
| --- | --- |
| `erro!!!` | `falha ao renovar empréstimo 812: tempo esgotado` |
| `usuário bia@... entrou com senha ...` | `sessão iniciada, leitor 4471` |
| `chegou aqui` | `fila carregada: 3 reservas em 240 ms` |

> [!sim] Fato e números
>
> Código do empréstimo, quantidade, tempo. Daqui a um mês, é isso que permite achar **aquela** ocorrência entre milhares.

> [!nao] Dado pessoal no log
>
> Senha, token, CPF, e-mail, endereço. O registro é copiado, enviado e guardado por meses. Anote o código interno. Mais em [dados sensíveis](/conceitos/dados-sensiveis-no-flutter).

> [!atencao] Registrar não é tratar
>
> `_log.severe(...)` avisa **você**. A pessoa continua olhando para a rodinha. Todo `catch` que registra ainda precisa decidir o que a **tela** mostra.
