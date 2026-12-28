> [!definicao]
>
> **Dart no servidor** é usar a linguagem do Flutter para escrever o programa que fica do outro lado da internet. Ele recebe os pedidos do aplicativo, confere, guarda no banco e responde. Não há widgets nem tela ali: é só Dart.

> [!analogia] O jogador que ataca e defende
>
> No time do bairro, Tonho joga nas duas pontas. Quando o time ataca, ele sobe. Quando perde a bola, ele volta e defende. Ele conhece **a mesma jogada pelos dois lados**, então não precisa que ninguém explique o que o outro setor combinou. Um especialista de defesa talvez marque melhor. Mas com Tonho não existe desencontro entre quem passa e quem recebe.

```animacao
jogador-das-duas-pontas-fl
```

## Por que juntar

O aplicativo do Sebinho tem uma regra: ninguém leva mais de três livros. Se o servidor é escrito em outra linguagem, a regra existe **duas vezes**. Um dia alguém muda para cinco em um lugar e esquece o outro.

Com Dart nas duas pontas, ela vira um pacote que os dois usam:

```arvore
sebinho/
├─ pubspec.yaml     # o workspace, que junta as partes
├─ app/             # Flutter
├─ servidor/        # Dart puro
└─ regras/          # Dart puro, usado pelos dois
   └─ lib/
      └─ reserva.dart
```

Quem amarra as pastas é o [workspace](/conceitos/workspaces-do-dart-e-melos). A regra:

```dart regras/lib/reserva.dart
const maximoDeLivros = 3;

class PedidoDeReserva {
  const PedidoDeReserva({required this.leitor, required this.livros});

  factory PedidoDeReserva.doJson(Map<String, Object?> json) => switch (json) {
    {'leitor': final String leitor, 'livros': final List<Object?> livros}
        when livros.every((l) => l is int) =>
      PedidoDeReserva(leitor: leitor, livros: livros.cast<int>().toList()),
    _ => throw const FormatException('Pedido sem leitor ou sem livros'),
  };

  final String leitor;
  final List<int> livros;

  Map<String, Object?> paraJson() => {'leitor': leitor, 'livros': livros};

  /// O que está errado, em português. Lista vazia: tudo certo.
  List<String> get problemas => [
    if (leitor.trim().isEmpty) 'Diga quem está reservando',
    if (livros.isEmpty) 'Escolha ao menos um livro',
    if (livros.length > maximoDeLivros)
      'São no máximo $maximoDeLivros livros por pessoa',
    if (livros.toSet().length != livros.length) 'Há um livro repetido',
  ];
}
```

O aplicativo usa `problemas` para avisar **antes** de enviar. O servidor usa a mesma lista para **recusar**.

## O servidor

O pacote **`shelf`**, da equipe do Dart, trata um servidor como uma função. Entra um `Request`, sai um `Response`. O `shelf_router` escolhe a função pelo endereço.

```dart servidor/lib/api.dart
import 'dart:convert';

import 'package:shelf/shelf.dart';
import 'package:shelf_router/shelf_router.dart';

import 'reserva.dart';

class Api {
  final _reservas = <int, PedidoDeReserva>{}; // no lugar do banco
  int _proximo = 1;

  Handler get tratador {
    final rotas = Router()
      ..get('/saude', (Request _) => Response.ok('no ar'))
      ..get('/reservas/<id|[0-9]+>', _buscar)
      ..post('/reservas', _criar);
    return const Pipeline().addMiddleware(_errosEmJson).addHandler(rotas.call);
  }

  Response _buscar(Request pedido, String id) {
    final reserva = _reservas[int.parse(id)];
    return reserva == null
        ? _json(404, {'erro': 'Reserva não encontrada'})
        : _json(200, reserva.paraJson());
  }

  Future<Response> _criar(Request pedido) async {
    final corpo = jsonDecode(await pedido.readAsString());
    if (corpo is! Map<String, Object?>) {
      throw const FormatException('O corpo precisa ser um objeto');
    }
    final reserva = PedidoDeReserva.doJson(corpo);
    final problemas = reserva.problemas; // a mesma regra do aplicativo
    if (problemas.isNotEmpty) return _json(422, {'problemas': problemas});

    final id = _proximo++;
    _reservas[id] = reserva;
    return _json(201, {'id': id, ...reserva.paraJson()});
  }
}

Response _json(int codigo, Object corpo) => Response(
  codigo,
  body: jsonEncode(corpo),
  headers: {'content-type': 'application/json; charset=utf-8'},
);

/// Fica em volta de todas as rotas.
Middleware get _errosEmJson =>
    (seguinte) => (pedido) async {
      try {
        return await seguinte(pedido);
      } on FormatException catch (e) {
        return _json(400, {'erro': e.message});
      } catch (e, pilha) {
        print('Erro em ${pedido.requestedUri.path}: $e\n$pilha');
        return _json(500, {'erro': 'Falha nossa. Tente de novo.'});
      }
    };
```

- O **`Pipeline`** empilha camadas em volta das rotas. Cada camada é um *middleware*: algo que acontece antes e depois de todo pedido.
- O **`<id|[0-9]+>`** só aceita números. Com letras, o endereço não existe.
- Quem está de fora recebe "Falha nossa". O **detalhe** vai para o registro do servidor, e não para a resposta: ele conta demais sobre o que há por dentro.

