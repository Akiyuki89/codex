> [!definicao]
>
> **Pacote** é código de outras pessoas que você traz para o projeto com uma linha no `pubspec.yaml`. **Dependência** é a relação que nasce ali: a partir desse dia, um problema dele é um problema seu.

> [!analogia] A melancia da feira
>
> Melancia não se escolhe pela casca bonita. Quem entende **vira** e procura a mancha amarela, sinal de que amadureceu no pé. **Bate** e escuta. **Pesa** na mão. E pergunta ao feirante de quando é. Leva um minuto. Quem pega a primeira da pilha descobre em casa, já com a visita na mesa.

```animacao
melancia-da-feira-fl
```

## O que se compra junto

- **Atualizações.** O Flutter muda várias vezes por ano. Se o pacote não acompanhar, ele segura você em uma versão velha.
- **Outros pacotes.** Cada um traz os dele. `dart pub deps` mostra a árvore inteira.
- **Permissões e tamanho.** Um plugin pode acrescentar linhas ao seu manifesto.
- **Uma licença**, com obrigações que valem para o seu aplicativo.
- **Confiança.** O código roda com as mesmas permissões que o seu. Veja [dependências seguras](/conceitos/dependencias-seguras-no-flutter).

## O minuto na feira

A página do pacote no pub.dev responde quase tudo:

| Pergunta | Onde olhar | Sinal ruim |
| --- | --- | --- |
| Está vivo? | Data da última versão, aba *Changelog* | Mais de um ano parado, sem dizer que está pronto |
| Quem cuida? | *Publisher*, com o selo de verificado | Conta sem nome, uma pessoa só para algo crítico |
| Roda onde preciso? | Plataformas, embaixo do nome | Falta a web, e você tem web |
| Está em dia? | Selos de Wasm e Swift Package Manager | Plugin de iOS preso ao CocoaPods |
| Posso usar? | *License* | Licença própria, ou `unknown` |
| Os defeitos são respondidos? | *Issues*, no repositório | Cem abertos, o mais novo sem resposta há meses |

A **licença** pega muita gente. O `flutter_blue_plus`, de Bluetooth, é ótimo e muito usado, mas tem licença própria, e o uso por empresas é pago. Está escrito na página. Quem não leu descobre com o produto pronto.

> **O que são os pontos.** O pub.dev dá até 160 *pub points*, por coisas que um programa consegue conferir: tem licença, tem documentação, passa no analisador, aceita as versões novas. É nota de **higiene**, e não de qualidade. As curtidas e os downloads medem fama, e os downloads incluem robôs de integração contínua.

## Um caso de verdade

O Sebinho precisa **receber** links que outros aplicativos compartilham. Há três candidatos. Em vez de abrir três páginas, perguntamos ao pub.dev, que tem uma API aberta:

```dart tool/pacotes.dart
import 'dart:convert';
import 'dart:io';

final _cliente = HttpClient();

Future<Map<String, Object?>> _ler(String caminho) async {
  final pedido = await _cliente.getUrl(Uri.https('pub.dev', '/api/packages/$caminho'));
  final resposta = await pedido.close();
  if (resposta.statusCode != 200) throw HttpException('$caminho: ${resposta.statusCode}');
  return jsonDecode(await resposta.transform(utf8.decoder).join()) as Map<String, Object?>;
}

Future<void> main(List<String> nomes) async {
  for (final nome in nomes) {
    final (pacote, nota) = await (_ler(nome), _ler('$nome/score')).wait;
    final ultima = pacote['latest']! as Map<String, Object?>;
    final selos = (nota['tags']! as List).cast<String>();
    final dias = DateTime.now().difference(DateTime.parse('${ultima['published']}')).inDays;

    print('$nome ${ultima['version']}');
    print('  dias desde a última versão: $dias');
    if (pacote['isDiscontinued'] == true) print('  ABANDONADO pelo autor');
    print('  pontos: ${nota['grantedPoints']} de ${nota['maxPoints']}');
    print('  downloads em 30 dias: ${nota['downloadCount30Days']}');
    print('  Swift Package Manager: ${selos.contains('is:swiftpm-plugin') ? 'sim' : 'não'}');
    print('  licença: ${selos.firstWhere((s) => s.startsWith('license:')).substring(8)}');
  }
  _cliente.close();
}
```

```bash
dart run tool/pacotes.dart receive_sharing_intent share_handler flutter_sharing_intent
```

O que ele respondeu em 28 de dezembro de 2026:

```text
receive_sharing_intent 1.9.0
  dias desde a última versão: 186
  pontos: 150 de 160
  downloads em 30 dias: 188967
  Swift Package Manager: sim
  licença: apache-2.0
share_handler 0.0.25
  dias desde a última versão: 516
  pontos: 150 de 160
  downloads em 30 dias: 122638
  Swift Package Manager: não
  licença: mit
flutter_sharing_intent 3.2.0
  dias desde a última versão: 1
  pontos: 160 de 160
  downloads em 30 dias: 18070
  Swift Package Manager: sim
  licença: apache-2.0
```

Nenhum ganha em tudo:

- O **share_handler** tem muitos downloads, mas está parado há mais de um ano e ainda depende do CocoaPods, cujo repositório virou somente leitura em dezembro de 2026.
- O **flutter_sharing_intent** é o mais novo e tem nota cheia. É também o menos usado, então menos gente já tropeçou nos defeitos dele.
- O **receive_sharing_intent** fica no meio: seis meses, muito uso, em dia com o iOS.

