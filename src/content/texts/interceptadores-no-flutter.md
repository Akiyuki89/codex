> [!definicao]
>
> Um **interceptador** é um código que fica **no caminho** de todos os pedidos. Ele vê o pedido antes de sair, a resposta antes de chegar e o erro antes de estourar. Pode olhar, mudar, segurar ou responder no lugar do servidor.

> [!analogia] O pedágio da estrada
>
> Todo carro que vai para a praia passa pela **cabine**, na ida e na volta. Ela cola um adesivo no vidro, anota a placa e, se a estrada estiver fechada, manda voltar dali mesmo. Nenhum motorista precisa saber o que a cabine faz, e a regra nova vale para todos no mesmo dia. Só há um problema possível: a cancela que **não abre nem fecha**. Aí a fila inteira para.

```animacao
pedagio-na-estrada-fl
```

## Dois pequenos

O primeiro cola informações em todo pedido. O segundo mede e registra:

```dart cabines.dart
import 'package:dio/dio.dart';

class Identifica extends Interceptor {
  Identifica({required this.versao, required this.idioma});

  final String versao;
  final String Function() idioma;

  @override
  void onRequest(RequestOptions options, RequestInterceptorHandler handler) {
    options.headers['X-App-Version'] = versao;
    options.headers['Accept-Language'] = idioma();
    handler.next(options);
  }
}

class Registra extends Interceptor {
  Registra(this.escrever);

  final void Function(String linha) escrever;

  @override
  void onRequest(RequestOptions options, RequestInterceptorHandler handler) {
    options.extra['inicio'] = DateTime.now();
    handler.next(options);
  }

  @override
  void onResponse(Response<dynamic> response, ResponseInterceptorHandler handler) {
    _anotar(response.requestOptions, '${response.statusCode}');
    handler.next(response);
  }

  @override
  void onError(DioException err, ErrorInterceptorHandler handler) {
    _anotar(err.requestOptions, '${err.response?.statusCode ?? err.type.name}');
    handler.next(err);
  }

  void _anotar(RequestOptions pedido, String fim) {
    final inicio = pedido.extra['inicio'] as DateTime;
    final ms = DateTime.now().difference(inicio).inMilliseconds;
    escrever('${pedido.method} ${pedido.path} -> $fim em $ms ms');
  }
}
```

- **`options`** é o pedido. **`handler`** é a cancela: o objeto que decide o destino.
- **`extra`** é um bolso do pedido que **não viaja** pela rede. Serve para uma cabine deixar recado para outra.
- O idioma é uma **função**, e não um texto: a pessoa pode trocá-lo depois que o Dio foi criado.

Ligar é uma linha, no lugar onde o Dio nasce:

```dart
import 'package:dio/dio.dart';

import 'cabines.dart';

Dio criarDio() => Dio(BaseOptions(baseUrl: 'https://api.sebinho.exemplo'))
  ..interceptors.addAll([
    Identifica(versao: '2.4.0', idioma: () => 'pt-BR'),
    Registra(print),
  ]);
```

## As três saídas

| Chamada | O que acontece |
| --- | --- |
| `next` | Segue para o próximo interceptador, ou para a rede |
| `resolve` | Para ali, **com sucesso**, e entrega a resposta que você montar |
| `reject` | Para ali, **com erro** |

Este usa o `resolve` para responder sem sair do aparelho. É útil para demonstrar o aplicativo antes de o servidor existir:

```dart ensaio.dart
import 'package:dio/dio.dart';

class Ensaio extends Interceptor {
  Ensaio(this.respostas);

  final Map<String, Object?> respostas;

  @override
  void onRequest(RequestOptions options, RequestInterceptorHandler handler) {
    final pronta = respostas['${options.method} ${options.path}'];
    if (pronta == null) return handler.next(options);
    handler.resolve(
      Response(requestOptions: options, statusCode: 200, data: pronta),
    );
  }
}
```

## A ordem

Eles rodam na ordem em que foram postos na lista. Muita gente espera que a volta seja ao contrário, como em outras ferramentas. No Dio, não é. Dois interceptadores que só escrevem o próprio nome:

```text
com rede:    ida A, ida B, volta A, volta B
com resolve: ida A | ok, 0 pedidos ao servidor
```

Na segunda linha, o `Ensaio` estava **entre** os dois. O `resolve` pulou o B, a rede e também a volta de quem veio antes. Se quiser que os outros vejam a resposta montada, passe `true` no segundo parâmetro: `handler.resolve(resposta, true)`.

Consequência prática: o interceptador de registro vem por **último**. Antes, ele anotaria o pedido sem as mudanças dos seguintes.

## Quando um de cada vez

O interceptador comum atende **vários pedidos ao mesmo tempo**. Se ele faz algo demorado que só deveria acontecer uma vez, como renovar uma credencial, cinco pedidos disparam cinco renovações. O **`QueuedInterceptor`** tem os mesmos métodos, com uma diferença: o segundo pedido espera o primeiro terminar a passagem. É a peça central do artigo sobre [renovação de token](/conceitos/login-e-renovacao-de-token-no-flutter).

## Sem o Dio

O pacote `http` não tem interceptadores, mas o `Client` pode ser embrulhado:

```dart
import 'package:http/http.dart' as http;

class ClienteIdentificado extends http.BaseClient {
  ClienteIdentificado(this._dentro, this.versao);

  final http.Client _dentro;
  final String versao;

  @override
  Future<http.StreamedResponse> send(http.BaseRequest pedido) {
    pedido.headers['X-App-Version'] = versao;
    return _dentro.send(pedido);
  }
}
```

Todos os métodos, como `get` e `post`, passam pelo `send`. Escrever um já cobre os outros. E dá para embrulhar o embrulho.

> [!sim] Interceptador para o que vale em todos
>
> Identificação, idioma, registro, credencial, cache. Se a regra é de **um** endereço, ela fica no método daquele endereço.

> [!nao] Regra de negócio na cabine
>
> “Se for reserva e o leitor tiver multa, recuse” não é assunto de rede. Quem ler a regra nunca vai procurá-la ali.

> [!atencao] O registro também vaza
>
> O `LogInterceptor` do Dio, com tudo ligado, escreve o cabeçalho `Authorization` e o corpo do login, com a senha. Em desenvolvimento, já é ruim. Na versão final, é um vazamento. Ligue só com `if (kDebugMode)` e registre método, caminho, número e tempo, como no exemplo. Para ver o resto, use a aba de rede do [DevTools](/conceitos/flutter-devtools).
