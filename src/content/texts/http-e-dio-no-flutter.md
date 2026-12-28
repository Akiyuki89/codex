> [!definicao]
>
> Para falar com um servidor, o aplicativo manda um **pedido HTTP** (_request_) e recebe uma **resposta** (_response_). Em Flutter, dois pacotes fazem isso. O **`http`** é pequeno, da própria equipe do Dart. O **Dio** é da comunidade e vem com ajudantes: tempo limite, cancelamento, progresso, regras para todos os pedidos.

> [!analogia] Telefonar ou ter um secretário
>
> Você pode **telefonar** para a loja. Disca, fala, ouve a resposta e decide o que fazer com ela. Se a atendente diz “não temos”, a ligação foi um sucesso, e a notícia é ruim: cabe a você perceber. Ou pode ter um **secretário**. Ele liga, espera só o tempo combinado, anota tudo e, se a resposta for ruim, entra na sua sala avisando. Telefonar custa menos. O secretário compensa quando as ligações são muitas.

```animacao
telefone-ou-secretario-fl
```


## Com o http

```bash
flutter pub add http
```

```dart com_http.dart
import 'dart:convert';

import 'package:http/http.dart' as http;

class Acervo {
  Acervo(this._cliente, this._base);

  final http.Client _cliente;
  final Uri _base;

  Future<String> titulo(int id) async {
    final resposta = await _cliente.get(_base.resolve('/livros/$id'));
    if (resposta.statusCode != 200) {
      throw Exception('O servidor respondeu ${resposta.statusCode}');
    }
    final dados = jsonDecode(resposta.body) as Map<String, dynamic>;
    return dados['titulo'] as String;
  }

  Future<int> reservar(int livro) async {
    final resposta = await _cliente.post(
      _base.resolve('/reservas'),
      headers: {'Content-Type': 'application/json'},
      body: jsonEncode({'livro': livro}),
    );
    if (resposta.statusCode != 201) {
      throw Exception('O servidor respondeu ${resposta.statusCode}');
    }
    final dados = jsonDecode(resposta.body) as Map<String, dynamic>;
    return dados['reserva'] as int;
  }
}
```

- **`as http`** dá um apelido ao pacote. Suas funções têm nomes comuns demais, como `get`.
- **`get`** pede; **`post`** manda algo novo. O corpo viaja como texto em [JSON](/conceitos/json-e-geracao-de-codigo-no-flutter), e o cabeçalho `Content-Type` avisa disso.
- **`statusCode`** é o número da resposta: 200 é “aqui está”, 201 é “criado”, 404 é “não existe”.

Rodando contra um servidor de teste no próprio computador:

```text
titulo(7)   -> Mar Morto
reservar(7) -> reserva 31
titulo(99)  -> Exception: O servidor respondeu 404
```

O último caso só virou erro porque o código **conferiu**. Sem o `if`, o `jsonDecode` leria o aviso do servidor como se fosse um livro.

## O mesmo com o Dio

```dart com_dio.dart
import 'package:dio/dio.dart';

class Acervo {
  Acervo(String base)
    : _dio = Dio(
        BaseOptions(
          baseUrl: base,
          connectTimeout: const Duration(seconds: 5),
          receiveTimeout: const Duration(seconds: 10),
        ),
      );

  final Dio _dio;

  Future<String> titulo(int id) async {
    final resposta = await _dio.get<Map<String, dynamic>>('/livros/$id');
    return resposta.data!['titulo'] as String;
  }

  Future<int> reservar(int livro) async {
    final resposta = await _dio.post<Map<String, dynamic>>(
      '/reservas',
      data: {'livro': livro},
    );
    return resposta.data!['reserva'] as int;
  }
}
```

Repare no que sumiu: o endereço completo, o `jsonEncode`, o `jsonDecode` e a conferência do número. O Dio entende que respostas fora da faixa 200 são ruins e lança uma **`DioException`**:

