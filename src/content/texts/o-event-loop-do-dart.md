> [!definicao]
>
> O **event loop** (“laço de eventos”) é o atendente do Dart. Ele pega **uma tarefa** da fila, executa **até o fim** e pega a próxima. Toque na tela, resposta do servidor, temporizador, desenho do quadro: tudo passa por ele, **um de cada vez**.

> [!analogia] Um caixa só
>
> O mercadinho tem **um caixa** e duas filas: a comum e a **preferencial**. Ele atende um cliente até o fim. Entre um e outro, olha a preferencial: enquanto houver alguém ali, a comum espera. Se um cliente resolve pagar mil reais em moedas de cinco centavos, **a loja inteira** para.

```animacao
um-caixa-so-fl
```

## A ordem das coisas

```dart main.dart
import 'dart:async';

Future<void> main() async {
  print('1. agora');

  Timer.run(() => print('5. fila comum'));
  scheduleMicrotask(() => print('3. preferencial'));

  () async {
    print('2. async começa na hora');
    await null;
    print('4. depois do await');
  }();
}
```

```text
1. agora
2. async começa na hora
3. preferencial
4. depois do await
5. fila comum
```

- O que está escrito direto roda **primeiro**, inclusive o começo de uma função `async`, até o primeiro `await`.
- Depois vem a **fila preferencial**, a das *microtasks*. A continuação de um `await` que já está pronto entra aí.
- Por fim, a **fila comum**: temporizadores, toques, respostas da rede.

Você raramente vai chamar `scheduleMicrotask`. Conhecer a ordem serve para entender a saída, quando ela parecer fora de lugar.

## O cliente das moedas

Um relógio deveria bater a cada 10 milissegundos. Pusemos uma conta pesada no caminho:

```dart main.dart
import 'dart:async';

int contaPesada() {
  final relogio = Stopwatch()..start();
  var n = 0;
  while (relogio.elapsedMilliseconds < 300) {
    n++;
  }
  return n;
}

Future<void> main() async {
  var batidas = 0;
  final timer = Timer.periodic(const Duration(milliseconds: 10), (_) => batidas++);

  contaPesada();
  print('durante a conta: $batidas batidas');

  batidas = 0;
  await Future.delayed(const Duration(milliseconds: 300));
  print('durante a espera: ${batidas > 10 ? 'mais de dez' : batidas} batidas');
  timer.cancel();
}
```

```text
durante a conta: 0 batidas
durante a espera: mais de dez batidas
```

Os dois trechos duraram 300 milissegundos. Na **conta**, o caixa estava ocupado, e o relógio não bateu nenhuma vez. Na **espera**, o caixa estava livre.

Troque “relógio” por “quadro da tela” e você tem a causa mais comum de aplicativo travado.

## async não resolve conta pesada

```dart main.dart
import 'dart:async';

Future<int> somar() async {
  var total = 0;
  for (var i = 0; i < 100000000; i++) {
    total += i;
  }
  return total;
}

Future<void> main() async {
  Timer.run(() => print('toque na tela'));
  print('comecei');
  await somar();
  print('terminei');
}
```

```text
comecei
terminei
toque na tela
```

A função é `async`, e o toque **só foi atendido no fim**. A palavra `async` não põe ninguém em outro lugar. Ela só permite **esperar por algo de fora**. Conta é trabalho do próprio caixa.

| O que demora | Exemplo | Solução |
| --- | --- | --- |
| Algo de fora | Servidor, disco, banco | `await` |
| Uma conta do seu código | Ler um JSON enorme, tratar uma foto | [Isolate](/conceitos/isolates-em-dart) |

Na espera pela rede, quem trabalha é o sistema do celular. O caixa só é chamado quando a resposta chega.

## Quanto é muito?

Em uma tela de 60 quadros por segundo, há uns 16 milissegundos por quadro, e o próprio Flutter precisa de parte deles. Uma tarefa sua com mais de alguns milissegundos já merece atenção. Veja [os 16 milissegundos de cada quadro](/conceitos/os-16-milissegundos-de-cada-quadro-no-flutter).

> [!sim] Uma vantagem escondida
>
> Como só há um atendente, duas partes do seu código nunca mexem na mesma variável **no mesmo instante**. Muitos defeitos de outras linguagens nem existem aqui. Entre um `await` e outro, porém, a variável pode ter mudado.

> [!nao] Encher a fila preferencial
>
> Microtasks que criam microtasks não deixam a fila comum andar. A tela congela sem nenhuma conta pesada.

> [!atencao] Fatiar também é solução
>
> Um trabalho longo pode ser dividido em pedaços, com um `await Future.delayed(Duration.zero)` entre eles. O caixa atende outros clientes no intervalo. Demora um pouco mais no total, e a tela não trava. Na web, onde não há isolates, é o caminho.