Para um aplicativo pequeno, ficamos com o `receive_sharing_intent`. A escolha importa menos do que o próximo passo, que a torna **reversível**.

## Deixe a porta aberta

Assim o pacote se espalha:

```dart antes.dart
// Em onze telas:
import 'package:receive_sharing_intent/receive_sharing_intent.dart';

ReceiveSharingIntent.instance.getMediaStream().listen((arquivos) {
  if (arquivos.first.type == SharedMediaType.url) abrir(arquivos.first.path);
});
```

O tipo `SharedMediaType` é do pacote. No dia da troca, onze telas mudam.

Assim ele fica em um lugar só. Primeiro, o que **o Sebinho** precisa, nas palavras dele:

```dart links_recebidos.dart
/// Endereços que outros aplicativos mandaram para o Sebinho.
abstract interface class LinksRecebidos {
  Stream<Uri> get chegando;
}
```

E um arquivo, o único que conhece o pacote:

```dart links_do_sistema.dart
import 'package:receive_sharing_intent/receive_sharing_intent.dart';

import 'links_recebidos.dart';

class LinksDoSistema implements LinksRecebidos {
  LinksDoSistema([ReceiveSharingIntent? pacote])
    : _pacote = pacote ?? ReceiveSharingIntent.instance;

  final ReceiveSharingIntent _pacote;

  @override
  Stream<Uri> get chegando async* {
    // O que abriu o aplicativo e, depois, o que chegar com ele aberto.
    yield* Stream.fromIterable(_links(await _pacote.getInitialMedia()));
    yield* _pacote.getMediaStream().expand(_links);
  }

  static Iterable<Uri> _links(List<SharedMediaFile> recebidos) => recebidos
      .where((r) => r.type == SharedMediaType.url)
      .map((r) => Uri.tryParse(r.path))
      .nonNulls;
}
```

O teste cobre a **tradução**, que é a parte sua. Ele vira também a rede da próxima troca: se o pacote novo passar nele, serve.

```dart
import 'package:flutter_test/flutter_test.dart';
import 'package:receive_sharing_intent/receive_sharing_intent.dart';

import 'links_do_sistema.dart';

class PacoteDeMentira extends Fake implements ReceiveSharingIntent {
  @override
  Future<List<SharedMediaFile>> getInitialMedia() async => [
    SharedMediaFile(path: 'https://exemplo.com.br/livro/42', type: SharedMediaType.url),
  ];

  @override
  Stream<List<SharedMediaFile>> getMediaStream() => Stream.value([
    SharedMediaFile(path: '/tmp/capa.jpg', type: SharedMediaType.image),
    SharedMediaFile(path: 'https://exemplo.com.br/livro/7', type: SharedMediaType.url),
  ]);
}

void main() {
  test('só links, na ordem em que chegaram', () async {
    await for (final link in LinksDoSistema(PacoteDeMentira()).chegando) {
      print(link);
    }
  });
}
```

```text
https://exemplo.com.br/livro/42
https://exemplo.com.br/livro/7
```

Isso não é para **todos**. Embrulhar o próprio Flutter, o `intl` ou o seu gerenciador de estado só cria trabalho. Embrulhe o que fala com o mundo de fora e tem concorrentes: compartilhamento, mapa, análise de uso, pagamento.

## Quando não instalar nada

O Sebinho precisava de um texto “há 3 dias”. Há pacotes para isso. Também há isto:

```dart
String haQuanto(DateTime antes, DateTime agora) => switch (agora.difference(antes)) {
  Duration(inMinutes: < 1) => 'agora',
  Duration(inHours: < 1, :final inMinutes) => 'há $inMinutes min',
  Duration(inDays: < 1, :final inHours) => 'há $inHours h',
  Duration(inDays: 1) => 'ontem',
  Duration(:final inDays) => 'há $inDays dias',
};

final agora = DateTime(2026, 12, 28, 15);
print(haQuanto(DateTime(2026, 12, 28, 14, 20), agora));
print(haQuanto(DateTime(2026, 12, 25, 9), agora));
```

```text
há 40 min
há 3 dias
```

A conta é: **quanto tempo leva escrever e testar**, contra **quanto custa acompanhar** um pacote por anos. Data em português, ícone, botão com sombra: escreva. Criptografia, banco, calendário com fuso: use o que muita gente já testou.

## Cuidar depois

```bash
flutter pub outdated           # o que envelheceu
flutter pub upgrade            # sobe dentro do que o pubspec permite
flutter pub upgrade --major-versions   # muda o pubspec também
dart pub deps --style=compact  # quem trouxe quem
```

Atualize **pouco e sempre**. Uma versão por semana é um passeio. Dois anos de uma vez é uma mudança de casa. E remova o que ninguém mais importa: cada linha a menos no `pubspec.yaml` é um pacote que nunca vai atrasar você.

> [!sim] Escolher com o critério escrito
>
> No pedido de revisão, três linhas: para que serve, quais eram as opções, por que este. Daqui a um ano, alguém vai perguntar.

> [!nao] Somar pontos e curtidas
>
> O mais curtido pode estar parado há um ano. O número não conta que o autor mudou de emprego.

> [!atencao] Leia o código de quem é pequeno
>
> Em um pacote de um arquivo, abra o arquivo. Em cinco minutos você sabe se confia nele, ou aprende a fazer sem ele.
