> [!definicao]
>
> O **tema escuro** usa fundos escuros e letras claras. No Flutter você entrega **dois temas** ao `MaterialApp`, e o **`themeMode`** diz qual vale: o claro, o escuro ou **o mesmo do aparelho**.

> [!analogia] O painel do carro no túnel
>
> De dia, o painel tem fundo claro. O carro entra no túnel, e em um instante ele **escurece**: números claros, fundo preto. O velocímetro está no mesmo lugar e marca a mesma velocidade. Só mudaram as luzes. Se ele continuasse branco, ofuscaria quem dirige. E há um botão para quem prefere sempre de um jeito.

```animacao
painel-no-tunel-fl
```

## Os dois temas

```dart app.dart
import 'package:material_ui/material_ui.dart';

const _semente = Color(0xFF00695C);

ThemeData _tema(Brightness brilho) => ThemeData(
  colorScheme: ColorScheme.fromSeed(seedColor: _semente, brightness: brilho),
);

class SebinhoApp extends StatelessWidget {
  const SebinhoApp({super.key, this.modo = ThemeMode.system, required this.home});

  final ThemeMode modo;
  final Widget home;

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      theme: _tema(Brightness.light),
      darkTheme: _tema(Brightness.dark),
      themeMode: modo,
      home: home,
    );
  }
}
```

Uma função só monta os dois. Fonte e estilo de botão ficam iguais, e muda apenas o **brilho**.

As mesmas [cores com papel](/conceitos/material-3-e-themedata-no-flutter), em cada um:

```text
Aparelho claro:  surface #F4FBF8, onSurface #171D1B, primary #006B5E
Aparelho escuro: surface #0E1513, onSurface #DEE4E1, primary #83D5C5
Aparelho escuro, modo light: surface #F4FBF8
```

A `primary` ficou **mais clara** no escuro. Verde-escuro sobre preto não se lê, e o Material inverte os tons. É por isso que o tema escuro não é o claro com as cores trocadas de lugar.

## Deixar a pessoa escolher

Três opções: **sistema**, **claro**, **escuro**. O padrão é o do sistema, porque muitos aparelhos trocam sozinhos ao anoitecer.

```dart escolha.dart
import 'package:material_ui/material_ui.dart';

import 'app.dart';

final modo = ValueNotifier(ThemeMode.system);

class Raiz extends StatelessWidget {
  const Raiz({super.key});

  @override
  Widget build(BuildContext context) {
    return ValueListenableBuilder(
      valueListenable: modo,
      builder: (context, valor, _) => SebinhoApp(modo: valor, home: const Ajustes()),
    );
  }
}

class Ajustes extends StatelessWidget {
  const Ajustes({super.key});

  @override
  Widget build(BuildContext context) {
    return SegmentedButton<ThemeMode>(
      segments: const [
        ButtonSegment(value: ThemeMode.system, label: Text('Sistema')),
        ButtonSegment(value: ThemeMode.light, label: Text('Claro')),
        ButtonSegment(value: ThemeMode.dark, label: Text('Escuro')),
      ],
      selected: {modo.value},
      onSelectionChanged: (escolha) => modo.value = escolha.first,
    );
  }
}
```

O `ValueNotifier` guarda um valor e avisa quando muda. Ele tem o próprio artigo: [setState e ValueNotifier](/conceitos/setstate-e-valuenotifier-no-flutter).

Guarde a escolha com [`shared_preferences`](/conceitos/shared-preferences-no-flutter), e leia **antes** do `runApp`. Se a leitura vier depois, o aplicativo abre branco e escurece na cara da pessoa, à noite.

## O que some no escuro

| Escrito assim | No escuro | Escreva |
| --- | --- | --- |
| `color: Colors.black` no texto | Preto no preto | `colorScheme.onSurface`, ou nada |
| `color: Colors.white` no cartão | Um farol no meio da tela | `colorScheme.surfaceContainer` |
| `Colors.grey.shade300` na divisória | Risco forte demais | `colorScheme.outlineVariant` |
| Logotipo preto em PNG | Invisível | Uma segunda figura, ou um símbolo colorido pelo tema |
| Sombra para separar o cartão | Não se vê | A diferença entre os tons de `surface` |

Para a figura, a escolha é pelo brilho do tema atual:

```dart
final escuro = Theme.of(context).brightness == Brightness.dark;
Image.asset(escuro ? 'assets/logo_claro.png' : 'assets/logo_escuro.png')
```

Use `Theme.of(context).brightness`, e não `MediaQuery.platformBrightnessOf(context)`. O segundo é o do **aparelho** e ignora a escolha feita dentro do aplicativo.

## Antes do Flutter abrir

A tela de abertura é desenhada pelo **sistema**, antes de o Flutter existir. Ela tem a própria cor clara e escura, configurada nas pastas `android` e `ios`. Se for branca sempre, há um clarão antes do tema escuro. Está em [ícone, splash e identidade](/conceitos/icone-splash-e-identidade-no-flutter).

> [!sim] Olhe toda tela nos dois
>
> Uma [prévia](/conceitos/widget-previewer-no-flutter) com as duas versões lado a lado mostra na hora o texto que sumiu. Deixar para o fim é revisar o aplicativo inteiro.

> [!nao] Preto absoluto em tudo
>
> `#000000` com letra branca pura cansa a vista em texto longo, e não sobra tom para mostrar o que está na frente. O `surface` escuro do Material é um cinza quase preto de propósito.

> [!atencao] Cores que carregam sentido
>
> O verde de “na estante” e o vermelho de “atrasado” não vêm da semente, e precisam de **duas** versões cada. O lugar delas é uma [extensão de tema](/conceitos/extensoes-de-tema-e-tokens-de-design-no-flutter), que muda junto com o resto. E nunca só a cor: ponha também a palavra ou um símbolo, para quem não distingue as duas.
