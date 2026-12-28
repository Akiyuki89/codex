> [!definicao]
>
> O **tempo de abertura** vai do toque no ícone até a primeira tela que serve para alguma coisa. Uma parte é do sistema e do motor do Flutter. A outra é nossa: tudo o que o `main` faz antes de chamar o `runApp`. É nessa segunda parte que os segundos costumam se esconder.

> [!analogia] A visita que chega antes do jantar
>
> A campainha toca e o jantar ainda está no forno. Você pode deixar a visita **na calçada** até a mesa ficar posta, com vela e sobremesa. Ou pode abrir a porta, oferecer o sofá e um copo de água, e terminar o jantar **com ela dentro**. O jantar sai na mesma hora nos dois casos. Só no primeiro alguém desiste e vai embora.

```animacao
visita-na-calcada-fl
```

## O caminho até a primeira tela

**Do toque ao conteúdo**

```fluxo
Toque no ícone: o sistema cria o processo do aplicativo
Tela de abertura nativa: aparece antes de qualquer linha de Dart
Motor do Flutter: é carregado e chama o main
O nosso main: tudo o que vem antes do runApp
Primeiro quadro: a tela de abertura sai de cena
Conteúdo: a tela passa a servir para algo
```

A **tela de abertura** (*splash*) é uma figura que o próprio sistema mostra. Ela fica lá até o Flutter desenhar o **primeiro quadro**. Se o `main` esperar três segundos, ela fica três segundos.

E nem toda abertura é igual:

| Abertura | O que já estava pronto | Lenta, para o Google Play |
| --- | --- | --- |
| **Fria** | Nada. O processo é criado do zero | 5 segundos ou mais |
| **Morna** | Uma parte. A tela é refeita | 2 segundos ou mais |
| **Quente** | Quase tudo. Ele só volta para a frente | 1 segundo ou mais |

Essas marcas são o ponto em que o painel do Google Play conta a abertura como **lenta**. São um limite para se envergonhar, e não uma meta. Trabalhe com a abertura **fria**, a pior das três.

## A fila no main

Este é o `main` do Sebinho antes da reforma. Cada linha parece inocente. Os tempos são inventados, para enxergarmos o efeito da ordem:

```dart servicos.dart
class Livro {
  const Livro(this.titulo);
  final String titulo;
}

Future<T> _leva<T>(int ms, T valor) =>
    Future.delayed(Duration(milliseconds: ms), () => valor);

Future<String> lerTema() => _leva(40, 'claro');
Future<String?> lerSessao() => _leva(60, 'ana');
Future<void> abrirBanco() => _leva(180, null);
Future<void> ligarEstatisticas() => _leva(250, null);
Future<List<Livro>> novidadesGuardadas() =>
    _leva(30, const [Livro('Dom Casmurro')]);
Future<List<Livro>> novidadesDaInternet() =>
    _leva(900, const [Livro('Dom Casmurro'), Livro('O Quinze')]);
```

```dart antes.dart
import 'package:material_ui/material_ui.dart';

import 'servicos.dart';

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();
  await lerTema();
  await lerSessao();
  await abrirBanco();
  await ligarEstatisticas();
  final novidades = await novidadesDaInternet();
  runApp(
    MaterialApp(
      home: ListView(children: [for (final l in novidades) Text(l.titulo)]),
    ),
  );
}
```

São cinco esperas **em fila**, e a última depende da internet. Quem abre o aplicativo no metrô vê a tela de abertura até o tempo limite estourar.

## Três perguntas para cada linha

1. **A primeira tela não desenha sem isso?** O tema e a sessão ficam: sem eles, a tela nasceria com a cor errada ou no lugar errado. O resto sai da frente do `runApp`.
2. **Uma depende da outra?** Se não, correm juntas. O `.wait` espera a mais demorada, em vez da soma. Veja [Vários Futures ao mesmo tempo](/conceitos/varios-futures-ao-mesmo-tempo-em-dart).
3. **Existe uma versão guardada?** Novidades de ontem são melhores que uma tela vazia.

