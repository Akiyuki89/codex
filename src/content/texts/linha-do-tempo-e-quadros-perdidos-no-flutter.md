> [!definicao]
>
> A **linha do tempo** é a gravação do que o aplicativo fez, com começo e fim de cada tarefa, em microssegundos. Quando a tela engasga, o quadro atrasado aparece em vermelho. Basta abri-lo e ler **quem ocupou o tempo**. Fica na aba **Performance** do [DevTools](/conceitos/flutter-devtools).

> [!analogia] O replay do lance
>
> A bola entrou ou não entrou? No estádio, ao vivo, cada um jura uma coisa. Então vem o **replay**: volta-se ao lance exato, em câmera lenta, e se avança quadro a quadro. Agora dá para ver qual pé tocou na bola, e em que instante. Ninguém revê os noventa minutos. Procura-se **o lance**, e a discussão acaba.

```animacao
replay-do-lance-fl
```

## Primeiro, a olho nu

O jeito rápido de ver o problema é o painel por cima do próprio aplicativo. Com `flutter run --profile`, tecle **`P`** (maiúsculo). Surgem dois gráficos, e cada barrinha é um quadro:

| Gráfico | Vermelho quer dizer |
| --- | --- |
| **De cima**: raster | A cena é cara de pintar |
| **De baixo**: UI | O Dart demorou |
| Os dois | Comece pelo de baixo |

As linhas brancas marcam passos de 16 ms. Role a lista, abra e feche a tela suspeita, e veja quando o vermelho aparece. Anote a ação: ela é o **lance**.

## Abrir o quadro

Na aba Performance, cada par de barras é um quadro. Clique em um vermelho e escolha **Timeline Events**. As etapas do Flutter têm nome:

| Bloco | O que é | Se ele domina o quadro |
| --- | --- | --- |
| `BUILD` | Os `build` que rodaram | [Reconstrução demais](/conceitos/reconstrucoes-desnecessarias-no-flutter), ou conta dentro do `build` |
| `LAYOUT` | Medir e posicionar | Lista sem [`builder`](/conceitos/listas-longas-sem-travar-no-flutter), `IntrinsicHeight` |
| `PAINT` | Anotar as ordens de pintura | [Área grande repintada à toa](/conceitos/const-divisao-de-widgets-e-repaintboundary-no-flutter) |
| `SEMANTICS` | Descrição para leitores de tela | Muitos itens com descrição própria |
| `FINALIZE TREE` | Descartar o que saiu | Tela enorme fechada de uma vez |
| Na thread de raster | A GPU trabalhando | [Camadas caras](/conceitos/opacidade-recortes-e-camadas-caras-no-flutter) |

Os blocos se empilham: o de baixo foi **chamado** pelo de cima. Um `BUILD` de 40 ms com um filho de 38 ms conta a história toda.

Se o quadro parou **antes** do `BUILD`, o culpado é código seu, que rodou em um toque ou na chegada de uma resposta. Esse não tem nome na linha do tempo, a não ser que você dê.

## Dar nome aos próprios trechos

O caso: ao tocar em “ordem alfabética”, a lista do Sebinho congela por um instante. O português tem acentos, e “Água” precisa ficar perto de “Agosto”. Por isso, cada título vira uma **chave** sem acento antes da comparação. Pusemos uma etiqueta em volta:

```dart ordem_antes.dart
import 'dart:developer';

typedef Livro = ({String titulo, String autor});

const _com = 'áàâãéêíóôõúçÁÀÂÃÉÊÍÓÔÕÚÇ';
const _sem = 'aaaaeeiooouc' 'aaaaeeiooouc';

String chave(String texto) {
  final s = StringBuffer();
  for (final letra in texto.split('')) {
    final i = _com.indexOf(letra);
    s.write(i < 0 ? letra.toLowerCase() : _sem[i]);
  }
  return s.toString();
}

List<Livro> ordenar(List<Livro> livros) => Timeline.timeSync(
  'ordenar acervo',
  () => [...livros]
    ..sort((a, b) => chave(a.titulo).compareTo(chave(b.titulo))),
  arguments: {'livros': '${livros.length}'},
);
```

