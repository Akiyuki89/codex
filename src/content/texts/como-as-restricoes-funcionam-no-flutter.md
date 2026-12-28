> [!definicao]
>
> Uma **restrição** (*constraint*) é o que a mãe diz à filha antes de medi-la: “no **mínimo** tanto, no **máximo** tanto”, em largura e altura. A filha escolhe um tamanho **dentro** disso e responde. A mãe, então, decide **onde** colocá-la. Todo o layout do Flutter sai dessa conversa.

> [!analogia] O fiscal e a barraca
>
> Na calçada da feira, o **fiscal** chega primeiro: “a sua barraca pode ter de um a três metros”. O **feirante** escolhe: “vou usar dois”. O fiscal, então, risca o chão: “fica **aqui**”. O feirante não escolhe o lugar. E se ele pedir cinco metros, leva três.

```animacao
fiscal-e-barraca-fl
```

## A regra, em três frases

**A conversa**

```fluxo
Os limites descem: a mãe diz o mínimo e o máximo
Os tamanhos sobem: a filha responde quanto vai usar
A mãe define a posição
```

É uma ida e uma volta, uma vez só por peça. Por isso o Flutter mede telas enormes depressa. E por isso uma peça:

- **não pode** ter o tamanho que quiser, só um dentro dos limites;
- **não sabe** onde está na tela, porque a posição vem depois.

## O pedido que ninguém ouviu

`SizedBox(width: 100, height: 100)`, em lugares diferentes de uma tela de 360 por 640:

```text
Direto na tela
  recebeu: largura exata de 360, altura exata de 640
  ficou:   360 x 640
Dentro de um Center
  recebeu: largura de 0 a 360, altura de 0 a 640
  ficou:   100 x 100
Dentro de um SizedBox de 60
  recebeu: largura exata de 60, altura exata de 60
  ficou:   60 x 60
Dentro de uma lista
  recebeu: largura exata de 360, altura de 0 a infinito
  ficou:   360 x 100
```

- **Direto na tela**: o mínimo e o máximo são iguais. É uma restrição **justa** (*tight*), e a filha não tem escolha.
- **No `Center`**: o mínimo virou zero. A restrição é **folgada** (*loose*), e o pedido de 100 foi aceito. O `Center` ficou com a tela toda, e pôs a caixa no meio.
- **No de 60**: outra justa. Pediu 100, ficou com 60.
- **Na lista**: a **altura** não tem limite, porque a lista rola. A **largura** é justa: a da tela. O 100 foi ignorado em um eixo e aceito no outro.

Este último é o motivo de tanto botão largo em lista. Um `Center` ou um `Align` em volta devolve a escolha à peça.

## Os três tipos

| Tipo | Quem costuma dar | O que a filha pode |
| --- | --- | --- |
| Justa | A tela, `SizedBox`, `Expanded`, `stretch` | Nada: o tamanho veio pronto |
| Folgada | `Center`, `Align`, corpo do `Scaffold` | Qualquer um até o máximo |
| Sem limite | `ListView`, `SingleChildScrollView`, `Row` no eixo dela | O que quiser, desde que não seja “tudo” |

## E o que cada peça responde

Diante de uma restrição folgada, cada peça tem um jeito:

- **Cresce até o máximo**: `Center`, `ListView`, `Container` sem filha.
- **Abraça o conteúdo**: `Text`, `Row` na altura, `Container` com filha.
- **Tem um tamanho próprio**: `Icon`, uma `Image` já carregada.

O erro acontece quando se encontram **sem limite** e **quero tudo**. Um `TextField`, que quer toda a largura, solto dentro de uma `Row`, que não dá limite, cai com `An InputDecorator, which is typically created by a TextField, cannot have an unbounded width`. A saída é `Expanded` em volta, que transforma o “sem limite” em um número.

## Mexer nos limites

| Peça | O que faz |
| --- | --- |
| `ConstrainedBox` | Aperta: “no máximo 600 de largura” |
| `Center`, `Align` | Afrouxam o mínimo |
| `FractionallySizedBox` | “80% do que me deram” |
| `AspectRatio` | Largura e altura na proporção 2 por 3 |
| `UnconstrainedBox` | Retira os limites. Use com cuidado |

O `ConstrainedBox` só **aperta** o que veio de fora. Um `minWidth: 200` dentro de uma caixa justa de 60 não faz nada: a de fora manda.

Um texto largo demais em um tablet cansa a leitura. O conserto usa duas peças: a de fora afrouxa, e a de dentro limita:

```dart
import 'package:material_ui/material_ui.dart';

final leitura = Center(
  child: ConstrainedBox(
    constraints: const BoxConstraints(maxWidth: 600),
    child: const Text('Além, muito além daquela serra...'),
  ),
);
```

> [!sim] Pergunte o que a mãe disse
>
> Peça do tamanho errado? Embrulhe-a por um instante em um [`LayoutBuilder`](/conceitos/layoutbuilder-e-mediaquery-no-flutter) e escreva `constraints` no terminal. A resposta costuma estar ali, e não na peça.

> [!nao] Medir com IntrinsicHeight por hábito
>
> `IntrinsicHeight` e `IntrinsicWidth` perguntam o tamanho **antes** da conversa oficial, em uma passada extra. Dentro de uma lista ou um dentro do outro, essa conta se multiplica.

> [!atencao] O inspetor mostra a conversa
>
> No [DevTools](/conceitos/flutter-devtools), toque em uma peça e abra o painel de layout. Ele desenha o limite recebido e o tamanho respondido, com o valor de cada `flex`. Dá para mudar o alinhamento ali e ver o resultado, antes de mexer no código.