```text
titulo(7)   -> Mar Morto
reservar(7) -> reserva 31
titulo(99)  -> badResponse, número 404
```

## Qual escolher

| Você precisa de | `http` | Dio |
| --- | --- | --- |
| Alguns pedidos comuns | Basta | Sobra |
| Tempo limite | `.timeout(...)` à mão | Pronto, por etapa |
| Cancelar um pedido | `AbortableRequest` | `CancelToken` |
| Repetir quando falha | `RetryClient`, no próprio pacote | Pacote à parte ou um interceptador |
| Uma regra em todos os pedidos | Escreva um `Client` seu | [Interceptadores](/conceitos/interceptadores-no-flutter) |
| Barra de progresso no envio | À mão | `onSendProgress` |

Comece pelo `http`. Troque quando se pegar escrevendo, pela terceira vez, algo da coluna da direita.

## Um cliente só

A função solta `http.get(...)` abre uma conexão e a fecha no fim. Na internet, abrir custa caro: antes do primeiro byte útil, os dois lados combinam a conexão e a criptografia. Um **`http.Client`** guardado reaproveita a que já está aberta. O servidor de teste contou:

```text
5 pedidos com http.get:     5 conexões
5 pedidos com um só Client: 1 conexão
```

Crie o cliente uma vez, na abertura, e [entregue-o a quem precisa](/conceitos/injecao-de-dependencia-no-flutter). Com o Dio, vale igual: um `Dio` por servidor.

## Dados na consulta

O que vem depois do `?` no endereço precisa ser **codificado**. Um `&` no título do livro, colado à mão, parte o endereço em dois:

```dart
final errado = Uri.parse('https://sebinho.exemplo/livros?busca=Luz & Sombra');
final certo = Uri.https('sebinho.exemplo', '/livros', {
  'busca': 'Luz & Sombra',
});
print(errado.queryParameters);
print(certo.queryParameters);
print(certo);
```

```text
{busca: Luz ,  Sombra: }
{busca: Luz & Sombra}
https://sebinho.exemplo/livros?busca=Luz+%26+Sombra
```

No Dio, o parâmetro `queryParameters` faz o mesmo serviço.

## Funciona aqui e falha na loja

O projeto criado pelo Flutter já pede acesso à internet nas versões de **desenvolvimento**, porque o hot reload precisa dela. A versão **final** usa outro arquivo, e nele a linha não vem. O aplicativo publicado abre e nenhum pedido sai. Acrescente ao manifesto principal:

```xml android/app/src/main/AndroidManifest.xml
<manifest xmlns:android="http://schemas.android.com/apk/res/android">
    <uses-permission android:name="android.permission.INTERNET"/>
    ...
</manifest>
```

E use sempre `https://`. O Android e o iPhone recusam endereços sem criptografia **nas conexões que o próprio sistema abre**. O `http` e o Dio, do jeito que vêm, abrem as suas pelo Dart, e aí ninguém barra: um `http://` esquecido sai aberto, para quem estiver na mesma rede ler. Veja [HTTPS e certificate pinning](/conceitos/https-e-certificate-pinning-no-flutter).

> [!sim] Peça de dentro de um repositório
>
> A tela chama `acervo.titulo(7)` e não sabe se por trás há `http`, Dio ou banco. Trocar de pacote vira mexer em um arquivo.

> [!nao] Pedir dentro do build
>
> O `build` pode rodar dezenas de vezes, e cada uma seria um pedido novo. Peça no `initState` ou no [gerente de estado](/conceitos/comparar-as-opcoes-no-flutter).

> [!atencao] O emulador não é o seu computador
>
> Com o servidor rodando na sua máquina, `localhost` dentro do emulador Android é o **próprio emulador**. O computador atende em `10.0.2.2`. No simulador do iPhone, `localhost` funciona. Em um celular de verdade, use o endereço do computador na rede.
