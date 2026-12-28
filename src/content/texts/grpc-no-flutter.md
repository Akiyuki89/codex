> [!definicao]
>
> **gRPC** é um jeito de chamar o servidor como quem chama uma **função**: `buscarLivro(...)`. Um arquivo **`.proto`** descreve as funções e as mensagens. Dele se **gera** o código dos dois lados. As mensagens viajam em um formato binário e compacto, o [Protocol Buffers](/conceitos/protocol-buffers).

> [!analogia] O gabarito da prova
>
> No cartão de respostas, ninguém copia a pergunta. Você marca **“3: C”**, e pronto. Cabe em uma tira de papel, e a máquina lê em um instante. Funciona porque os dois lados têm **o mesmo caderno de questões**. Sem o caderno, “3: C” não quer dizer nada. E nunca se pode dar o número 3 a outra pergunta depois que os cartões já estão na rua.

```animacao
gabarito-da-prova-fl
```

## O caderno de questões

```proto acervo.proto
syntax = "proto3";

package sebinho.v1;

service Acervo {
  rpc BuscarLivro(PedidoDeLivro) returns (Livro);
  rpc AcompanharFila(PedidoDeFila) returns (stream PosicaoNaFila);
}

message PedidoDeLivro {
  int32 id = 1;
}

message Livro {
  int32 id = 1;
  string titulo = 2;
  int32 exemplares_livres = 3;
}

message PedidoDeFila {
  int32 livro_id = 1;
}

message PosicaoNaFila {
  int32 posicao = 1;
}
```

- **`rpc`** é uma função. A primeira devolve **uma** resposta. A segunda, com **`stream`**, vai mandando.
- **`= 1`**, `= 2` não são valores. São os **números dos campos**, e só eles viajam.

Para gerar o Dart, instale o compilador **`protoc`**, pelo gerenciador de pacotes do sistema, e o acréscimo que escreve Dart:

```bash
flutter pub add grpc protobuf
dart pub global activate protoc_plugin
protoc --dart_out=grpc:lib/gerado acervo.proto
```

Nascem quatro arquivos `acervo.pb*.dart`, com as mensagens e o cliente. Não se edita nenhum: muda-se o `.proto` e gera-se outra vez.



## Quanto cabe na tira

O mesmo livro, em bytes de Protocol Buffers e em JSON:

```dart tamanho.dart
import 'dart:convert';

import 'acervo.pb.dart';

void main() {
  final livro = Livro(id: 7, titulo: 'Mar Morto', exemplaresLivres: 2);
  print(livro.writeToBuffer());
  print('Protocol Buffers: ${livro.writeToBuffer().length} bytes');

  final json = {'id': 7, 'titulo': 'Mar Morto', 'exemplares_livres': 2};
  print('JSON: ${utf8.encode(jsonEncode(json)).length} bytes');
}
```

```text
[8, 7, 18, 9, 77, 97, 114, 32, 77, 111, 114, 116, 111, 24, 2]
Protocol Buffers: 15 bytes
JSON: 51 bytes
```

Na primeira linha dá para ver a ideia: `8` quer dizer “campo 1, um número”, e depois vem o `7`. Os nomes dos campos não aparecem em lugar nenhum. A diferença encolhe quando os textos são longos e quando o JSON viaja compactado, que é o comum.

## O cliente

```dart acervo_remoto.dart
import 'package:grpc/grpc.dart';

import 'acervo.pbgrpc.dart';

class AcervoRemoto {
  AcervoRemoto(ClientChannel canal)
    : _cliente = AcervoClient(
        canal,
        options: CallOptions(timeout: const Duration(seconds: 5)),
      );

  final AcervoClient _cliente;

  Future<Livro?> buscar(int id) async {
    try {
      return await _cliente.buscarLivro(PedidoDeLivro(id: id));
    } on GrpcError catch (e) {
      if (e.code == StatusCode.notFound) return null;
      rethrow;
    }
  }

  Stream<int> fila(int livro) => _cliente
      .acompanharFila(
        PedidoDeFila(livroId: livro),
        options: CallOptions(timeout: const Duration(minutes: 30)),
      )
      .map((p) => p.posicao);
}
```

- **`ClientChannel`** é a ligação com o servidor. Crie **uma** e divida entre todos os clientes: muitas chamadas passam ao mesmo tempo pela mesma conexão.
- **`timeout`** é o prazo da chamada inteira, e o servidor também o recebe. Num fluxo, ele precisa ser longo.
- O fluxo é um [`Stream`](/conceitos/streams-em-dart) do Dart. Cancelar a inscrição avisa o servidor.

O canal, no aplicativo:

```dart
import 'package:grpc/grpc.dart';

ClientChannel criarCanal() => ClientChannel(
  'grpc.sebinho.exemplo',
  options: const ChannelOptions(
    credentials: ChannelCredentials.secure(),
    connectTimeout: Duration(seconds: 10),
  ),
);
```

Com um servidor em Dart, feito com o mesmo `.proto`, rodando ao lado:

```text
buscar(7)  -> Mar Morto
buscar(99) -> null
fila(7)    -> [3, 2, 1]
demorou    -> DEADLINE_EXCEEDED
desligado  -> UNAVAILABLE
```

## Os erros têm nome próprio

Nada de 404 e 500. O gRPC tem a sua lista, e todo erro chega como **`GrpcError`**:

| Código | Quer dizer | Repetir? |
| --- | --- | --- |
| `unavailable` | Servidor fora, ou sem rede | Sim, com espera |
| `deadlineExceeded` | O prazo acabou | Só leituras |
| `notFound` | Não existe | Não |
| `unauthenticated` | Credencial vencida | Renove e refaça |
| `invalidArgument` | Pedido errado | Não |

Para a credencial, o `CallOptions` aceita `providers`: funções que acrescentam cabeçalhos a cada chamada. É o lugar do [token de acesso](/conceitos/login-e-renovacao-de-token-no-flutter).

## Vale no celular?

| A favor | Contra |
| --- | --- |
| Contrato único para servidor, Android, iPhone e Flutter | Mais uma ferramenta no caminho de todo mundo |
| Fluxos sem montar um WebSocket | Difícil de olhar: os bytes não se leem a olho nu |
| Mensagens pequenas e leitura rápida | No navegador, só com gRPC-Web |

Na web, o navegador não dá ao código o controle da conexão que o gRPC exige. O pacote traz o `GrpcWebClientChannel`, que fala uma variação, e no meio do caminho é preciso um **tradutor**, como o Envoy. Nessa variação, o aplicativo não consegue mandar um fluxo.

> [!sim] Quando os serviços já falam gRPC
>
> Se a empresa já tem os `.proto`, o cliente do celular sai de graça e nunca discorda do servidor.

> [!nao] Só para economizar bytes
>
> Uma API com JSON compactado, [cache](/conceitos/cache-de-rede-e-de-imagens-no-flutter) e respostas enxutas costuma resolver, e qualquer pessoa consegue depurá-la.

> [!atencao] O número é para sempre
>
> Renomear `titulo` não quebra ninguém, porque o nome não viaja. Trocar o `= 2`, ou dar o 2 a outro campo, faz o aplicativo antigo ler um dado como se fosse outro, **sem erro**. Ao apagar um campo, escreva `reserved 2;` para ninguém reaproveitar o número. As regras estão em [evoluir um proto](/conceitos/evoluir-um-proto).
