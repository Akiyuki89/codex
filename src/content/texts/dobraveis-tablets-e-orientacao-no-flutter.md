> [!definicao]
>
> **Dobrável** é o celular que abre como um livro e muda de largura **na sua mão**. **Orientação** é em pé (*portrait*) ou deitado (*landscape*). Para o Flutter, tudo isso chega como uma coisa só: a janela mudou de tamanho. A novidade do dobrável é que pode haver uma **dobra** atravessando o conteúdo.

> [!analogia] A revista aberta
>
> Fechada, a revista mostra uma página. Aberta, **duas**, com a dobra no meio. O diagramador sabe: uma foto grande pode atravessar as duas páginas, mas ninguém põe o **rosto** ou uma **palavra** bem na dobra, porque some na costura. E ele não estica o texto de uma página até ocupar as duas. Põe um texto em cada.

```animacao
revista-aberta-fl
```

## Lista e detalhe

É o arranjo que melhor usa a largura. Estreito, uma parte por vez. Largo, as duas:

```dart livros.dart
import 'package:material_ui/material_ui.dart';

class Livros extends StatefulWidget {
  const Livros({super.key, required this.titulos});

  final List<String> titulos;

  @override
  State<Livros> createState() => _LivrosState();
}

class _LivrosState extends State<Livros> {
  String? _aberto;

  @override
  Widget build(BuildContext context) {
    final largo = MediaQuery.sizeOf(context).width >= 600;
    final lista = ListView(
      children: [
        for (final titulo in widget.titulos)
          ListTile(
            title: Text(titulo),
            selected: titulo == _aberto,
            onTap: () => setState(() => _aberto = titulo),
          ),
      ],
    );
    final detalhe = Center(child: Text('Detalhe: ${_aberto ?? 'escolha um livro'}'));

    if (largo) {
      return Row(children: [SizedBox(width: 280, child: lista), Expanded(child: detalhe)]);
    }
    if (_aberto == null) return lista;
    return PopScope(
      canPop: false,
      onPopInvokedWithResult: (saiu, _) => setState(() => _aberto = null),
      child: detalhe,
    );
  }
}
```

O livro escolhido mora no `State`, **fora** da decisão de layout. Quando o aparelho abre, a escolha continua. O [`PopScope`](/conceitos/botao-voltar-e-gesto-de-voltar-no-flutter) faz o botão de voltar retornar à lista no modo estreito.

```text Simulando a abertura em um teste
Fechado:                lista
Tocou em Helena:        Detalhe: Helena
Abriu o aparelho:       lista + Detalhe: Helena
Fechou de novo:         Detalhe: Helena
Voltou:                 lista
```

A [navegação com rotas](/conceitos/abas-e-rotas-aninhadas-no-flutter) faz o mesmo em aplicativos maiores, com um endereço para cada livro.

## Onde está a dobra

`MediaQuery.displayFeaturesOf(context)` devolve a lista de **acidentes** da tela: recortes de câmera, dobras e dobradiças. Cada um traz o retângulo que ocupa:

```dart dobra.dart
import 'dart:ui';

import 'package:flutter/widgets.dart';

/// O retângulo da dobra que divide a tela em esquerda e direita, se houver.
Rect? dobraVertical(BuildContext context) {
  for (final f in MediaQuery.displayFeaturesOf(context)) {
    final dobra = f.type == DisplayFeatureType.fold || f.type == DisplayFeatureType.hinge;
    if (dobra && f.bounds.height > f.bounds.width) return f.bounds;
  }
  return null;
}
```

- **`fold`**: a tela é contínua e apenas dobra. O retângulo pode ter largura zero.
- **`hinge`**: há uma peça de metal, e nada aparece ali.
- **`state`**: `postureFlat`, toda aberta, ou `postureHalfOpened`, apoiada como um notebook.

Com o retângulo, a lista pode ter **exatamente** a largura da página esquerda, no lugar dos 280 fixos.

Os diálogos do Flutter já respeitam a dobra. Em uma tela de 800 com uma dobradiça no meio, abrimos um `AlertDialog` comum:

```text
Tela lisa:      dobra nenhuma, diálogo de 260 a 540
Com dobradiça:  dobra de 390 a 410, diálogo de 55 a 335
```

Ele se mudou para uma das metades, em vez de ficar partido.

## Travar a orientação

```dart
import 'package:flutter/services.dart';
import 'package:flutter/widgets.dart';

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();
  await SystemChrome.setPreferredOrientations([DeviceOrientation.portraitUp]);
  runApp(const Placeholder());
}
```

Isso pede ao sistema para manter a tela em pé. Pede, e não manda: em aplicativos feitos para o **Android 17** ou mais novo, telas com 600 ou mais de largura **ignoram** o pedido. No Android 16 já era o padrão, com uma forma de recusar, que deixou de existir.

Há casos legítimos, como um jogo ou a leitura de um código. Para um aplicativo comum, funcionar nas duas posições custa menos do que parece: conteúdo que rola, larguras com limite máximo e nada de altura fixa.

## Deitado, falta altura

Um celular de lado tem uns 360 de altura. Com `AppBar`, barra de navegação e teclado, o conteúdo desaparece. O que ajuda:

- navegação na lateral, mesmo no celular, quando a **altura** é pequena;
- barra do alto que some ao rolar, com [`SliverAppBar`](/conceitos/slivers-no-flutter);
- formulários que rolam até o campo com foco.

> [!sim] Teste a virada, e não só as duas posições
>
> Abra um formulário, digite metade, gire. A posição da rolagem, o texto e o diálogo aberto precisam continuar.

> [!nao] Botão centralizado na tela aberta
>
> O centro é justamente a dobra. Ações ficam nas laterais, perto dos polegares de quem segura com as duas mãos.

> [!atencao] Emuladores já dobram
>
> O Android Studio tem aparelhos virtuais dobráveis, com um controle para abrir e fechar. Nos testes automáticos, `tester.view.displayFeatures` simula a dobra, e foi assim que medimos o diálogo acima. Nenhum dos dois mostra como é segurar o aparelho: se puder, experimente um de verdade.
