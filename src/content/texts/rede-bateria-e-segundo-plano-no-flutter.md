> [!definicao]
>
> Gastar **pouca bateria** é deixar o celular dormir. Os grandes gastadores são a tela, o rádio da internet, o GPS e o processador. O aplicativo não manda na tela, mas decide **quantas vezes acorda** os outros. Quem gasta bateria à toa é desinstalado, e a loja também repara.

> [!analogia] O motoboy do bairro
>
> Um restaurante manda o motoboy sair a cada pedido. Ele sobe a ladeira, entrega **uma** marmita, volta e sobe de novo. Quase toda a gasolina vai na ladeira. O restaurante ao lado espera dez minutos, junta as entregas da mesma rua e faz **uma viagem só**. As marmitas são as mesmas. A pizza de quem ligou com fome, essa sai na hora.

```animacao
motoboy-junta-entregas-fl
```

## O rádio demora a dormir

Para usar a rede móvel, o celular liga um rádio. Ele não desliga logo que o pedido termina: fica um tempo de prontidão, para o caso de vir outro. A documentação do Android dá um exemplo, de uma rede 3G típica:

| Mesmos dados, em um minuto | Rádio gastando |
| --- | --- |
| Três pedidos de 1 segundo, espalhados | O minuto inteiro |
| Um pedido de 3 segundos | 20 segundos |

Redes mais novas têm outros tempos, e a regra continua a mesma: **junte**.

## Juntar o que não tem pressa

O Sebinho avisa ao servidor quais livros a pessoa olhou. Isso alimenta as sugestões, e ninguém espera pela resposta. Era um pedido por livro. Agora há uma sacola, que sai cheia ou por tempo:

```dart sacola_de_avisos.dart
import 'dart:async';

typedef Enviar = Future<void> Function(List<String> avisos);

/// Junta avisos sem pressa e manda todos em um pedido só.
class SacolaDeAvisos {
  SacolaDeAvisos(
    this._enviar, {
    this.cheia = 20,
    this.espera = const Duration(seconds: 30),
  });

  final Enviar _enviar;
  final int cheia;
  final Duration espera;

  final _avisos = <String>[];
  Timer? _relogio;

  void juntar(String aviso) {
    _avisos.add(aviso);
    if (_avisos.length >= cheia) {
      unawaited(despachar());
    } else {
      _relogio ??= Timer(espera, despachar);
    }
  }

  Future<void> despachar() async {
    _relogio?.cancel();
    _relogio = null;
    if (_avisos.isEmpty) return;
    final viagem = List.of(_avisos);
    _avisos.clear();
    try {
      await _enviar(viagem);
    } on Exception {
      _avisos.insertAll(0, viagem); // vão na próxima
    }
  }
}
```

Uma pessoa que olha 45 livros, um a cada 2 segundos:

```dart
import 'package:fake_async/fake_async.dart';
import 'package:flutter_test/flutter_test.dart';

import 'sacola_de_avisos.dart';

void main() {
  test('45 livros olhados', () {
    fakeAsync((relogio) {
      final viagens = <int>[];
      final sacola = SacolaDeAvisos((avisos) async {
        viagens.add(avisos.length);
      });
      for (var livro = 1; livro <= 45; livro++) {
        sacola.juntar('olhou $livro');
        relogio.elapse(const Duration(seconds: 2));
      }
      relogio.elapse(const Duration(minutes: 1));
      print('${viagens.length} pedidos: $viagens');
    });
  });
}
```

```text
3 pedidos: [15, 15, 15]
```

O primeiro aviso abre a contagem de 30 segundos. Nesse ritmo, o relógio vence antes de a sacola encher. Aumentar os dois valores junta mais, e perde mais se o aplicativo for encerrado no meio. Para o que não pode sumir, a sacola precisa morar no banco: é a [fila de ações pendentes](/conceitos/fila-de-acoes-pendentes-no-flutter).

O pedido que a pessoa **está esperando** não entra na sacola. É a pizza.

## Parar quando ninguém está vendo

A tela de reservas pergunta ao servidor, a cada 10 segundos, se o livro chegou. O `Timer` não sabe que a pessoa trocou de aplicativo. Quem avisa é o **`AppLifecycleListener`**:

