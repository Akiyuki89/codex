> [!definicao]
>
> Saber **quando não usar** é comparar a ferramenta com o trajeto. O Flutter é forte em **aplicativo com telas próprias, para vários sistemas**. Quanto mais longe disso, mais você paga por algo que não usa.

> [!analogia] O sapato de festa na trilha
>
> O sapato é lindo, brilha no salão e não machuca. Na trilha da serra, escorrega na primeira pedra. O defeito não está no sapato. Está em descobrir o caminho **depois** de sair de casa. Olhe o mapa antes de escolher o que calçar.

```animacao
sapato-na-trilha-fl
```

## Antes de tudo: precisa ser aplicativo?

Instalar dá trabalho para a pessoa. Ela só aceita se for **voltar**.

- Consultar uma vez se a biblioteca abre no sábado? Uma **página** resolve.
- Reservar livro toda semana e receber aviso de devolução? Aí cabe o **aplicativo**.

## Onde ele atrapalha

| O projeto é… | O que pesa | Caminho melhor |
| --- | --- | --- |
| Blog, notícia, loja que depende do Google | O Flutter pinta a página como um quadro, e o buscador quer ler texto | HTML comum. Em Dart, existe o Jaspr |
| Extra do sistema: widget da tela inicial, relógio | São miniaturas com regras do sistema | Código nativo, nessa parte |
| Só para iPhone, com o visual do dia da Apple | O visual novo chega depois | [SwiftUI](/conceitos/o-que-e-o-swiftui) |
| Jogo 3D grande | Faltam editor de cena, física e ferramentas de arte | Unity, Godot, Unreal |
| Kit para outros aplicativos instalarem | Cada um levaria um motor inteiro de carona | Nativo |
| Aplicativo que precisa ser minúsculo | O motor ocupa alguns megabytes antes da sua primeira tela | Nativo |

Jogos 2D pequenos cabem bem, com o [Flame](/conceitos/jogos-com-flame-no-flutter).

A própria documentação do Flutter diz que ele **não** serve para site parado, cheio de texto. Ele é bom na web quando a página se comporta como **aplicativo**: um painel, um editor, a versão de computador do Sebinho.

## O preço que ele cobra mesmo no caso certo

- **O tamanho de entrada.** O motor vai junto, sempre.
- **Pacotes de terceiros.** Se o autor do leitor de código de barras sumir, o problema passa a ser seu. Veja como [escolher bons pacotes](/conceitos/escolher-bons-pacotes-no-flutter).
- **O sistema continua lá.** Permissões, assinatura e lojas seguem as regras do Android e da Apple. O Flutter não esconde isso.
- **Correção passa pela loja.** O Flutter não traz atualização pelo ar. Existe serviço de fora para isso, como o Shorebird.

## Motivos que não valem mais

> [!nao] “Não acessa o celular de verdade”
>
> Acessa. Há pacotes para câmera, mapa, Bluetooth e quase tudo. O que faltar, você liga com [Pigeon](/conceitos/platform-channels-e-pigeon-no-flutter) ou chama direto o código do sistema.

> [!nao] “A Apple recusa”
>
> Não por ser Flutter. Milhares estão na loja. O que ela recusa é aplicativo que quebra as regras dela, feito com qualquer ferramenta.

> [!nao] “A web em Flutter não presta”
>
> Para texto, de fato não é o lugar. Para um painel usado o dia inteiro, serve bem.

## Separe a parte difícil

Um projeto raramente é difícil **inteiro**. Digamos que o Sebinho precise de uma página pública com o acervo, que o Google encontre, e de um widget “devolva até sexta” na tela inicial:

```ramos
Sebinho
Catálogo, reservas e empréstimos: Flutter
Página pública do acervo: HTML
Widget da tela inicial: nativo, pequeno
```

> [!sim] Isole com uma porta estreita
>
> A parte nativa oferece uma função clara, como `atualizarWidget(titulo, dia)`. O resto do aplicativo nem sabe o que há do outro lado.

> [!nao] Trocar tudo por causa de uma peça
>
> Vinte telas prontas não se jogam fora porque uma precisa de código nativo.

> [!atencao] O sinal de escolha errada
>
> Olhe onde o time passou o último mês. Se foi quase todo dentro das pastas `android` e `ios`, brigando com o sistema, você está fazendo dois aplicativos nativos com um Flutter no meio. Vale refazer a pergunta cedo.
