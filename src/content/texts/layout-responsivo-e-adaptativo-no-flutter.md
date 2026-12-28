> [!definicao]
>
> **Responsivo** é o layout que **se rearruma** conforme o espaço: uma coluna no celular, duas no tablet. **Adaptativo** é o aplicativo que **se comporta** como o aparelho pede: dedo ou mouse, barra embaixo ou menu na lateral, o jeito do iPhone ou o do Android.

> [!analogia] O restaurante que muda a mesa e o talher
>
> Chegou um casal: mesa pequena. Chegou uma família de dez: os garçons **juntam mesas** e o mesmo cardápio serve a todos. Isso é responsivo. Agora veio um grupo que só come com **hashi**, e uma criança que precisa de **cadeirão**. A comida é a mesma, e mudou o jeito de servir. Isso é adaptativo.

```animacao
mesa-e-talher-fl
```

## Os pontos de virada

As diretrizes do Material dividem as larguras em faixas, em pixels lógicos:

| Faixa | Largura | Em geral |
| --- | --- | --- |
| Compacta | Menos de 600 | Celular em pé |
| Média | De 600 a 839 | Tablet em pé, dobrável aberto |
| Expandida | 840 ou mais | Tablet deitado, computador |

Há ainda faixas para telas acima de 1.200. São convenções, e não leis. O importante é ter **poucas** e usar as mesmas no aplicativo todo:

```dart faixas.dart
import 'package:flutter/widgets.dart';

enum Faixa {
  compacta,
  media,
  expandida;

  static Faixa de(BuildContext context) =>
      switch (MediaQuery.sizeOf(context).width) {
        < 600 => compacta,
        < 840 => media,
        _ => expandida,
      };
}
```

## Um aplicativo, duas molduras

A mudança que mais rende é a da navegação. As **mesmas** seções, em barra embaixo ou em trilho na lateral:

```dart moldura.dart
import 'package:material_ui/material_ui.dart';

import 'faixas.dart';

class Moldura extends StatelessWidget {
  const Moldura({super.key, required this.aba, required this.aoTrocar, required this.child});

  final int aba;
  final ValueChanged<int> aoTrocar;
  final Widget child;

  static const _secoes = [
    (Icons.menu_book, 'Estante'),
    (Icons.bookmark, 'Reservas'),
    (Icons.person, 'Perfil'),
  ];

  @override
  Widget build(BuildContext context) {
    if (Faixa.de(context) == Faixa.compacta) {
      return Scaffold(
        body: child,
        bottomNavigationBar: NavigationBar(
          selectedIndex: aba,
          onDestinationSelected: aoTrocar,
          destinations: [
            for (final (icone, nome) in _secoes)
              NavigationDestination(icon: Icon(icone), label: nome),
          ],
        ),
      );
    }
    return Scaffold(
      body: Row(
        children: [
          NavigationRail(
            selectedIndex: aba,
            onDestinationSelected: aoTrocar,
            labelType: NavigationRailLabelType.all,
            destinations: [
              for (final (icone, nome) in _secoes)
                NavigationRailDestination(icon: Icon(icone), label: Text(nome)),
            ],
          ),
          Expanded(child: child),
        ],
      ),
    );
  }
}
```

As seções estão escritas **uma vez**. Só muda quem as mostra. Em três larguras:

```text
390: compacta, barra embaixo
700: media, trilho na lateral
1280: expandida, trilho na lateral
```

Barra embaixo é boa para o polegar. Em um tablet deitado, ela gasta a altura, que é pouca, e deixa a largura sobrando.

## Outras mudanças que valem

| Peça | Estreito | Largo |
| --- | --- | --- |
| Lista de livros | Uma coluna | [Grade](/conceitos/listview-e-gridview-no-flutter) com colunas de até 200 |
| Lista e detalhe | Uma tela, depois a outra | As duas lado a lado |
| Texto corrido | Largura toda | No máximo uns 600, centralizado |
| Folha de opções | Sobe de baixo | Diálogo ou menu |

A grade nem precisa de `if`: com `maxCrossAxisExtent: 200`, ela calcula quantas colunas cabem.

## A parte adaptativa

- **`Switch.adaptive`**, `Slider.adaptive`, `CircularProgressIndicator.adaptive`: o visual do iPhone no iPhone e o do Material no resto. Veja [Cupertino](/conceitos/cupertino-no-flutter).
- **Mouse e teclado**: dica ao passar, menu no botão direito, a tecla Tab andando na ordem certa. Os componentes do Material já trazem o básico.
- **Barra de rolagem visível** no computador, sem que você peça.
- **O que não existe ali**: “puxar para atualizar” não faz sentido com mouse. Ofereça um botão.

O detalhe está em [teclado, mouse e telas grandes](/conceitos/teclado-mouse-e-telas-grandes-no-flutter).

## A pergunta errada

`if (éTablet)` parece natural e falha cedo. Um tablet com dois aplicativos lado a lado dá a cada um a largura de um celular. No computador, a pessoa estreita a janela. Em um dobrável, a resposta muda com o aparelho aberto na mão. Pergunte **quanto espaço há agora**.

> [!sim] Projete o estreito e o largo
>
> Duas versões bem pensadas, e o meio-termo se resolve com peças que esticam. Cinco layouts diferentes são cinco lugares para esquecer um botão.

> [!nao] Duplicar a tela inteira
>
> `TelaCelular` e `TelaTablet` começam iguais e, em um mês, uma tem um defeito que a outra não tem. Troque só a **moldura** e mantenha o miolo.

> [!atencao] A largura muda com o aplicativo aberto
>
> Girar, dobrar ou arrastar a divisória reconstrói a tela **com a pessoa no meio de algo**. Se o layout troca de forma, a posição da rolagem e o texto digitado [podem se perder](/conceitos/as-tres-arvores-do-flutter). Teste a troca com um formulário pela metade.