```dart vigia_da_reserva.dart
import 'dart:async';

import 'package:flutter/widgets.dart';

class VigiaDaReserva extends StatefulWidget {
  const VigiaDaReserva({super.key, required this.perguntar});

  final VoidCallback perguntar;

  @override
  State<VigiaDaReserva> createState() => _VigiaDaReservaState();
}

class _VigiaDaReservaState extends State<VigiaDaReserva> {
  late final AppLifecycleListener _ciclo;
  Timer? _relogio;

  @override
  void initState() {
    super.initState();
    _ciclo = AppLifecycleListener(onHide: _parar, onShow: _comecar);
    _comecar();
  }

  void _comecar() {
    _parar();
    widget.perguntar(); // quem volta quer saber agora
    _relogio = Timer.periodic(
      const Duration(seconds: 10),
      (_) => widget.perguntar(),
    );
  }

  void _parar() => _relogio?.cancel();

  @override
  void dispose() {
    _parar();
    _ciclo.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) => const Text('Esperando seu livro');
}
```

Um minuto na tela, dez minutos em outro aplicativo e a volta:

```text
um minuto na tela: 6 pedidos
dez minutos fora: 0 pedidos
ao voltar: 1 pedido
```

Com só o `Timer`, seriam 60 pedidos nesses dez minutos, se o sistema deixasse o aplicativo rodar. Muitas vezes ele congela o processo antes. Isso muda de aparelho para aparelho: não conte com ele, e pare por conta própria.

Perguntar de tempos em tempos já é o caminho caro. Se o servidor puder **avisar**, use uma [notificação push](/conceitos/notificacoes-push-com-firebase-no-flutter) ou, com a tela aberta, um [WebSocket](/conceitos/websocket-no-flutter).

## A animação que ninguém vê

O Flutter só desenha quando algo muda. Uma tela parada não custa quadro nenhum. Uma animação sem fim, ao contrário, pede um quadro novo a cada batida da tela, mesmo **escondida**.

O caso comum é uma tela com abas em um `IndexedStack`, que mantém todas vivas. A aba de trás tem um indicador girando:

```dart abas.dart
import 'package:material_ui/material_ui.dart';

class Abas extends StatelessWidget {
  const Abas({super.key, required this.atual, required this.abas});

  final int atual;
  final List<Widget> abas;

  @override
  Widget build(BuildContext context) => IndexedStack(
    index: atual,
    children: [
      for (final (i, aba) in abas.indexed)
        TickerMode(enabled: i == atual, child: aba),
    ],
  );
}
```

O **`TickerMode`** desliga o relógio das animações que estão abaixo dele. Contamos os quadros pedidos em um segundo, com a aba do indicador escondida:

```text
só IndexedStack: 60 quadros
com TickerMode : 0 quadros
```

Uma rota coberta por outra já recebe esse tratamento do Flutter. Para achar o que sobrou, ligue o **Performance overlay** e olhe a tela parada: se as barras andam, há alguém trabalhando.

## Fora da tela, quem manda é o sistema

Alguns trabalhos precisam acontecer com o aplicativo fechado, como sincronizar o catálogo de madrugada. Aí não se usa `Timer`. Entrega-se a tarefa ao sistema com **condições**, e ele junta as de todos os aplicativos:

| | Android | iPhone |
| --- | --- | --- |
| Quem agenda | WorkManager | BackgroundTasks |
| Repetição | No mínimo a cada 15 minutos | O sistema decide, sem promessa |
| Condições | Wi-Fi, carregando, bateria boa | Rede e carregador |
| Parado há muito tempo | Modo **Soneca**: rede só em janelas curtas | O sistema adia |

O passo a passo com o pacote `workmanager` está em [Tarefas em segundo plano](/conceitos/tarefas-em-segundo-plano-no-flutter). O raciocínio é sempre o mesmo: diga **o que** precisa e **em que condições**. Não diga a que horas.

> [!sim] Impedir o celular de dormir custa caro
>
> Um **wake lock** é um pedido para o processador ficar acordado com a tela apagada. O Google Play mede isso. Quando mais de 5% dos usos do aplicativo passam da conta, a loja pode mostrar menos o aplicativo. Muitos pacotes de áudio, localização e tarefas usam um wake lock por baixo: confira o seu.

## Uma lista para o fim do dia

- [ ] Nenhum `Timer.periodic` continua com o aplicativo escondido
- [ ] As respostas têm [cache](/conceitos/cache-de-rede-e-de-imagens-no-flutter): o que não mudou não é baixado de novo
- [ ] As tentativas repetidas esperam cada vez mais, em vez de insistir a cada segundo
- [ ] O GPS usa a precisão de que preciso, e desliga ao sair da tela
- [ ] As figuras vêm no [tamanho certo](/conceitos/imagens-no-tamanho-certo-no-flutter)
- [ ] Com a tela parada, nenhum quadro é desenhado
