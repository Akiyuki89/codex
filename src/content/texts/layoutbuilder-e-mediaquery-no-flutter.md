> [!definicao]
>
> **`MediaQuery`** informa sobre a **janela** do aplicativo: tamanho, densidade, letra aumentada, teclado. **`LayoutBuilder`** informa o **espaço que a mãe deu** a uma peça, naquele ponto. Um mede o apartamento. O outro, o vão.

> [!analogia] O vão da cozinha
>
> O anúncio diz: apartamento de **setenta metros**. Isso ajuda a escolher se cabe a família. Não ajuda nada na hora de comprar a geladeira. Para ela, você leva a trena e mede **o vão** entre a pia e a parede. Um apartamento enorme pode ter um vão apertado. Comprar geladeira pela metragem do anúncio é pedir para ela ficar na sala.

```animacao
vao-da-cozinha-fl
```

## A mesma peça, dois lugares

O resumo do livro mostra a capa ao lado do texto quando há espaço, e em cima quando não há:

```dart resumo.dart
import 'package:material_ui/material_ui.dart';

class ResumoDoLivro extends StatelessWidget {
  const ResumoDoLivro({super.key});

  @override
  Widget build(BuildContext context) {
    return LayoutBuilder(
      builder: (context, limites) {
        final largo = limites.maxWidth >= 400;
        return Flex(
          direction: largo ? Axis.horizontal : Axis.vertical,
          mainAxisSize: MainAxisSize.min,
          children: const [
            SizedBox(width: 80, height: 120, child: Placeholder()),
            Flexible(child: Text('Iracema, de José de Alencar')),
          ],
        );
      },
    );
  }
}
```

`Flex` é a mãe de `Row` e `Column`: a mesma peça, com a direção como parâmetro. **`limites`** são as [restrições](/conceitos/como-as-restricoes-funcionam-no-flutter) que chegaram ali.

Em uma janela de 900, pusemos o resumo na área principal e em um painel lateral de 300:

```text
Área principal: MediaQuery diz 900, LayoutBuilder diz 600 -> capa ao lado
Painel lateral: MediaQuery diz 900, LayoutBuilder diz 300 -> capa em cima
```

Se a peça perguntasse ao `MediaQuery`, as duas ouviriam “900” e se arrumariam na horizontal. No painel de 300, o texto ficaria espremido.

## Qual usar?

| Pergunta | Quem responde |
| --- | --- |
| Barra embaixo ou menu na lateral? | `MediaQuery.sizeOf` |
| Quantas colunas cabem **neste** painel? | `LayoutBuilder` |
| A pessoa aumentou a letra? | `MediaQuery.textScalerOf` |
| O teclado está aberto? | `MediaQuery.viewInsetsOf(context).bottom > 0` |
| Quantos pontos reais há em cada pixel lógico? | `MediaQuery.devicePixelRatioOf` |
| A pessoa pediu menos animação? | `MediaQuery.disableAnimationsOf` |

Uma regra curta: quem é **moldura de tela** pergunta à janela. Quem é **peça** pergunta ao espaço que recebeu, e assim funciona em qualquer lugar.

## Pergunte só o que precisa

`MediaQuery.of(context).size` devolve o tamanho e **assina todo o resto**: teclado, letra, brilho. `MediaQuery.sizeOf(context)` assina só o tamanho. A diferença aparece quando o teclado sobe:

```text Desenhos durante os dez passos do teclado
MediaQuery.of(context).size: 10
MediaQuery.sizeOf(context):  0
```

## O que o LayoutBuilder não faz

- **Não dá o tamanho da peça.** Dá os limites. O tamanho ainda não existe naquele momento.
- **Pode receber infinito.** Dentro de uma `ListView`, `limites.maxHeight` não tem fim. Confira com `limites.hasBoundedHeight` antes de dividir por ele.
- **Não funciona dentro de `IntrinsicHeight`** e semelhantes, que perguntam o tamanho antes da hora.

## E o OrientationBuilder?

Ele diz se o espaço é mais alto ou mais largo. Parece útil, e costuma enganar: um celular deitado e um tablet deitado são ambos “paisagem”, com alturas muito diferentes. A **largura** responde melhor.

> [!sim] Dê nome ao resultado
>
> `final largo = limites.maxWidth >= 400;` uma vez, no alto. Espalhar a conta pela tela faz cada pedaço virar em um ponto diferente.

> [!nao] Tamanhos em porcentagem da tela
>
> `width: largura * 0.8` faz um botão de 288 no celular e de 1.000 no computador. Dedos e olhos não crescem com a tela. Use medidas fixas, `Expanded` e um limite máximo.

> [!atencao] O tamanho da janela não é o do aparelho
>
> Com dois aplicativos lado a lado, `MediaQuery` informa a **sua** metade, e é isso que você quer. As medidas do aparelho físico existem em `View.of(context).display`, para os raros casos em que importam.