Agora, ligar e conversar com ele. O programa abaixo é o servidor e o cliente ao mesmo tempo, só para a demonstração:

```dart
import 'dart:convert';
import 'dart:io';

import 'package:http/http.dart' as http;
import 'package:shelf/shelf_io.dart' as shelf_io;

import 'api.dart';

Future<void> main() async {
  final servidor = await shelf_io.serve(
    Api().tratador,
    InternetAddress.loopbackIPv4, // só este computador
    0, // qualquer porta livre
  );
  final base = Uri.parse('http://${servidor.address.host}:${servidor.port}');

  Future<void> reservar(Object corpo) async {
    final r = await http.post(base.resolve('/reservas'), body: jsonEncode(corpo));
    print('${r.statusCode}  ${r.body}');
  }

  await reservar({'leitor': 'Lia', 'livros': [7, 12]});
  await reservar({'leitor': 'Beto', 'livros': [1, 2, 3, 3]});
  await reservar({'leitor': 'Ana'});
  final r = await http.get(base.resolve('/reservas/1'));
  print('${r.statusCode}  ${r.body}');

  await servidor.close();
}
```

```text
201  {"id":1,"leitor":"Lia","livros":[7,12]}
422  {"problemas":["São no máximo 3 livros por pessoa","Há um livro repetido"]}
400  {"erro":"Pedido sem leitor ou sem livros"}
200  {"leitor":"Lia","livros":[7,12]}
```

O `422` quer dizer "entendi o pedido, e ele fere uma regra". O `400` quer dizer "não entendi".

## Pôr no ar

O Dart gera um **arquivo único**, já em código de máquina. O servidor de destino não precisa ter o Dart:

```bash
dart compile exe bin/servidor.dart -o servidor
./servidor
```

De um Mac ou de um Windows, dá para gerar o arquivo do Linux, que é o sistema da maioria dos servidores:

```bash
dart compile exe bin/servidor.dart --target-os=linux --target-arch=x64 -o servidor
```

Quem usa contêiner aproveita a imagem oficial. Ela traz uma pasta `/runtime` com o mínimo que o programa pede do sistema, e o contêiner final leva quase só o seu arquivo:

```dockerfile
FROM dart:stable AS montagem
WORKDIR /app
COPY pubspec.* ./
RUN dart pub get
COPY . .
RUN dart compile exe bin/servidor.dart -o bin/servidor

FROM scratch
COPY --from=montagem /runtime/ /
COPY --from=montagem /app/bin/servidor /app/bin/
EXPOSE 8080
CMD ["/app/bin/servidor"]
```

No programa publicado, a porta vem de fora e o endereço é `InternetAddress.anyIPv4`, para aceitar conexões de outras máquinas:

```dart bin/servidor.dart
import 'dart:io';

import 'package:shelf/shelf.dart';
import 'package:shelf/shelf_io.dart' as shelf_io;

import 'api.dart';

Future<void> main() async {
  final porta = int.parse(Platform.environment['PORT'] ?? '8080');
  final tratador = const Pipeline()
      .addMiddleware(logRequests()) // uma linha por pedido
      .addHandler(Api().tratador);
  await shelf_io.serve(tratador, InternetAddress.anyIPv4, porta);
  print('No ar na porta $porta');
}
```

Se algum pacote traz código nativo junto, o `dart compile exe` recusa. Nesse caso o comando é `dart build cli`, e a entrega é a pasta `bundle` inteira.

## Montar tudo ou receber pronto

A página oficial de servidores do Dart compara estas opções:

| Opção | O que é | Para quem |
| --- | --- | --- |
| **Shelf** | a peça básica, só rotas e camadas | quem quer montar do seu jeito |
| **Dart Frog** | uma camada fina sobre o Shelf, com rotas por arquivo | APIs pequenas e médias |
| **Relic** | servidor web e de WebSocket com tipos mais fortes | quem quer desempenho e tipos |
| **Serverpod** | banco, login, arquivos e geração de código | o servidor completo de um aplicativo Flutter |
| **Cloud Functions for Firebase** | funções soltas, sem cuidar de máquina | quem já usa [Firebase](/conceitos/firebase-no-flutter) |

## O que pesa contra

- **Menos pacotes.** Para banco, fila, pagamento e nota fiscal, outras linguagens têm mais opções testadas.
- **Menos gente.** Achar quem já manteve um servidor em Dart é mais difícil.
- **O servidor é outro ofício.** A linguagem ser a mesma não ensina banco de dados, cópia de segurança nem plantão.

> [!sim] Quando usar
>
> Times de Flutter que precisam de um servidor pequeno ou médio, de um intermediário que guarde as chaves, ou de regras iguais nas duas pontas.

> [!nao] Quando não usar
>
> Quando a empresa já tem um servidor bom em outra linguagem. Trocar a peça que funciona só para igualar o idioma não paga a conta.

> [!atencao] Resumindo
>
> O Dart joga nas duas pontas. O que se ganha é a regra escrita uma vez só; o servidor continua sendo quem dá a palavra final.
