> [!definicao]
>
> **Dart** é uma **linguagem de programação**: o idioma em que você escreve as ordens. **Flutter** é um **kit de construção de telas** feito nesse idioma, com botões, listas, animações e o motor que desenha tudo. Os dois são abertos, gratuitos e mantidos pelo Google com ajuda de gente do mundo todo.

> [!analogia] O food truck com cozinha própria
>
> Um cozinheiro comum chega à festa e usa **a cozinha da casa**: o fogão que houver, as panelas que houver. O food truck é diferente. Ele chega com **fogão, chapa e panelas dentro**, e o lanche sai igual em qualquer rua. O Flutter é o caminhão. O Dart é a língua em que as receitas foram escritas.

```animacao
food-truck-fl
```

## Quem faz o quê

| | Dart | Flutter |
| --- | --- | --- |
| O que é | Linguagem | Kit de telas, ou *framework* |
| Você usa para | Contas, regras, listas, textos | Botões, cores, rolagem, animação |
| Vive sozinho? | Sim: roda no terminal e em servidor | Não: precisa do Dart |
| Versão de hoje | 3.14.4 | 3.50.4, que já traz o Dart junto |

Você instala **um** pacote, o do Flutter, e os dois vêm dentro.

## Um gosto do Dart

Nesta trilha vamos montar o **Sebinho**, o aplicativo de uma biblioteca de bairro: livros, empréstimos e reservas. A primeira regra dele não tem tela nenhuma. É Dart puro:

```dart main.dart
void main() {
  final livro = 'Dom Casmurro';
  final diasComVoce = 9;
  final prazo = 14;

  print('$livro: faltam ${prazo - diasComVoce} dias para devolver.');
}
```

```text
Dom Casmurro: faltam 5 dias para devolver.
```

- `main` é por onde todo programa em Dart começa.
- `final` dá nome a um valor.
- `print` escreve na tela preta do terminal.
- O `$` encaixa um valor no meio do texto.

## Um gosto do Flutter

A mesma frase, agora em uma tela de celular:

```dart lib/main.dart
import 'package:material_ui/material_ui.dart';

void main() {
  runApp(
    const MaterialApp(
      home: Scaffold(
        body: Center(
          child: Text('Dom Casmurro: faltam 5 dias para devolver.'),
        ),
      ),
    ),
  );
}
```

Continua sendo Dart: tem `main`, parênteses, texto entre aspas. O que mudou foi o vocabulário. `Scaffold`, `Center` e `Text` são **widgets**, as peças do Flutter. Cada peça vai dentro de outra, e o conjunto vira a tela. O passo a passo está em [o primeiro aplicativo](/conceitos/o-primeiro-aplicativo-no-flutter).

## O que quer dizer “cozinha própria”

Quando um aplicativo comum quer um botão, ele **pede ao sistema** do celular. O Android entrega o botão dele, e o iPhone, o seu.

O Flutter não pede. Ele carrega dentro do aplicativo um **motor de desenho**, chamado Impeller, e pinta o botão ponto a ponto. O celular só empresta uma tela em branco. Daí vêm as marcas do Flutter:

- **A tela sai igual** em todos os aparelhos, inclusive nos antigos.
- **Você muda tudo.** Quer um botão em forma de livro? Ninguém impede.
- **O aplicativo pesa um pouco mais**, porque leva o motor de carona.
- **Novidade visual do sistema não chega sozinha.** Alguém precisa redesenhá-la.

O caminho de cada ponto da tela está em [como o Flutter desenha a tela](/conceitos/como-o-flutter-desenha-a-tela).

## Onde ele roda

| Destino | O que o seu Dart vira |
| --- | --- |
| Android e iPhone | Programa na língua do processador do celular |
| Windows, macOS e Linux | Programa na língua do processador do computador |
| Navegador | JavaScript ou WebAssembly, um formato rápido que os navegadores entendem |

Um código para todos não quer dizer **nenhum** ajuste. Câmera, avisos e teclado mudam de um lugar para outro. O grosso, telas e regras, é o mesmo.

> [!sim] Aprenda os dois na ordem certa
>
> Um pouco de Dart primeiro: variáveis, listas, funções. Uma semana disso poupa um mês de confusão, porque o erro de tela costuma ser um erro de linguagem disfarçado.

> [!nao] Decorar widgets antes de entender Dart
>
> A tela funciona enquanto você copia. No primeiro erro, não dá para saber se o problema é da peça ou da frase.

> [!atencao] Tutorial velho começa com outra linha
>
> Até pouco tempo, todo arquivo de tela abria com `import 'package:flutter/material.dart'`. Desde o Flutter 3.50, os botões e barras no estilo do Google moram em um pacote separado, o **`material_ui`**, e a linha antiga aparece riscada no editor. O resto do código quase sempre continua igual.
