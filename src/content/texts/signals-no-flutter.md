> [!definicao]
>
> Um **signal** (sinal) é um valor que **percebe quem o lê**. Você não se inscreve: basta usar `preco.value` dentro de uma fórmula ou de um widget, e a ligação está feita. Quando o valor muda, só quem o leu se refaz. No Flutter, a biblioteca é a **`signals_flutter`**. A ideia é a mesma dos [signals do Angular](/conceitos/signals-no-angular), na web.

> [!analogia] A planilha que se recalcula
>
> Na **planilha**, você escreve em A1 e B1, e em C1 põe `=A1*B1`. Ninguém avisa C1 quando A1 muda. A planilha **viu** que a fórmula usa A1 e recalcula. As outras mil células nem piscam. Um signal é a célula em que você digita. Um `computed` é a célula com fórmula. E o gráfico ao lado é a sua tela.

```animacao
planilha-que-recalcula-fl
```

## As três peças

```bash
flutter pub add signals_flutter
```

```dart multa.dart
import 'package:signals_flutter/signals_flutter.dart';

final diasDeAtraso = signal(0);
final livros = signal(1);

final multaEmCentavos = computed(() => diasDeAtraso.value * livros.value * 50);
```

- **`signal`**: o valor que você troca, com `diasDeAtraso.value = 3`.
- **`computed`**: o valor calculado. Só se lê.
- **`effect`**: um código que roda de novo quando muda algo que ele leu.

Contamos as contas:

```text
Ninguém leu:              0 contas
Lido duas vezes:          1 conta, multa 100
Duas trocas separadas:    2 avisos
Duas trocas em um batch:  1 aviso, multa 50
Trocar 1 por 1:           0 avisos
```

- A fórmula é **preguiçosa**: sem leitor, não calcula. E guarda o resultado entre leituras.
- **`batch`** agrupa as trocas, e quem ouve vê só o resultado final.
- Valor igual ao anterior não avisa ninguém.

## Na tela

```dart tela.dart
import 'package:material_ui/material_ui.dart';
import 'package:signals_flutter/signals_flutter.dart';

import 'multa.dart';

class TelaDaMulta extends StatelessWidget {
  const TelaDaMulta({super.key});

  @override
  Widget build(BuildContext context) {
    return Column(
      children: [
        const Text('Multa por atraso'),
        SignalBuilder(
          builder: (context) => Text(
            'R\$ ${(multaEmCentavos.value / 100).toStringAsFixed(2)}',
          ),
        ),
        TextButton(
          onPressed: () => diasDeAtraso.value++,
          child: const Text('Mais um dia'),
        ),
      ],
    );
  }
}
```

O **`SignalBuilder`** observa os signals lidos dentro do `builder` e se refaz quando um deles muda. O título e o botão ficam parados. Para o widget inteiro, troque `StatelessWidget` por **`SignalWidget`**. Para um aviso ou uma navegação, há o **`SignalEffect`**.

A leitura precisa acontecer **durante** o `builder`. Ler dentro de um `onPressed` ou depois de um `await` não cria ligação, e nem deveria.

## A ligação muda com o caminho

As ligações são refeitas a cada execução. Neste `computed`, o apelido só importa se estiver ligado:

```dart nome.dart
import 'package:signals_flutter/signals_flutter.dart';

final nome = signal('Ana Souza');
final apelido = signal('Aninha');
final usarApelido = signal(false);

final exibido = computed(() => usarApelido.value ? apelido.value : nome.value);
```

```text
Apelido desligado, apelido mudou: 0 avisos
Apelido ligado, apelido mudou:    1 aviso
```

Com [ChangeNotifier](/conceitos/changenotifier-e-listenablebuilder-no-flutter), essa economia seria um `if` seu. Aqui ela vem da leitura: o que não foi lido não conta.

## Listas

A mesma armadilha de sempre: `reservas.value.add('Iracema')` muda por dentro e não avisa. Troque a lista inteira, ou use o **`listSignal`**, uma lista que avisa a cada `add`:

```text
signal comum: 0 avisos
listSignal:   1 aviso
```

## Onde guardar

Os exemplos usam variáveis soltas por brevidade. Em um aplicativo, isso é estado **global**: um teste deixa sujeira para o outro, e ninguém sabe quem muda o quê. Ponha os signals em uma classe, exponha só a leitura e deixe a mudança nos métodos:

```dart cesta.dart
import 'package:signals_flutter/signals_flutter.dart';

class Cesta {
  final _titulos = signal<List<String>>(const []);

  late final ReadonlySignal<List<String>> titulos = _titulos.readonly();
  late final cheia = computed(() => _titulos.value.length >= 3);

  void incluir(String titulo) {
    if (cheia.value) return;
    _titulos.value = [..._titulos.value, titulo];
  }

  void dispose() {
    cheia.dispose();
    _titulos.dispose();
  }
}
```

Para levar a classe até as telas, use o que o projeto já tem, como o [Provider](/conceitos/provider-no-flutter). O pacote traz também um `SignalProvider`, para um signal só.

## Vale adotar?

A favor: pouca cerimônia, e só o necessário se refaz sem você pedir. Contra: a comunidade é menor, há menos regra pronta para telas grandes, e a biblioteca muda depressa. A versão 7 trocou a forma recomendada de ler na tela: **`Watch` e `.watch(context)` ficaram obsoletos**, e boa parte dos tutoriais ainda os usa.

> [!atencao] Efeito não é para calcular
>
> Se um `effect` lê um signal e escreve em outro, quase sempre era um `computed`. Além de mais simples, a fórmula não corre o risco de se chamar em círculos.
