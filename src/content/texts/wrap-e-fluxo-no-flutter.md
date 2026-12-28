> [!definicao]
>
> **`Wrap`** põe as peças em fila, como a `Row`. Quando a próxima **não cabe**, ele abre outra linha e continua. É o mesmo que um parágrafo faz com as palavras.

> [!analogia] O varal de várias cordas
>
> Você pendura a roupa na primeira corda. Camisa, meia, toalha. Quando a próxima peça não cabe, passa para a **corda de baixo**. Ninguém corta a toalha para caber, nem amontoa. Em um quintal largo, bastam duas cordas. No quintal estreito, a mesma roupa ocupa quatro.

```animacao
varal-de-varias-cordas-fl
```

## Etiquetas de assunto

```dart assuntos.dart
import 'package:material_ui/material_ui.dart';

class Assuntos extends StatelessWidget {
  const Assuntos({super.key, required this.nomes});

  final List<String> nomes;

  @override
  Widget build(BuildContext context) {
    return Wrap(
      spacing: 8,
      runSpacing: 4,
      children: [for (final nome in nomes) Chip(label: Text(nome))],
    );
  }
}
```

- **`spacing`**: vão entre vizinhas da mesma linha.
- **`runSpacing`**: vão entre uma linha e outra. *Run* é o nome que o Flutter dá a cada linha.

As mesmas seis etiquetas, em três larguras:

```text
Largura 320:
  Romance | Poesia | Terror
  História do Brasil | Infantil
  Quadrinhos
Largura 400:
  Romance | Poesia | Terror
  História do Brasil | Infantil | Quadrinhos
Largura 800:
  Romance | Poesia | Terror | História do Brasil | Infantil | Quadrinhos
```

Com uma `Row`, as duas primeiras larguras mostrariam a [faixa amarela e preta](/conceitos/flex-espaco-e-estouro-da-tela-no-flutter).

## Alinhamento

| Parâmetro | Decide |
| --- | --- |
| `alignment` | Onde fica a sobra de **cada linha**: começo, centro, espalhada |
| `runAlignment` | Onde ficam as linhas, se sobrar altura |
| `crossAxisAlignment` | Peças de alturas diferentes na mesma linha |
| `direction: Axis.vertical` | Enche colunas, em vez de linhas |

## O que ele não faz

**Não estica.** Dentro de um `Wrap`, `Expanded` dá erro: não há uma “sobra” única para distribuir, porque cada linha tem a sua. Quer peças de mesma largura, em colunas alinhadas? É o trabalho de uma [`GridView`](/conceitos/listview-e-gridview-no-flutter).

**Não economiza.** Todas as peças são montadas e medidas, mesmo as que estão fora da tela. Para trinta etiquetas, ótimo. Para mil capas, use uma grade com `builder`.

**Não esconde o excesso.** Se a altura for limitada, ele passa dela sem avisar. Ponha o `Wrap` dentro de algo que role.

## Etiquetas que filtram

O uso mais comum, com escolha de vários itens:

```dart filtros.dart
import 'package:material_ui/material_ui.dart';

class Filtros extends StatelessWidget {
  const Filtros({super.key, required this.todos, required this.marcados, required this.aoMudar});

  final List<String> todos;
  final Set<String> marcados;
  final ValueChanged<Set<String>> aoMudar;

  @override
  Widget build(BuildContext context) {
    return Wrap(
      spacing: 8,
      children: [
        for (final nome in todos)
          FilterChip(
            label: Text(nome),
            selected: marcados.contains(nome),
            onSelected: (ligou) => aoMudar(
              ligou ? {...marcados, nome} : marcados.difference({nome}),
            ),
          ),
      ],
    );
  }
}
```

A peça entrega um **conjunto novo** a cada toque, sem mexer no antigo. O porquê está em [imutabilidade](/conceitos/imutabilidade-e-copywith-no-flutter).

## Dois botões que às vezes não cabem

“Cancelar” e “Confirmar reserva” cabem lado a lado em português. Em alemão, talvez não. O **`OverflowBar`** resolve esse caso: lado a lado se couber, empilhados se não. É ele que organiza os botões do `AlertDialog`.

> [!sim] Uma linha que rola, quando há muitos
>
> Vinte filtros em um `Wrap` empurram os livros para fora da tela. Uma `ListView` horizontal ocupa uma linha só. Deixe a última etiqueta cortada pela metade, para mostrar que há mais.

> [!nao] Calcular quantas cabem por linha
>
> Dividir a largura da tela pela da etiqueta erra quando a letra aumenta. O `Wrap` mede cada peça de verdade.

> [!atencao] Para posições fora do comum
>
> Existe uma peça chamada **`Flow`**, que coloca as filhas com uma transformação e consegue animá-las sem medir tudo de novo. É o que está por trás de alguns menus que se abrem em leque. É rara e exige escrever um *delegate*. Antes dela, veja [layouts próprios](/conceitos/layouts-proprios-no-flutter).
