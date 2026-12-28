> [!definicao]
>
> **Medir nos aparelhos dos usuários** é fazer o próprio aplicativo anotar como ele anda e mandar um resumo. É a única forma de ver o celular de cinco anos, com memória cheia e bateria no fim, que ninguém do time tem. O nome em inglês é *real user monitoring*, ou **RUM**.

> [!analogia] Os medidores de chuva
>
> A prefeitura tem um medidor de chuva no telhado, no centro. Ele marca garoa, e no mesmo dia um bairro **alaga**. Então espalham medidores pequenos pela cidade: escolas, postos de saúde, quintais. Cada um anota só **quantos milímetros**, sem saber quem mora ali. Olhando o mapa, dá para ver onde a água sobe. A média da cidade continuava parecendo garoa.

```animacao
medidores-de-chuva-fl
```

## O que os serviços já dão

Antes de escrever código, veja o que vem pronto, e principalmente o que **não** vem:

| Fonte | Mostra | Cuidado com o Flutter |
| --- | --- | --- |
| **Android vitals**, no Play Console | Falhas, travamentos, abertura, bateria | É do processo inteiro, sem dizer em qual tela |
| **Xcode Organizer** | Abertura, memória, bateria nos iPhones | Só de quem aceitou enviar dados à Apple |
| **Firebase Performance** | Abertura, pedidos de rede, trechos marcados por você | Não separa as telas do Flutter sozinho |
| **Sentry** e parecidos | Quadros lentos por trecho, junto dos erros | O tempo é o do Dart, sem a pintura |

A terceira linha surpreende. Para o Firebase, um aplicativo Flutter inteiro é **uma tela nativa só**. A documentação dele avisa que a medição automática de quadros por tela não é possível.

Por isso, os quadros por tela ficam por nossa conta. O Flutter ajuda bastante.

## Ouvir os quadros

A `addTimingsCallback` chama uma função nossa com os tempos dos quadros que passaram. Funciona em release. Para não gastar bateria, o Flutter entrega **em lotes**, cerca de um por segundo.

Guardar todos seria pesado e inútil. Basta contar quantos caíram em cada **faixa**:

```dart resumo_de_quadros.dart
import 'dart:ui';

/// Conta quadros por faixa de tempo. Ocupa sempre a mesma memória.
class ResumoDeQuadros {
  ResumoDeQuadros({required double quadrosPorSegundo})
    : _prazo = 1000 / quadrosPorSegundo;

  /// Limite de cada faixa, em milissegundos. A última não tem fim.
  static const faixas = [4, 8, 12, 16, 24, 33, 50, 100, 250, 700];

  final double _prazo;
  final _contagem = List.filled(faixas.length + 1, 0);
  int total = 0;
  int atrasados = 0;
  int congelados = 0;

  void anotar(FrameTiming quadro) {
    // As duas threads trabalham ao mesmo tempo: vale a mais lenta.
    final dart = quadro.buildDuration.inMicroseconds / 1000;
    final pintura = quadro.rasterDuration.inMicroseconds / 1000;
    final ms = dart > pintura ? dart : pintura;

    total++;
    if (ms > _prazo) atrasados++;
    if (ms > 700) congelados++;
    final faixa = faixas.indexWhere((limite) => ms <= limite);
    _contagem[faixa == -1 ? faixas.length : faixa]++;
  }

  /// Em que faixa está o quadro que [parte] dos outros não ultrapassam.
  String percentil(double parte) {
    var falta = (total * parte).ceil();
    for (final (i, n) in _contagem.indexed) {
      falta -= n;
      if (falta <= 0) {
        return i == faixas.length ? 'mais de 700 ms' : 'até ${faixas[i]} ms';
      }
    }
    return 'sem dados';
  }

  Map<String, Object> paraEnvio() => {
    'quadros': total,
    'atrasados': atrasados,
    'congelados': congelados,
    'faixas': _contagem,
  };
}
```

- O **prazo** depende da tela: 16,7 ms a 60 quadros por segundo, 8,3 ms a 120.
- **Congelado** é o quadro com mais de 700 ms. É a marca que o Android e o Firebase usam para "parece que travou".
- As faixas podem ser **somadas** no servidor, as de mil aparelhos de uma vez. Com percentis prontos isso não dá: a média de dois percentis não é percentil de nada.

Passamos por ele uma sessão **inventada**, de 600 quadros, com a tela a 60 por segundo:

```text
média: 10.4 ms
percentil 50: até 8 ms
percentil 95: até 50 ms
{quadros: 600, atrasados: 35, congelados: 2, faixas: [0, 540, 25, 0, 0, 0, 33, 0, 0, 0, 2]}
```

A média fica dentro do prazo. O percentil 95 e os dois congelados contam a verdade: essa pessoa viu o aplicativo travar.

## Separar por tela

