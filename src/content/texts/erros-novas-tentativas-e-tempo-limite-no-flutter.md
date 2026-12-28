> [!definicao]
>
> Todo pedido à rede pode falhar. **Tempo limite** (_timeout_) é quanto você aceita esperar. **Nova tentativa** (_retry_) é repetir o pedido, porque algumas falhas passam sozinhas. O trabalho está em saber **quais** falhas repetir, **quando** e **quantas** vezes.

> [!analogia] O telefone ocupado
>
> Você liga para o consultório e dá **ocupado**. Ligar de novo faz sentido, mas não no mesmo segundo: espera um minuto, depois dois, depois cinco. Se todo mundo ficar rediscando sem parar, a linha não desocupa nunca. Agora, se a gravação diz “**este número não existe**”, insistir é bobagem. E se a ligação caiu bem na hora de marcar a consulta, cuidado: talvez ela **já esteja marcada**.

```animacao
telefone-ocupado-fl
```

## Três famílias de falha

| O que houve | Exemplo | Repetir? |
| --- | --- | --- |
| Nem chegou, ou não voltou | sem sinal, tempo esgotado | Sim |
| O servidor tropeçou | 500, 502, 503, 504 | Sim, com calma |
| Pediu calma | 429 (pedidos demais) | Sim, no prazo que ele disser |
| O pedido está errado | 400, 404, 409, 422 | Não |
| Falta autorização | 401, 403 | Não. [Renove o acesso](/conceitos/login-e-renovacao-de-token-no-flutter) |

A tela não precisa conhecer essa tabela. Ela precisa de poucos casos, cada um com uma mensagem e um botão. Uma classe [`sealed`](/conceitos/classes-sealed-em-dart) diz quais são:

```dart falha.dart
import 'package:dio/dio.dart';

sealed class FalhaDeRede implements Exception {
  const FalhaDeRede();

  factory FalhaDeRede.de(DioException e) => switch (e.type) {
    DioExceptionType.connectionTimeout ||
    DioExceptionType.sendTimeout ||
    DioExceptionType.receiveTimeout ||
    DioExceptionType.connectionError => const SemConexao(),
    DioExceptionType.badResponse => switch (e.response!.statusCode!) {
      >= 500 || 429 => const ServidorOcupado(),
      401 => const PrecisaEntrar(),
      final numero => PedidoRecusado(numero),
    },
    _ => const Inesperada(),
  };

  bool get podePassar => this is SemConexao || this is ServidorOcupado;
}

class SemConexao extends FalhaDeRede {
  const SemConexao();
}

class ServidorOcupado extends FalhaDeRede {
  const ServidorOcupado();
}

class PrecisaEntrar extends FalhaDeRede {
  const PrecisaEntrar();
}

class PedidoRecusado extends FalhaDeRede {
  const PedidoRecusado(this.numero);

  final int numero;
}

class Inesperada extends FalhaDeRede {
  const Inesperada();
}
```

## Tentar de novo, com espera crescente

```dart tentar.dart
import 'dart:math';

import 'package:dio/dio.dart';

import 'falha.dart';

final _sorteio = Random();

Duration esperaPadrao(int tentativa) {
  final teto = 500 * pow(2, tentativa).toInt();
  return Duration(milliseconds: min(teto, 8000) ~/ 2 + _sorteio.nextInt(250));
}

Future<T> comNovasTentativas<T>(
  Future<T> Function() pedido, {
  int vezes = 3,
  Duration Function(int tentativa) espera = esperaPadrao,
}) async {
  for (var tentativa = 0; ; tentativa++) {
    try {
      return await pedido();
    } on DioException catch (e) {
      final falha = FalhaDeRede.de(e);
      final ultima = tentativa == vezes - 1;
      if (ultima || !falha.podePassar) throw falha;
      await Future<void>.delayed(espera(tentativa));
    }
  }
}
```

- Falha que não passa, ou última tentativa: sai com o erro **traduzido**.
- A espera **dobra** a cada vez, até um teto. O nome técnico é _backoff exponencial_.
- O **sorteio** (_jitter_) espalha os aparelhos. Sem ele, quando o servidor cai, mil celulares voltam no mesmo instante e o derrubam de novo.

Um servidor de teste que falha duas vezes e depois responde, um livro que não existe e um servidor desligado:

```text
/instavel  -> 200 depois de 3 pedidos
/nada      -> PedidoRecusado depois de 1 pedido
/caido     -> ServidorOcupado depois de 3 pedidos
desligado  -> SemConexao depois de 3 tentativas
```

Quem prefere pronto usa o `RetryClient`, do pacote `http`. Ele repete até três vezes, mas, por padrão, **só o erro 503**. O resto você liga com `when` e `whenError`.

## Os tempos limite

Por padrão, o Dio **não tem limite**: espera o quanto o sistema deixar, e pode ser mais de um minuto com a roda girando. Ele separa a espera em etapas:

| Opção | Conta o tempo de |
| --- | --- |
| `connectTimeout` | Conseguir abrir a conexão |
| `sendTimeout` | Mandar o corpo do pedido |
| `receiveTimeout` | **Silêncio** na resposta: entre um pedaço e outro |

Repare na última: ela não limita o total. Um download de dez minutos passa por um `receiveTimeout` de dez segundos, desde que os dados não parem de chegar. Para o total, use `.timeout()` no `Future`, junto com o [cancelamento](/conceitos/cancelar-e-limitar-o-tempo-em-dart) do pedido.

Some tudo antes de decidir. Três tentativas de dez segundos, mais as esperas, são **meio minuto** olhando para a tela.

## O perigo de repetir uma escrita

O pedido de reserva chegou, o servidor reservou, e a **resposta** se perdeu no túnel do metrô. Para o aplicativo, foi tempo esgotado. Repetir cria a segunda reserva.

Buscar, trocar por um valor e apagar podem ser repetidos: o resultado final é o mesmo. O nome disso é **idempotência**. Criar não é assim. A saída é mandar uma **chave** única, criada **antes** da primeira tentativa e repetida em todas:

```dart
import 'package:dio/dio.dart';

import 'tentar.dart';

Future<void> reservar(Dio dio, int livro, String chave) =>
    comNovasTentativas(
      () => dio.post<void>(
        '/reservas',
        data: {'livro': livro},
        options: Options(headers: {'Idempotency-Key': chave}),
      ),
    );
```

O servidor, ao ver a mesma chave, devolve a reserva que já fez. Isso **precisa existir do lado dele**. Se não existir, não repita sozinho: mostre o erro e deixe a pessoa conferir. A história completa está em [idempotência de ponta a ponta](/conceitos/idempotencia-end-to-end).

> [!sim] Mensagem com saída
>
> “Sem conexão. Toque para tentar outra vez.” Cada falha da classe `sealed` ganha uma frase e um botão, e o compilador cobra se faltar uma.

> [!nao] Perguntar antes se há internet
>
> O pacote que informa “conectado ao Wi-Fi” não sabe se **aquele Wi-Fi tem internet**, nem se o servidor está de pé. Tente o pedido e trate a falha. Use o aviso de rede só para tentar de novo quando ela voltar.

> [!atencao] Uma camada só repete
>
> Se o cliente repete três vezes, o repositório três e o gerente de estado três, um toque vira **27 pedidos**. O Riverpod 3, por exemplo, [repete sozinho](/conceitos/riverpod) quem falha. Escolha um lugar e desligue os outros.
