> [!definicao]
>
> Um **cliente de API com tipos** é uma classe em que cada endereço do servidor virou um **método**, com parâmetros e resposta tipados. Quem usa escreve `api.livro(7)` e recebe um `Livro`. Endereços, verbos e JSON ficam trancados lá dentro.

> [!analogia] O guia turístico
>
> Em um país de língua desconhecida, você pode decorar frases e torcer. Ou pode andar com um **guia**. Você diz, na sua língua: “queremos dois ingressos para o museu”. Ele sabe em qual balcão ir, qual formulário preencher e como ler o que está escrito no bilhete. Você nunca viu o formulário. E, se o museu mudar de endereço, só o guia precisa saber.

```animacao
guia-turistico-fl
```

## O problema das frases decoradas

Sem uma classe assim, pedaços como este se espalham por dez telas:

```dart
final r = await dio.get('/livros', queryParameters: {'pagina': 2, 'tema': tema});
final livros = (r.data['itens'] as List).map((j) => Livro.fromJson(j)).toList();
```

O servidor muda `itens` para `livros`, e você sai à caça. Um `'/livro'` sem o “s” só aparece quando alguém abre a tela.

## O Retrofit

O **Retrofit** é um [gerador de código](/conceitos/geracao-de-codigo-com-build-runner-no-flutter). Você descreve os métodos; ele escreve o miolo, usando o Dio.

```bash
flutter pub add dio retrofit json_annotation
flutter pub add --dev retrofit_generator json_serializable build_runner
```

Primeiro, os tipos que viajam:

```dart tipos.dart
import 'package:json_annotation/json_annotation.dart';

part 'tipos.g.dart';

@JsonSerializable(createToJson: false)
class Livro {
  const Livro({required this.id, required this.titulo});

  factory Livro.fromJson(Map<String, dynamic> json) => _$LivroFromJson(json);

  final int id;
  final String titulo;
}

@JsonSerializable(createFactory: false)
class NovaReserva {
  const NovaReserva({required this.livro, required this.retirarEm});

  final int livro;
  final String retirarEm;

  Map<String, dynamic> toJson() => _$NovaReservaToJson(this);
}

@JsonSerializable(genericArgumentFactories: true, createToJson: false)
class Pagina<T> {
  const Pagina({required this.itens, required this.total});

  factory Pagina.fromJson(
    Map<String, dynamic> json,
    T Function(Object? json) lerItem,
  ) => _$PaginaFromJson(json, lerItem);

  final List<T> itens;
  final int total;
}
```

`Livro` só **chega**, e por isso não tem `toJson`. `NovaReserva` só **sai**. E **`Pagina<T>`** serve para página de qualquer coisa: livros, reservas, avisos. O `T` é um [tipo que se preenche depois](/conceitos/generics-em-dart).

Agora, o cliente:

```dart api.dart
import 'package:dio/dio.dart';
import 'package:retrofit/retrofit.dart';

import 'tipos.dart';

part 'api.g.dart';

@RestApi()
abstract class ApiDoSebinho {
  factory ApiDoSebinho(Dio dio, {String? baseUrl}) = _ApiDoSebinho;

  @GET('/livros')
  Future<Pagina<Livro>> livros({
    @Query('pagina') int pagina = 1,
    @Query('tema') String? tema,
  });

  @GET('/livros/{id}')
  Future<Livro> livro(@Path() int id);

  @POST('/reservas')
  Future<void> reservar(@Body() NovaReserva reserva);

  @DELETE('/reservas/{id}')
  Future<void> cancelar(@Path() int id);
}
```

Leia as anotações como as instruções para o guia:

- **`@GET`, `@POST`, `@DELETE`**: o que fazer e em qual endereço.
- **`@Path`**: o valor entra **no meio** do endereço, no lugar do nome entre chaves.
- **`@Query`**: vai depois do `?`. Se for `null`, some.
- **`@Body`**: o objeto vira JSON e vai no corpo.

Rode `dart run build_runner build`, e a classe `_ApiDoSebinho` aparece em `api.g.dart`.

## Usar

