> [!definicao]
>
> **`Padding`** cria uma folga em volta do que está dentro. **`SizedBox`** é uma caixa de tamanho definido. **`Container`** é uma caixa **montada**: por dentro ela combina margem, cor, borda, folga e tamanho, conforme o que você pedir.

> [!analogia] A foto na parede
>
> A **foto** é o conteúdo. Em volta dela há uma faixa de papel branco, a **folga** (*padding*). Depois vem a **moldura**, com cor e borda. E, entre esse quadro e o do vizinho, a distância na parede, a **margem** (*margin*). Quem pede “mais espaço” precisa dizer onde: dentro da moldura ou fora dela?

```animacao
foto-na-moldura-fl
```

## Padding: espaço por dentro

```dart
import 'package:material_ui/material_ui.dart';

const linha = Padding(
  padding: EdgeInsets.symmetric(horizontal: 16, vertical: 8),
  child: Text('Iracema'),
);
```

| Medida | Escreva |
| --- | --- |
| Igual nos quatro lados | `EdgeInsets.all(16)` |
| Lados, e em cima e embaixo | `EdgeInsets.symmetric(horizontal: 16, vertical: 8)` |
| Só alguns | `EdgeInsets.only(top: 24)` |
| Começo e fim da leitura | `EdgeInsetsDirectional.only(start: 16)` |

O último respeita línguas escritas da direita para a esquerda, como o árabe.

Os números são **pixels lógicos**: uma medida que o Flutter converte para cada aparelho, de forma que 16 tenha quase o mesmo tamanho aos olhos em qualquer tela.

## SizedBox: tamanho ou respiro

```dart
import 'package:material_ui/material_ui.dart';

const colunas = Column(
  children: [
    Text('Iracema'),
    SizedBox(height: 12),
    SizedBox(width: 200, child: LinearProgressIndicator(value: 0.4)),
  ],
);
```

O primeiro é só um **vão** de 12. O segundo limita a barra a 200 de largura. Se todos os vãos de uma coluna são iguais, o próprio `Column` aceita `spacing: 12`, e os `SizedBox` somem.

## Container: tudo junto

```dart etiqueta.dart
import 'package:material_ui/material_ui.dart';

final etiqueta = Container(
  margin: const EdgeInsets.all(10),
  padding: const EdgeInsets.all(20),
  decoration: BoxDecoration(
    color: Colors.teal.shade50,
    border: Border.all(color: Colors.teal, width: 2),
    borderRadius: BorderRadius.circular(12),
  ),
  child: const SizedBox(width: 100, height: 30),
);
```

De fora para dentro: margem, moldura, folga, conteúdo. Medimos cada camada:

```text
Com a margem:     164 x 94
Moldura:          144 x 74
Conteúdo:         100 x 30

Padding de EdgeInsets.all(10.0)
DecoratedBox
Padding de EdgeInsets.all(22.0)
SizedBox
```

- 100 de conteúdo, mais 20 de folga e 2 de borda de cada lado: 144. Com 10 de margem de cada lado: 164.
- A parte de baixo mostra **do que o `Container` é feito**: um `Padding` para a margem, um `DecoratedBox` para a moldura e outro `Padding` para a folga, já somada à borda. Ele é uma [composição](/conceitos/composicao-de-widgets-no-flutter), como as suas.

## Qual usar?

| Preciso só de… | Peça |
| --- | --- |
| Folga | `Padding` |
| Tamanho ou vão | `SizedBox` |
| Cor de fundo | `ColoredBox` |
| Borda, canto redondo, sombra | `DecoratedBox` |
| Duas ou mais dessas coisas | `Container` |

As peças de uma função só dizem o que fazem já no nome e podem ser [`const`](/conceitos/const-e-widgets-que-nao-mudam-no-flutter). O construtor do `Container` não aceita essa palavra.

## O tamanho que ninguém pediu

Sem `width` nem `height`, o `Container` tem humor próprio:

- **Com `child`**, abraça o que está dentro.
- **Sem `child`**, cresce até onde deixarem.

E, mesmo com `width: 100`, ele pode sair maior. Quem decide a palavra final é a caixa **de fora**, regra explicada em [como as restrições funcionam](/conceitos/como-as-restricoes-funcionam-no-flutter). Se ele ocupa a tela inteira sem você pedir, experimente envolvê-lo em um `Center`.

> [!sim] Use poucos números
>
> 4, 8, 12, 16, 24, 32. Com uma escala curta, tudo se alinha sem esforço. Guarde-os em [constantes do seu tema](/conceitos/extensoes-de-tema-e-tokens-de-design-no-flutter).

> [!nao] Container só para dar espaço
>
> `Container(height: 12)`, sem nada dentro, ainda tenta ocupar toda a largura. `SizedBox(height: 12)` só abre o vão, e o nome já conta para que serve.

> [!atencao] color ou decoration, nunca os dois
>
> `Container(color: ..., decoration: ...)` cai com `Cannot provide both a color and a decoration`. A cor é um atalho para uma decoração simples. Quando aparecer borda ou canto redondo, leve a cor para **dentro** do `BoxDecoration`.
