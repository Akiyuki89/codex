> [!definicao]
>
> **Material 3** é o conjunto de regras visuais do Google: formas, cores, tamanhos de letra. **`ThemeData`** é o objeto em que você escreve as escolhas do **seu** aplicativo dentro dessas regras. Os widgets do Material consultam esse objeto para se pintar.

> [!analogia] A decoradora e a almofada
>
> Você mostra à decoradora **uma almofada** e diz: “quero a sala assim”. Ela tira dali a cor da parede, um tom mais claro para o tapete, outro para o sofá e uma cor de letra que se **lê** em cada um. Você escolheu uma cor, e ela entregou dezenas, todas combinando. Meses depois, trocou de almofada? Ela refaz a sala, e ninguém precisa repintar móvel por móvel.

```animacao
decoradora-e-almofada-fl
```

## A almofada: uma cor semente

```dart tema.dart
import 'package:material_ui/material_ui.dart';

final temaClaro = ThemeData(
  colorScheme: ColorScheme.fromSeed(seedColor: const Color(0xFF00695C)),
);
```

E, no alto do aplicativo: `MaterialApp(theme: temaClaro, ...)`. Pronto: botões, barras e campos já mudaram.

O que saiu daquela cor, entre outras:

```text
primary            fundo #006B5E  letra #FFFFFF  contraste 6.4
primaryContainer   fundo #9FF2E1  letra #005046  contraste 7.3
secondary          fundo #4A635E  letra #FFFFFF  contraste 6.5
surface            fundo #F4FBF8  letra #171D1B  contraste 16.3
error              fundo #BA1A1A  letra #FFFFFF  contraste 6.5
```

Repare que a `primary` não é igual à semente. A semente é um ponto de partida: o Material ajusta a clareza para garantir leitura. **Contraste** é a diferença entre fundo e letra, e o mínimo recomendado para texto comum é 4,5. Todas passam.

Precisa da cor **exata** da marca? Informe por cima: `ColorScheme.fromSeed(seedColor: marca, primary: marca)`. Aí o contraste passa a ser responsabilidade sua.

## Cor tem papel, e não nome

| Papel | Vai em |
| --- | --- |
| `primary` | O que mais importa: botão cheio, item ativo |
| `primaryContainer` | Um destaque mais calmo: cartão escolhido |
| `secondary`, `tertiary` | Apoio e variação |
| `surface` e `surfaceContainer...` | Fundos, em cinco alturas |
| `error` | Erro, e só erro |
| `outline`, `outlineVariant` | Bordas e divisórias |
| **`on...`** | O que fica **por cima** da cor de mesmo nome |

A regra da dupla resolve a maioria das dúvidas: fundo `primaryContainer`, texto `onPrimaryContainer`. O par foi calculado junto.

```dart
import 'package:material_ui/material_ui.dart';

class Destaque extends StatelessWidget {
  const Destaque({super.key, required this.titulo});

  final String titulo;

  @override
  Widget build(BuildContext context) {
    final cores = Theme.of(context).colorScheme;
    final letras = Theme.of(context).textTheme;
    return ColoredBox(
      color: cores.primaryContainer,
      child: Text(
        titulo,
        style: letras.titleMedium?.copyWith(color: cores.onPrimaryContainer),
      ),
    );
  }
}
```

Nenhuma cor escrita ali. Por isso a peça funciona no [tema escuro](/conceitos/tema-claro-e-escuro-no-flutter) sem uma linha a mais.

## Letras com nome

São quinze tamanhos, em cinco famílias de três: `display`, `headline`, `title`, `body` e `label`, cada uma em `Large`, `Medium` e `Small`. `titleLarge` é o título da barra. `bodyMedium`, o texto comum. `labelLarge`, o texto dos botões.

Trocar a fonte do aplicativo todo é `ThemeData(fontFamily: 'Literata')`, depois de [declarar a fonte](/conceitos/fontes-imagens-e-recursos-no-flutter).

## O estilo de todos os botões

```dart
import 'package:material_ui/material_ui.dart';

final tema = ThemeData(
  colorScheme: ColorScheme.fromSeed(seedColor: const Color(0xFF00695C)),
  filledButtonTheme: FilledButtonThemeData(
    style: FilledButton.styleFrom(minimumSize: const Size(64, 48)),
  ),
  cardTheme: const CardThemeData(margin: EdgeInsets.all(8)),
  inputDecorationTheme: const InputDecorationThemeData(
    border: OutlineInputBorder(),
  ),
);
```

Quase toda peça do Material tem o seu `...Theme`. Quem manda, quando há mais de um:

**Do mais forte ao mais fraco**

```fluxo
O style escrito na própria peça
O tema daquele tipo de peça, no ThemeData
As cores e letras gerais do ThemeData
```

## Um pedaço diferente

A tela de atrasados em outro tom, sem mudar o resto:

```dart
Theme(
  data: Theme.of(context).copyWith(
    colorScheme: ColorScheme.fromSeed(seedColor: Colors.deepOrange),
  ),
  child: const ListaDeAtrasados(),
)
```

O `copyWith` parte do tema atual e troca uma parte. Com um `ThemeData` novo, você perderia a fonte e os estilos de botão. Quem está dentro acha esse tema primeiro, pelo mecanismo do [`BuildContext`](/conceitos/buildcontext-no-flutter).

> [!sim] Uma pasta para o tema
>
> `lib/tema/` com as cores, as letras e os estilos de peças. Quando alguém disser “deixa os cantos mais retos”, a mudança é em um arquivo.

> [!nao] Colors.teal espalhado pelas telas
>
> Cada um é um lugar que não vai obedecer ao tema escuro. Procure por `Colors.` no projeto: fora da pasta do tema, quase todos deviam ser `colorScheme`.

> [!atencao] Material 3 Expressive
>
> É a versão mais nova das regras, com formas e movimentos mais vivos. No pacote `material_ui` ela está chegando **peça por peça**, desligada por padrão. Liga-se em cada tema de componente, com `variant: StyleVariant.material3Expressive`. A documentação avisa que o visual ainda pode mudar de uma versão para outra.
