> [!definicao]
>
> Tratar erro **de ponta a ponta** é decidir, para cada falha, três coisas: quem a **traduz**, quem a **registra** e quem a **explica** à pessoa. Cada uma acontece uma vez, em um lugar conhecido.

> [!analogia] O telefone sem fio
>
> Na brincadeira, a primeira criança cochicha “o gato subiu no telhado”, e a última diz “o rato comeu o soldado”. Cada uma repetiu o que **achou** que ouviu. Agora imagine que cada criança passasse, além da frase, o **bilhete original**. A última pode contar do jeito dela, e o bilhete ainda diz a verdade.

```animacao
telefone-sem-fio-fl
```

## Dois jeitos ruins

O primeiro deixa a rede falar com a pessoa:

```dart
} catch (e) {
  mostrar('Erro: $e'); // Erro: ClientException with SocketException: Failed host lookup...
}
```

O segundo engole:

```dart
} catch (e) {
  return []; // “Nenhum livro com você.”
}
```

Este é pior. A pessoa tem três livros, a tela diz que não tem nenhum, e ninguém fica sabendo. **Lista vazia e falha não são a mesma coisa.**

## As falhas que o aplicativo conhece

Existem centenas de erros técnicos e **poucas** situações para quem usa. Escreva as situações, na camada de dentro:

```dart falha.dart
/// O que pode dar errado, do ponto de vista de quem usa.
sealed class Falha implements Exception {
  const Falha([this.causa]);

  /// O bilhete original. Só para o registro, nunca para a tela.
  final Object? causa;
}

class SemConexao extends Falha {
  const SemConexao([super.causa]);
}

class Demorou extends Falha {
  const Demorou([super.causa]);
}

class SessaoVencida extends Falha {
  const SessaoVencida([super.causa]);
}

class ForaDoAr extends Falha {
  const ForaDoAr([super.causa]);
}

/// O servidor respondeu algo que não entendemos.
class RespostaEstranha extends Falha {
  const RespostaEstranha([super.causa]);
}
```

Cinco. Se duas levam à mesma frase e ao mesmo botão, são uma só.

E a recusa da regra, “você já renovou duas vezes”? **Não está aqui.** Ela não é uma falha: é uma resposta esperada, e vem como valor, em uma `sealed` do caso de uso. Exceção é para o que impediu a tarefa de acontecer.

## A fronteira traduz

Só a camada de dados conhece `ClientException`, código 503 e JSON quebrado. Um lugar converte tudo:

```dart traduzir.dart
import 'dart:async';

import 'package:http/http.dart' as http;

import 'falha.dart';

/// Faz o pedido, confere a resposta e troca o erro técnico pela nossa falha.
Future<T> traduzindo<T>(
  Future<http.Response> Function() pedir,
  T Function(String corpo) ler, {
  Duration limite = const Duration(seconds: 10),
}) async {
  try {
    final resposta = await pedir().timeout(limite);
    return switch (resposta.statusCode) {
      >= 200 && < 300 => ler(resposta.body),
      401 => throw const SessaoVencida('status 401'),
      >= 500 => throw ForaDoAr('status ${resposta.statusCode}'),
      final outro => throw RespostaEstranha('status $outro'),
    };
  } on TimeoutException catch (causa, pilha) {
    Error.throwWithStackTrace(Demorou(causa), pilha);
  } on http.ClientException catch (causa, pilha) {
    Error.throwWithStackTrace(SemConexao(causa), pilha);
  } on FormatException catch (causa, pilha) {
    Error.throwWithStackTrace(RespostaEstranha(causa), pilha);
  }
}
```

Dois cuidados que costumam faltar:

- **`Error.throwWithStackTrace`** lança a falha nova com a **pilha antiga**. Com um `throw` simples, o relatório apontaria para esta função, e não para o lugar do problema.
- **Não há `catch (e)` solto.** Um `TypeError` ao ler o JSON é defeito nosso. Chamá-lo de “sem conexão” esconderia o defeito para sempre.

## O meio não faz nada

O caso de uso não tem `try`:

```dart
Future<Resposta> call(String id) async {
  final atual = await _emprestimos.buscar(id); // se falhar, sobe
  final resposta = atual.renovar(_agora());
  if (resposta case Renovado(:final novo)) await _emprestimos.guardar(novo);
  return resposta;
}
```

Isso é uma decisão, e não esquecimento. Ele não tem o que fazer com uma falha de rede. Só capture no meio quando houver um **plano B**: o repositório que devolve o guardado, a tarefa que desfaz o primeiro passo.

## A ponta explica

A tela transforma cada falha em duas coisas: **a frase e o que fazer**. O `switch` sobre a `sealed` garante que nenhuma fique de fora:

```dart explicar.dart
import 'falha.dart';

enum Saida { tentarDeNovo, entrar, esperar }

({String frase, Saida saida}) explicar(Falha falha) => switch (falha) {
  SemConexao() => (frase: 'Você está sem internet.', saida: Saida.tentarDeNovo),
  Demorou() => (frase: 'A biblioteca demorou para responder.', saida: Saida.tentarDeNovo),
  SessaoVencida() => (frase: 'Entre de novo para continuar.', saida: Saida.entrar),
  ForaDoAr() => (frase: 'O sistema da biblioteca está fora do ar.', saida: Saida.esperar),
  RespostaEstranha() => (
    frase: 'Algo deu errado do nosso lado. Já fomos avisados.',
    saida: Saida.esperar,
  ),
};
```