```dart depois.dart
import 'dart:async';

import 'package:material_ui/material_ui.dart';

import 'servicos.dart';

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();
  await (lerTema(), lerSessao()).wait;
  runApp(MaterialApp(home: TelaDeNovidades(novidades: carregarNovidades())));

  // Só depois que a primeira tela já apareceu.
  WidgetsBinding.instance.addPostFrameCallback(
    (_) => unawaited(ligarEstatisticas()),
  );
}

/// Primeiro o que ficou guardado, depois o que veio da internet.
Stream<List<Livro>> carregarNovidades() async* {
  await abrirBanco();
  yield await novidadesGuardadas();
  try {
    yield await novidadesDaInternet();
  } on Exception {
    // Sem internet, ficam as guardadas.
  }
}

class TelaDeNovidades extends StatelessWidget {
  const TelaDeNovidades({super.key, required this.novidades});

  final Stream<List<Livro>> novidades;

  @override
  Widget build(BuildContext context) => Scaffold(
    appBar: AppBar(title: const Text('Sebinho')),
    body: StreamBuilder(
      stream: novidades,
      builder: (context, foto) => switch (foto.data) {
        null => const Center(child: CircularProgressIndicator()),
        final livros => ListView(
          children: [for (final l in livros) Text(l.titulo)],
        ),
      },
    ),
  );
}
```

O teste do Flutter tem um relógio que ele mesmo adianta. Com ele, chamamos os dois `main` e anotamos quando cada coisa aparece:

```text
antes: primeira tela 1430 ms, algum livro 1430 ms, novidade de hoje 1430 ms
depois: primeira tela 60 ms, algum livro 270 ms, novidade de hoje 1170 ms
```

A novidade de hoje depende da internet nos dois, e chega só um pouco mais cedo. O que mudou de verdade foi a espera **antes** dela.

Uma exceção à pergunta 1: o serviço que registra falhas costuma ligar **cedo**. Se ele ficar para depois, os erros da própria abertura não são registrados. Meça quanto ele custa antes de decidir. O assunto está em [Relatório de falhas](/conceitos/relatorio-de-falhas-em-producao-no-flutter).

## Medir de verdade

Com o celular ligado ao computador:

```bash
flutter run --profile --trace-startup
```

O comando abre o aplicativo, espera o primeiro quadro, grava o arquivo `build/start_up_info.json` e termina. As linhas úteis dele:

| Campo | O que conta |
| --- | --- |
| `timeToFrameworkInitMicros` | Do motor ligado até o Flutter estar pronto para o nosso código |
| `timeAfterFrameworkInitMicros` | Daí até o primeiro quadro: é a **nossa** parte |
| `timeToFirstFrameMicros` | O total até o primeiro quadro ser montado |
| `timeToFirstFrameRasterizedMicros` | O total até ele ser pintado |

Os valores estão em microssegundos: divida por mil para ter milissegundos. Para uma abertura fria, feche o aplicativo antes de medir. Meça cinco vezes e fique com o valor do meio.

O número não inclui o tempo que o sistema leva até ligar o motor. No Android, o **Logcat** (a janela de mensagens do sistema) mostra a linha `Displayed`, com o tempo visto por ele. No iPhone, o painel **Launch Time** do Xcode Organizer mostra a abertura nos aparelhos dos clientes.

## Quando segurar a tela de abertura

Às vezes, uma espera curta é melhor que uma tela que pisca. É o caso de decidir entre a tela de entrada e a tela inicial. Há como desenhar por trás e só mostrar quando estiver decidido:

```dart
import 'package:material_ui/material_ui.dart';

import 'servicos.dart';

Future<void> main() async {
  final flutter = WidgetsFlutterBinding.ensureInitialized();
  flutter.deferFirstFrame(); // a tela de abertura continua
  try {
    final sessao = await lerSessao().timeout(const Duration(seconds: 1));
    runApp(MaterialApp(home: Text(sessao == null ? 'Entrar' : 'Olá')));
  } on Exception {
    runApp(const MaterialApp(home: Text('Entrar')));
  } finally {
    flutter.allowFirstFrame(); // agora pode mostrar
  }
}
```

> [!sim] Sempre com `finally` e com tempo limite
>
> Se o `allowFirstFrame` não for chamado, o aplicativo fica preso na tela de abertura para sempre. Quem usa vê um aplicativo quebrado, e nenhum erro aparece no registro.

## O que mais pesa

- **Tela inicial enorme.** Uma lista que monta trezentos itens de uma vez atrasa o primeiro quadro. Veja [Listas longas](/conceitos/listas-longas-sem-travar-no-flutter).
- **JSON grande lido no `main`.** Leve para um [isolate](/conceitos/trabalho-pesado-em-isolates-no-flutter), depois do `runApp`.
- **Pacotes que se ligam sozinhos.** Alguns fazem trabalho nativo na abertura, mesmo sem uso. Retire um, meça, compare.
- **Cor diferente entre a abertura e a tela.** Não custa tempo, mas parece que custa: o clarão branco chama a atenção. Use a mesma cor de fundo nas duas.
