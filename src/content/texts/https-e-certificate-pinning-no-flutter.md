> [!definicao]
>
> O **HTTPS** é o HTTP dentro de um túnel cifrado. Antes de abrir o túnel, o servidor mostra um **certificado**: um documento digital com o nome do site, assinado por uma autoridade que o aparelho já conhece. O **certificate pinning** ("fixar o certificado") vai além: o aplicativo só aceita **a chave que ele já esperava**, e recusa até certificados válidos.

> [!analogia] O técnico da luz
>
> Toca a campainha: é o técnico da companhia de luz. Você olha o **crachá**, vê o nome da empresa e abre. É o HTTPS, e basta para quase tudo. Agora imagine uma vila em que alguém conseguiu imprimir **crachás verdadeiros**, na gráfica da própria empresa. A avó fica tranquila: ela só abre para o seu Antônio, que conhece **de rosto**. No dia em que ele se aposenta sem avisar, porém, a avó fica sem luz.

```animacao
cracha-e-rosto-fl
```

## O que o HTTPS já faz

Três coisas, sem uma linha a mais no código:

- **Sigilo.** Quem está no mesmo Wi-Fi vê que há uma conversa, e não o que ela diz.
- **Integridade.** Se alguém mexer em um pedaço no caminho, a conexão cai.
- **Identidade.** O nome do certificado precisa ser o do endereço, e a assinatura precisa ser de uma **autoridade certificadora** da lista do aparelho.

O Android e o iPhone ainda bloqueiam o HTTP sem cifra nos componentes deles. **Só que o Dart não passa por eles**: os pedidos dos pacotes `http` e `dio` abrem a própria conexão, e a documentação do Flutter avisa que nenhuma dessas regras vale ali. Um `http://` esquecido no código **funciona**, aberto para todos. Procure por `http://` no projeto antes de publicar.

## O erro que desliga tudo

O servidor de testes tem um certificado feito em casa, e o Dart recusa. A primeira resposta que se acha na internet é esta:

```dart
import 'dart:io';

HttpClient clientePerigoso() =>
    HttpClient()..badCertificateCallback = (_, _, _) => true; // nunca
```

O nome da função diz: ela é chamada quando o certificado é **ruim**. Responder `true` aceita qualquer um, de qualquer pessoa, em qualquer endereço. A conversa continua cifrada, e do outro lado pode estar quem quiser.

Para o servidor de testes, ensine ao aplicativo **aquela** autoridade, e só na versão de desenvolvimento:

```dart
import 'dart:io';

import 'package:flutter/foundation.dart';
import 'package:flutter/services.dart';

Future<HttpClient> clienteDoSebinho() async {
  if (!kDebugMode) return HttpClient();
  final autoridade = await rootBundle.load('assets/dev/autoridade.pem');
  final contexto = SecurityContext(withTrustedRoots: true)
    ..setTrustedCertificatesBytes(autoridade.buffer.asUint8List());
  return HttpClient(context: contexto);
}
```

## Quando o crachá não basta

O pinning protege de um caso específico: alguém conseguiu fazer o aparelho confiar em uma autoridade que **não devia**. Pode ser um certificado emitido por engano, ou instalado no celular pela empresa ou por um golpista.

| Vale pensar | Não compensa |
| --- | --- |
| Banco, pagamento, saúde | Loja, notícias, a maioria dos aplicativos |
| Servidor seu, com equipe que cuida das chaves | Servidor de terceiros, que troca quando quer |
| Dá para obrigar a atualizar o aplicativo | Clientes ficam meses sem atualizar |

E saiba o que ele **não** faz: não segura o dono do aparelho. Com o celular modificado, dá para desligar a conferência por dentro.

## Fixar a chave, e não o certificado

O certificado vence e é trocado. E cada vez mais depressa: o prazo máximo vem caindo por decisão do setor, e será de **47 dias** a partir de 15 de março de 2029. Quem fixa o certificado inteiro quebra o aplicativo a cada renovação.

Dentro dele há uma **chave pública**, que pode continuar a mesma quando o certificado é renovado. É ela que se fixa. O **pino** é um resumo SHA-256 dessa chave. Para calculá-lo a partir do certificado:

```bash
openssl x509 -in sebinho.pem -pubkey -noout \
  | openssl pkey -pubin -outform der \
  | openssl dgst -sha256 -binary | base64
```

No Dart, precisamos do mesmo cálculo. O certificado é uma caixa com campos em ordem fixa, no formato **DER**. A função pula os cinco primeiros e resume o sexto, que é a chave:

