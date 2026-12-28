> [!definicao]
>
> **`Scaffold`** (“andaime”) é a **estrutura de uma tela** no estilo Material: barra no alto, conteúdo, botão flutuante, barra de navegação embaixo, menu lateral. Você preenche os lugares que quiser, e ele cuida das posições. **`AppBar`** é a barra do alto.

> [!analogia] A loja pronta do shopping
>
> Quem aluga uma loja no shopping recebe o espaço com os lugares definidos: o **letreiro** em cima, o **salão** no meio, o **caixa** perto da saída e o **depósito** atrás de uma porta. Você decide o que vender e a cor da parede. Mas ninguém gasta uma semana discutindo onde fica a porta, e o cliente entra já sabendo onde olhar.

```animacao
loja-do-shopping-fl
```

## Os lugares

```dart estante.dart
import 'package:material_ui/material_ui.dart';

class Estante extends StatelessWidget {
  const Estante({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Sebinho'),
        actions: [
          IconButton(
            onPressed: () {},
            icon: const Icon(Icons.search),
            tooltip: 'Buscar',
          ),
        ],
      ),
      body: const Center(child: Text('Os livros vêm aqui')),
      floatingActionButton: FloatingActionButton(
        onPressed: () {},
        tooltip: 'Doar um livro',
        child: const Icon(Icons.add),
      ),
      bottomNavigationBar: NavigationBar(
        destinations: const [
          NavigationDestination(icon: Icon(Icons.menu_book), label: 'Estante'),
          NavigationDestination(icon: Icon(Icons.bookmark), label: 'Reservas'),
        ],
      ),
    );
  }
}
```

Em uma tela de 360 por 640, cada parte ficou assim:

```text Altura, de cima para baixo
AppBar             de   0 a 56
body               de  56 a 560
botão flutuante    de 488 a 544
barra de navegação de 560 a 640
```

O corpo começa onde a barra termina e acaba onde a navegação começa. O botão flutua **por cima** do corpo, a 16 das bordas.

| Lugar | O que vai |
| --- | --- |
| `appBar` | Título da tela e até duas ou três ações |
| `body` | O conteúdo |
| `floatingActionButton` | Criar algo, a ação mais comum da tela |
| `bottomNavigationBar` | As seções principais, de três a cinco |
| `drawer` | Um menu que desliza da lateral |
| `bottomSheet` | Um painel preso embaixo, sempre visível |

Os avisos rápidos e os diálogos **não** são lugares do `Scaffold`. Eles são chamados por função, como mostra [diálogos, folhas e avisos](/conceitos/dialogos-folhas-e-avisos-no-flutter).

## A barra do alto se arruma sozinha

O canto esquerdo da `AppBar`, o **`leading`**, muda conforme a situação:

- há uma tela anterior? Aparece a **seta de voltar**;
- é a primeira tela, e ela tem `drawer`? Aparece o **ícone de menu**;
- nenhum dos dois? Fica livre.

Você só preenche o `leading` para trocar esse comportamento.

Quando o conteúdo rola por baixo, a barra muda levemente de cor. É de propósito, para mostrar que há algo escondido. O ajuste é `scrolledUnderElevation: 0`. A barra que encolhe e some ao rolar é outra peça, a [`SliverAppBar`](/conceitos/slivers-no-flutter).

## O teclado

Quando o teclado sobe, o `Scaffold` **encolhe o corpo**, para o campo que está sendo preenchido não ficar atrás dele. Se o conteúdo não couber no que sobrou, ele estoura. A correção é deixar o corpo rolar, com um `SingleChildScrollView` ou uma lista.

Dá para desligar com `resizeToAvoidBottomInset: false`. Só faça isso em telas sem campo de texto, como um mapa em que o encolhimento atrapalharia.

## Um por tela

Cada tela, um `Scaffold`. A troca de telas leva um embora e traz outro, com a própria barra.

A exceção é a **moldura com abas**: a barra de navegação fica fixa em um `Scaffold` de fora, e cada aba tem o seu por dentro. Está em [abas e rotas aninhadas](/conceitos/abas-e-rotas-aninhadas-no-flutter).

> [!sim] Título curto e que situa
>
> “Reservas” ajuda mais do que “Sebinho” repetido em todas as telas. Quem abriu por um aviso precisa saber onde caiu.

> [!nao] Um Scaffold em volta de cada pedaço
>
> Ele é a tela, e não uma caixa de fundo. Para um cartão com cor, use `Card` ou `Material`.

> [!atencao] Menu de três riscos esconde coisas
>
> O que está no `drawer` é menos visto do que o que está à mostra. Deixe nele o que é raro, como “Sobre” e “Ajuda”. As seções do dia a dia vão na barra de baixo. Em tela larga, elas passam para a lateral, tema de [layout responsivo](/conceitos/layout-responsivo-e-adaptativo-no-flutter).