Compare com “Erro 503”. A pessoa não precisa saber o número. Precisa saber **se foi ela, se adianta insistir, e o que acontece com o que ela digitou**.

> **“Já fomos avisados” precisa ser verdade.** Se o registro não existe, não escreva.

## O controlador registra e mostra

Aqui o erro para. É o único `catch` do lado de dentro:

```dart
import 'dart:convert';

import 'package:http/http.dart' as http;
import 'package:http/testing.dart';

import 'explicar.dart';
import 'falha.dart';
import 'traduzir.dart';

class MeusLivros {
  MeusLivros(this._cliente, this._registrar);

  final http.Client _cliente;
  final void Function(Falha falha, StackTrace pilha) _registrar;

  List<String>? livros;
  String? aviso;

  Future<void> carregar() async {
    try {
      livros = await traduzindo(
        () => _cliente.get(Uri.parse('https://api.exemplo.com.br/meus')),
        (corpo) => (jsonDecode(corpo) as List).cast<String>(),
        limite: const Duration(milliseconds: 50),
      );
      aviso = null;
    } on Falha catch (falha, pilha) {
      _registrar(falha, pilha);
      final (:frase, :saida) = explicar(falha);
      aviso = '$frase [${saida.name}]';
    }
  }
}

Future<void> main() async {
  final servidores = <String, Future<http.Response> Function()>{
    'normal': () async => http.Response('["Iracema"]', 200),
    'sem rede': () async => throw http.ClientException('Failed host lookup'),
    'lento': () => Future.delayed(const Duration(seconds: 1), () => http.Response('[]', 200)),
    'sessão': () async => http.Response('', 401),
    'fora do ar': () async => http.Response('', 503),
    'página de aviso': () async => http.Response('<html>manutenção</html>', 200, headers: {'content-type': 'text/html; charset=utf-8'}),
  };

  for (final MapEntry(key: caso, value: responder) in servidores.entries) {
    String? registro;
    final tela = MeusLivros(
      MockClient((_) => responder()),
      (falha, _) => registro = '${falha.runtimeType}: ${'${falha.causa}'.split('\n').first}',
    );
    await tela.carregar();
    print('$caso\n  tela: ${tela.aviso ?? tela.livros}\n  registro: ${registro ?? 'nada'}');
  }
}
```

```text
normal
  tela: [Iracema]
  registro: nada
sem rede
  tela: Você está sem internet. [tentarDeNovo]
  registro: SemConexao: ClientException: Failed host lookup
lento
  tela: A biblioteca demorou para responder. [tentarDeNovo]
  registro: Demorou: TimeoutException after 0:00:00.050000: Future not completed
sessão
  tela: Entre de novo para continuar. [entrar]
  registro: SessaoVencida: status 401
fora do ar
  tela: O sistema da biblioteca está fora do ar. [esperar]
  registro: ForaDoAr: status 503
página de aviso
  tela: Algo deu errado do nosso lado. Já fomos avisados. [esperar]
  registro: RespostaEstranha: FormatException: Unexpected character (at character 1)
```

Seis servidores diferentes, uma frase certa para cada um. E o registro guarda o que a tela não mostra. O último caso acontece em hotel e aeroporto: o Wi-Fi devolve uma página de entrada, com código 200.

## Quem faz o quê

| Camada | Com um erro, ela... |
| --- | --- |
| Dados | Traduz para uma `Falha`, com a causa dentro |
| Domínio e aplicação | Deixa passar, a menos que tenha um plano B |
| Controlador | Captura `Falha`, registra, guarda o estado |
| Tela | Mostra a frase e o botão. Mantém o que já estava digitado |
| Raiz do aplicativo | Recebe o que ninguém esperava, e manda para o relatório |

A última linha é a rede de segurança: `FlutterError.onError` e `PlatformDispatcher.instance.onError`, no `main`. O que cai ali é defeito. Está em [relatórios de falhas](/conceitos/relatorio-de-falhas-em-producao-no-flutter).

## Exceção ou valor?

O guia do Flutter sugere devolver um `Result`, com `Ok` e `Error`, no lugar de lançar. Assim, quem chama é **obrigado** a tratar. É uma boa escolha, e está em [erros como valores](/conceitos/erros-como-valores-em-dart).

| | Lançar `Falha` | Devolver `Result<T>` |
| --- | --- | --- |
| O meio do caminho | Não precisa fazer nada | Cada camada repassa à mão |
| Esquecer de tratar | Compila, e aparece no relatório | Aparece na leitura do código |
| Combina com | Muitos passos, uma ponta que trata | Poucos passos, falha muito comum |

Escolha **um** para o projeto. Metade lançando e metade devolvendo é o pior dos três.

> [!sim] Um erro, um registro
>
> Registra quem **para** o erro. Se três camadas registram e relançam, um problema vira três no painel, e ninguém confia no número.

> [!nao] `try` em cada função
>
> Dez `catch` que imprimem e relançam. O código dobra, a pilha se perde, e a frase na tela continua sendo “Exception: Exception”.

> [!atencao] Teste a falha primeiro
>
> O caminho feliz se testa sozinho, porque você o usa todo dia. Escreva o caso sem rede **antes** de pronto: é nele que aparecem a tela branca e o formulário apagado.