```dart pino.dart
import 'dart:convert';
import 'dart:io';

import 'package:crypto/crypto.dart';

typedef Campo = ({int inicio, int conteudo, int fim});

/// Um campo DER: 1 byte de tipo, o tamanho e o conteúdo.
Campo _campo(List<int> der, int inicio) {
  var tamanho = der[inicio + 1];
  var conteudo = inicio + 2;
  if (tamanho >= 0x80) {
    // Tamanhos grandes: os 7 bits dizem quantos bytes vêm a seguir.
    final bytes = tamanho & 0x7f;
    tamanho = 0;
    for (var n = 0; n < bytes; n++) {
      tamanho = tamanho << 8 | der[conteudo++];
    }
  }
  return (inicio: inicio, conteudo: conteudo, fim: conteudo + tamanho);
}

String pinoDe(X509Certificate certificado) {
  final der = certificado.der;
  final miolo = _campo(der, _campo(der, 0).conteudo);
  var campo = _campo(der, miolo.conteudo);
  if (der[campo.inicio] == 0xA0) campo = _campo(der, campo.fim); // versão

  // série, assinatura, emissor, validade, dono e, por fim, a chave
  for (var n = 0; n < 5; n++) {
    campo = _campo(der, campo.fim);
  }
  final chave = der.sublist(campo.inicio, campo.fim);
  return base64.encode(sha256.convert(chave).bytes);
}
```

Agora, **onde** conferir. O jeito que parece óbvio, olhar o certificado da resposta, confere tarde demais: o pedido, com a senha dentro, já foi. O lugar certo é entre abrir a conexão e mandar o primeiro byte:

```dart cliente_com_pinos.dart
import 'dart:io';

import 'pino.dart';

HttpClient clienteComPinos(
  Map<String, Set<String>> pinos, {
  SecurityContext? contexto,
}) {
  final cliente = HttpClient(context: contexto);
  cliente.connectionFactory = (endereco, _, _) async {
    // Aqui o HTTPS normal já é conferido: nome, validade e autoridade.
    final tentativa = await SecureSocket.startConnect(
      endereco.host,
      endereco.port,
      context: contexto,
    );
    return ConnectionTask.fromSocket(
      tentativa.socket.then((canal) {
        final aceitos = pinos[endereco.host];
        if (aceitos == null) return canal; // endereço sem pino
        final certificado = canal.peerCertificate;
        if (certificado != null && aceitos.contains(pinoDe(certificado))) {
          return canal;
        }
        canal.destroy();
        throw HandshakeException('Chave inesperada em ${endereco.host}');
      }),
      tentativa.cancel,
    );
  };
  return cliente;
}
```

Para provar, criamos uma autoridade de teste e três certificados **válidos** para o mesmo endereço. O segundo é a renovação do primeiro, com a mesma chave. O terceiro tem outra chave. Cada servidor conta os pedidos que recebeu:

```text
certificado atual
  cliente comum: 200, 1 pedido no servidor
  com pinos: 200, 1 pedido no servidor
renovado, mesma chave
  cliente comum: 200, 1 pedido no servidor
  com pinos: 200, 1 pedido no servidor
válido, outra chave
  cliente comum: 200, 1 pedido no servidor
  com pinos: Chave inesperada em localhost, 0 pedidos no servidor
```

O último caso é a avó diante do crachá verdadeiro com o rosto errado. O cliente comum abriu. O nosso recusou **antes** de mandar qualquer coisa.

Para usar esse cliente com os pacotes de sempre:

```dart
import 'dart:io';

import 'package:dio/dio.dart';
import 'package:dio/io.dart';
import 'package:http/http.dart' as http;
import 'package:http/io_client.dart';

import 'cliente_com_pinos.dart';

const pinos = {
  'api.sebinho.exemplo': {
    'pino-da-chave-em-uso',
    'pino-da-chave-reserva', // guardada, ainda sem uso no servidor
  },
};

http.Client clienteHttp() => IOClient(clienteComPinos(pinos));

Dio clienteDio() => Dio()
  ..httpClientAdapter = IOHttpClientAdapter(
    createHttpClient: () => clienteComPinos(pinos),
  );

HttpClient clienteBase() => clienteComPinos(pinos);
```

## O dia em que o seu Antônio se aposenta

O maior risco do pinning é você mesmo. Trocou a chave do servidor sem avisar o aplicativo? **Todos** os aplicativos instalados param, e a correção leva dias para chegar a todos.

- **Duas chaves, sempre.** A reserva é criada agora, guardada em lugar seguro, e o pino dela já vai no aplicativo.
- **Renove com a mesma chave.** Muitas ferramentas criam uma chave nova a cada renovação. Descubra a opção que a mantém.
- **Saída de emergência.** Tenha como avisar "atualize o aplicativo" por um caminho sem pino.
- **Ensaio.** Troque a chave no ambiente de testes antes de precisar.

> [!sim] Nem tudo passa pelo Dart
>
> Mapa, vídeo, WebView e muitos pacotes nativos usam a rede do **sistema**. Para eles, o pino vai no `network_security_config.xml` do Android, dentro de `<pin-set>`, e no `NSPinnedDomains` do `Info.plist` no iPhone. O contrário também é verdade: esses arquivos não alcançam o `http` e o `dio`.

> [!nao] Na web, não há o que fixar
>
> No navegador, quem cuida da conexão é ele. Este código usa `dart:io`, que não existe lá.

> [!atencao] Antes do pinning
>
> Confira se não há `http://`, se ninguém devolve `true` no `badCertificateCallback` e se o token é curto e [bem guardado](/conceitos/dados-sensiveis-no-flutter). São problemas mais comuns, e o conserto é de graça.