```dart uso.dart
import 'dart:convert';
import 'dart:typed_data';

import 'package:dio/dio.dart';
import 'package:flutter_test/flutter_test.dart';

import 'api.dart';
import 'tipos.dart';

/// Faz o papel do servidor: anota o pedido e devolve uma resposta pronta.
class ServidorFalso implements HttpClientAdapter {
  final pedidos = <String>[];
  Object? resposta;

  @override
  Future<ResponseBody> fetch(
    RequestOptions pedido,
    Stream<Uint8List>? corpo,
    Future<void>? cancelar,
  ) async {
    pedidos.add('${pedido.method} ${pedido.uri} ${jsonEncode(pedido.data)}');
    return ResponseBody.fromString(
      jsonEncode(resposta),
      200,
      headers: {
        Headers.contentTypeHeader: [Headers.jsonContentType],
      },
    );
  }

  @override
  void close({bool force = false}) {}
}

void main() {
  test('monta os endereços e lê as respostas', () async {
    final servidor = ServidorFalso();
    final dio = Dio(BaseOptions(baseUrl: 'https://api.sebinho.exemplo'))
      ..httpClientAdapter = servidor;
    final api = ApiDoSebinho(dio);

    servidor.resposta = {
      'itens': [
        {'id': 7, 'titulo': 'Mar Morto'},
      ],
      'total': 41,
    };
    final pagina = await api.livros(pagina: 2, tema: 'mar');
    print('${pagina.itens.first.titulo}, 1 de ${pagina.total}');
    await api.livros();

    servidor.resposta = null;
    await api.reservar(const NovaReserva(livro: 7, retirarEm: '2027-01-05'));
    await api.cancelar(31);
    servidor.pedidos.forEach(print);
    expect(servidor.pedidos, hasLength(4));
  });
}
```

```text
Mar Morto, 1 de 41
GET https://api.sebinho.exemplo/livros?pagina=2&tema=mar null
GET https://api.sebinho.exemplo/livros?pagina=1 null
POST https://api.sebinho.exemplo/reservas {"livro":7,"retirarEm":"2027-01-05"}
DELETE https://api.sebinho.exemplo/reservas/31 null
```

O teste não usou a internet. O **`httpClientAdapter`** é a peça do Dio que de fato abre conexões, e aqui ela foi trocada por um servidor de mentira. Isso confere os endereços, que é onde os enganos moram.

## Por dentro do arquivo gerado

Vale abrir o `api.g.dart` uma vez. Nada ali é mágico: um mapa com os parâmetros, uma chamada ao Dio e o `fromJson`. Quando algo sai estranho, **ponha um ponto de parada nele**, como em qualquer código. Só não o edite: a próxima geração apaga as mudanças.

O Retrofit não trata erros. As exceções do Dio passam direto, e quem as traduz é o [repositório](/conceitos/repositorios-rede-banco-e-cache-no-flutter).

## Gerar até a descrição

Muitos servidores publicam um arquivo **OpenAPI**, que descreve todos os endereços e tipos. Há geradores que leem esse arquivo e escrevem os modelos **e** o cliente. Com cem endereços e uma equipe que mantém a descrição em dia, compensa. Com dez, o código gerado costuma ser maior e mais estranho que o seu.

| Situação | Caminho |
| --- | --- |
| Até uns dez endereços | Classe à mão, com `http` ou Dio |
| Dezenas, sem descrição pública | Retrofit |
| Dezenas, com OpenAPI confiável | Gerador a partir do OpenAPI |

> [!sim] Divida por assunto
>
> Com quarenta métodos, uma classe só cansa. Faça `ApiDeLivros`, `ApiDeReservas`, todas recebendo o **mesmo** Dio, com a mesma sessão e as mesmas regras.

> [!nao] Usar o tipo do servidor na tela
>
> `Livro` aqui é a forma como **o servidor** vê o livro. Se a tela depende dela, uma mudança de lá chega ao seu layout. Em aplicativos grandes, [converta para o seu modelo](/conceitos/mapear-dados-entre-camadas-no-flutter).

> [!atencao] Verde aqui, vermelho lá
>
> Os tipos garantem que o seu código concorda **consigo mesmo**. Eles não provam que o servidor manda o que você descreveu. Guarde respostas reais em arquivos e teste a leitura delas. Quando alguém mudar o servidor, troque o arquivo e veja o que quebra.