**`Timeline.timeSync`** roda a função e anota começo e fim. O nome aparece como um bloco. Fora das ferramentas, o custo é quase nulo, e dá para deixar no código. Com um acervo de 5.000 livros, o bloco `ordenar acervo` mostrou **110 ms**.

A função parece razoável. O nome do bloco diz onde está o tempo, e a contagem diz por quê:

```text
livros: 5000
chaves calculadas: 147182
```

Para ordenar, cada livro é comparado muitas vezes, e a chave dele era refeita **em cada comparação**. O conserto é calcular uma vez, ordenar pelos pares e jogar as chaves fora:

```dart ordem_depois.dart
import 'dart:developer';

List<Livro> ordenarDepois(List<Livro> livros) =>
    Timeline.timeSync('ordenar acervo', () {
      final comChave = [for (final l in livros) (chave(l.titulo), l)]
        ..sort((a, b) => a.$1.compareTo(b.$1));
      return [for (final (_, l) in comChave) l];
    }, arguments: {'livros': '${livros.length}'});
```


| Versão | Chaves calculadas | Tempo do bloco |
| --- | --- | --- |
| Antes | Uma por comparação, dos dois lados | 110 ms |
| Depois | 5.000 | 30 ms |

Os tempos são a mediana de cinco rodadas, lidos do arquivo da linha do tempo, em um **computador com Linux** e com o Dart em modo de desenvolvimento. Um celular dará outros números. A proporção entre eles é o que interessa.

Trinta milissegundos ainda são quase dois quadros. O passo seguinte é guardar a chave junto do livro quando ele chega do servidor, ou [mandar a conta para outro isolate](/conceitos/trabalho-pesado-em-isolates-no-flutter). Um conserto por vez, com medida no meio.

## Trechos com await

O `timeSync` mede o que roda sem parar. Para algo que espera, como um pedido de rede, use o **`TimelineTask`**, que pode começar em um ponto e terminar em outro:

```dart
import 'dart:developer';

Future<T> medir<T>(String nome, Future<T> Function() tarefa) async {
  final marca = TimelineTask()..start(nome);
  try {
    return await tarefa();
  } finally {
    marca.finish();
  }
}

Future<void> main() async {
  final n = await medir('buscar reservas', () async => 3);
  print('$n reservas');
}
```

```text
3 reservas
```

O `finally` garante o fim mesmo quando dá erro. Uma marca que não termina vira um bloco sem fim na gravação.

## Ver mais detalhe, por pouco tempo

O botão **Enhance Tracing** acrescenta um bloco para cada peça montada, medida ou pintada. Ele se desliga a cada reinício. Para mantê-lo ligado enquanto persegue um problema, use as chaves equivalentes no `main`:

```dart
import 'package:flutter/foundation.dart';
import 'package:flutter/rendering.dart';
import 'package:flutter/widgets.dart';

void main() {
  if (!kReleaseMode) {
    debugProfileBuildsEnabledUserWidgets = true; // só as suas peças
    debugProfileLayoutsEnabled = true;
    debugProfilePaintsEnabled = true;
  }
  runApp(const SizedBox());
}
```

Cada bloco extra custa tempo. Serve para descobrir **quem**. O **quanto** se mede com tudo desligado.

> [!sim] Guarde a gravação
>
> O DevTools exporta o arquivo, e outra pessoa o abre sem ter o celular. Anexe o “antes” e o “depois” ao pedido de revisão. A conversa passa a ser sobre fatos.

> [!nao] Consertar o que está no topo da lista de suspeitos
>
> Todo mundo tem um palpite, e a linha do tempo o desmente toda semana. Abra o quadro vermelho antes de tocar no código.

> [!atencao] Na web, os nomes são os mesmos, em outra ferramenta
>
> A gravação sai na aba *Performance* do Chrome. Os seus blocos do `Timeline.timeSync` só aparecem lá se o aplicativo foi montado em profile.