Um número só para o aplicativo inteiro não diz onde mexer. Trocamos de resumo quando a tela muda, com um **observador** de navegação:

```dart vigia_de_quadros.dart
import 'package:flutter/scheduler.dart';
import 'package:flutter/widgets.dart';

import 'resumo_de_quadros.dart';

class VigiaDeQuadros extends NavigatorObserver {
  VigiaDeQuadros({required this.quadrosPorSegundo});

  final double quadrosPorSegundo;
  final porTela = <String, ResumoDeQuadros>{};
  String _tela = 'abertura';

  void ligar() => SchedulerBinding.instance.addTimingsCallback(receber);
  void desligar() => SchedulerBinding.instance.removeTimingsCallback(receber);

  @visibleForTesting
  void receber(List<FrameTiming> quadros) {
    final resumo = porTela.putIfAbsent(
      _tela,
      () => ResumoDeQuadros(quadrosPorSegundo: quadrosPorSegundo),
    );
    quadros.forEach(resumo.anotar);
  }

  void _agora(Route<dynamic>? rota) {
    // '/livro/42' viraria uma tela por livro: use o nome da rota.
    _tela = rota?.settings.name ?? 'sem nome';
  }

  @override
  void didPush(Route<dynamic> route, Route<dynamic>? previousRoute) =>
      _agora(route);

  @override
  void didPop(Route<dynamic> route, Route<dynamic>? previousRoute) =>
      _agora(previousRoute);

  @override
  void didReplace({Route<dynamic>? newRoute, Route<dynamic>? oldRoute}) =>
      _agora(newRoute);
}
```

Como os quadros chegam em lotes, os últimos de uma tela podem cair na conta da seguinte. Para achar a tela ruim entre dez, esse erro não atrapalha.

O teste navega entre duas telas e confere a separação:

```text
acervo: 0 atrasados de 120
livro: 15 atrasados de 60
```

## Ligar sem atrapalhar

```dart
import 'dart:math';

import 'package:flutter/foundation.dart';
import 'package:material_ui/material_ui.dart';

import 'vigia_de_quadros.dart';

void main() {
  WidgetsFlutterBinding.ensureInitialized();
  final tela = PlatformDispatcher.instance.views.first.display;
  final vigia = VigiaDeQuadros(quadrosPorSegundo: tela.refreshRate);

  // Uma sessão em cada vinte já mostra o desenho.
  if (kReleaseMode && Random().nextInt(20) == 0) vigia.ligar();

  runApp(
    MaterialApp(
      navigatorObservers: [vigia],
      home: const Text('Sebinho'),
    ),
  );
}
```

- **Amostra.** Medir 5% das sessões custa vinte vezes menos em envio e em servidor, e o retrato é parecido. Com poucos usuários, meça todos.
- **Envio junto.** Mande quando o aplicativo sair da frente, na mesma [sacola](/conceitos/rede-bateria-e-segundo-plano-no-flutter) dos outros avisos.
- **O que acompanha.** Versão do aplicativo, versão do sistema e modelo do aparelho. São os três filtros que levam ao culpado.
- **O que não vai.** Nome, e-mail, busca digitada, endereço da tela com o número do livro. E a [política de privacidade](/conceitos/privacidade-e-lgpd-no-aplicativo-no-flutter) precisa dizer que você mede.

## Quando a loja entra na conversa

O Google Play tem limites para alguns números do **Android vitals**. Quem passa pode aparecer menos nas buscas e ganhar um aviso na página do aplicativo:

| Medida | No total | Em um modelo de celular |
| --- | --- | --- |
| Falhas que a pessoa percebe | 1,09% | 8% |
| Travamentos (**ANR**) que ela percebe | 0,47% | 8% |

**ANR** quer dizer "o aplicativo não está respondendo". É aquela janela do Android que pergunta se você quer esperar ou fechar. A coluna da direita pega o caso do modelo **único** em que tudo quebra: o aviso aparece só para quem tem aquele celular.

A **bateria** e a **memória** entraram na mesma conta. Segurar o processador acordado além do normal já pesa. O uso de memória tem limites que mudam com a memória do aparelho, e pode afetar a visibilidade a partir de 15 de fevereiro de 2027.

> [!sim] Compare versões, e não dias
>
> O número sobe no fim de semana, quando mais gente usa. O que importa é a versão 1.8 contra a 1.7, nos mesmos modelos. Combine com a [liberação gradual](/conceitos/liberacao-gradual-e-volta-atras-no-flutter): 5% dos clientes já respondem se a versão nova piorou.

> [!atencao] Uma pergunta por mês
>
> Olhe a tela com mais quadros atrasados, no modelo de celular mais comum entre os lentos. Abra **essa** tela em um aparelho parecido, com o [DevTools](/conceitos/flutter-devtools). Conserte, publique e confira se o número caiu.
