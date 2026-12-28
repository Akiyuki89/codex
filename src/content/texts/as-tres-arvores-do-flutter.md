> [!definicao]
>
> O Flutter mantém **três árvores** ao mesmo tempo. A de **widgets** diz o que você quer. A de **elements** guarda quem ocupa cada lugar. A de **render objects** sabe o tamanho e a posição de cada coisa e pinta. Separadas, elas permitem jogar fora a descrição sem derrubar a tela.

> [!analogia] A planta, o mestre de obras e a parede
>
> O arquiteto manda uma **planta** nova por dia, porque papel é barato. O **mestre de obras** não derruba a casa a cada planta. Ele põe a nova ao lado da antiga e pergunta: “o que mudou?”. Mudou só a cor da sala? Ele chama o pintor, e a **parede** fica. A planta é o widget, o mestre é o element, e a parede é o render object.

```animacao
planta-mestre-e-parede-fl
```

## Quem é quem

| | Widget | Element | RenderObject |
| --- | --- | --- | --- |
| Papel | Descreve | Cuida do lugar | Mede e pinta |
| Dura | Um desenho | Enquanto a peça estiver ali | Idem |
| Muda por dentro? | Nunca | Sim | Sim |
| Custo de criar | Baixo | Médio | Maior |
| Você escreve? | Todo dia | Quase nunca | Raramente |

O [`State`](/conceitos/ciclo-de-vida-do-state-no-flutter) mora no **element**. Por isso ele sobrevive quando o widget é trocado. E o famoso [`BuildContext`](/conceitos/buildcontext-no-flutter) é o próprio element, visto de fora.

## Vendo o reaproveitamento

Pusemos um texto na tela, trocamos a frase e depois trocamos a peça por outra de tipo diferente. A cada passo, perguntamos se os três objetos ainda eram os mesmos:

```text
                             widget   element  render
Text('Iracema')              criado   criado   criado
Text('Helena')               novo     o mesmo  o mesmo
SizedBox(width: 40)          novo     novo     novo
```

Na segunda linha, só a **descrição** foi trocada. O element ficou no lugar, e o render object recebeu a frase nova sem ser recriado. Na terceira, o tipo mudou, e não havia o que aproveitar.

## A regra da comparação

Para cada lugar, o element compara a descrição antiga com a nova:

**O que o Flutter faz em cada lugar**

```fluxo
É exatamente o mesmo objeto? Para aqui, e nem olha o que está dentro
Mesmo tipo e mesma key? Aproveita o element e atualiza
Tipo ou key diferente? Descarta o galho, com o State e tudo, e cria outro
```

A segunda linha é uma função do próprio Flutter, `Widget.canUpdate`, e o corpo dela é só isso: `runtimeType` igual e `key` igual.

Repare que ele compara **lugar por lugar**, na ordem. Não sai procurando a peça pela árvore inteira. É o que deixa a comparação rápida, e é também a razão de existirem as [keys](/conceitos/keys-no-flutter).

## O estado que some sem motivo

Conhecendo a regra, este defeito deixa de ser mistério. O campo de busca está solto em um caso, e dentro de um `Padding` no outro:

```dart busca.dart
import 'package:material_ui/material_ui.dart';

class Busca extends StatelessWidget {
  const Busca({super.key, required this.comFolga});

  final bool comFolga;

  @override
  Widget build(BuildContext context) {
    const campo = TextField();
    return comFolga
        ? const Padding(padding: EdgeInsets.all(16), child: campo)
        : campo;
  }
}
```

```text
Digitou:            'machado'
comFolga virou true: ''
```

Naquele lugar havia um `TextField`, e agora há um `Padding`. Tipos diferentes: o galho foi descartado, com o texto dentro. A saída é manter a **mesma forma** nos dois casos e mudar só o valor: `Padding(padding: EdgeInsets.all(comFolga ? 16 : 0), child: campo)`.

## Nem todo widget tem os três

`Padding`, `ColoredBox` e, por dentro, o `Text` chegam a um render object. Já a sua `CartaoDoLivro`, um `StatelessWidget`, não mede nem pinta: ela só **se desdobra** em outras. Tem widget e element, e mais nada. `Theme` e `GestureDetector` também não pintam.

Por isso dividir a tela em classes pequenas pesa pouco: a árvore que custa não cresce.

> [!sim] Mude valores, não a forma da árvore
>
> Peça que aparece e some com `if` no meio de um galho altera o tipo naquele lugar. Quando o que está dentro tem estado, prefira uma forma estável.

> [!nao] Evitar criar widgets para poupar
>
> Milhares de descrições por segundo são o funcionamento normal. Preocupe-se com o que o render object precisa medir e pintar de novo.

> [!atencao] Veja as árvores do seu aplicativo
>
> Com o aplicativo rodando no terminal, a tecla `w` escreve a árvore de widgets, e `t`, a de render objects. No [DevTools](/conceitos/flutter-devtools), o inspetor mostra as duas ligadas à tela. Existe ainda uma árvore de **semântica**, que o leitor de tela usa.
