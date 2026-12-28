> [!definicao]
>
> Um widget **`const`** é criado **uma única vez**, enquanto o aplicativo é montado, e o mesmo objeto é usado sempre. Quando a tela se redesenha, o Flutter percebe que nada mudou ali e **pula** aquele galho inteiro.

> [!analogia] O lacre intacto
>
> O fiscal confere os extintores do prédio. Se o **lacre está intacto**, ele não abre, não pesa e não testa: passa ao próximo. Se o lacre foi rompido, aí sim ele examina peça por peça. O `const` é o lacre. Ele não deixa o extintor mais forte. Ele deixa a **vistoria** mais curta.

```animacao
lacre-intacto-fl
```

## Onde escrever

```dart rodape.dart
import 'package:material_ui/material_ui.dart';

class Rodape extends StatelessWidget {
  const Rodape({super.key});

  @override
  Widget build(BuildContext context) {
    print('  build do Rodape');
    return const Padding(
      padding: EdgeInsets.all(8),
      child: Text('Aberto de segunda a sábado'),
    );
  }
}
```

Há dois `const` com papéis diferentes:

- No **construtor**, `const Rodape(...)` diz que a peça **pode** ser constante.
- No **uso**, `const Padding(...)` diz que ela **é**. Tudo o que está dentro vira constante também, sem repetir a palavra.

## O que acontece no redesenho

Uma tela com um contador é redesenhada três vezes. Em um caso, o rodapé é criado com `const Rodape()`. No outro, sem a palavra:

```text
Sem const, três desenhos:
  build do Rodape
  build do Rodape
  build do Rodape
Com const, três desenhos:
  build do Rodape
```

O texto na tela é idêntico nos dois casos. Mudou o trabalho.

O motivo está em uma comparação do Dart:

```dart main.dart
import 'package:flutter/widgets.dart';

Widget comConst() => const SizedBox(width: 8);
Widget semConst() => SizedBox(width: 8);

void main() {
  print(identical(comConst(), comConst()));
  print(identical(semConst(), semConst()));
}
```

```text
true
false
```

`identical` pergunta se é **o mesmo objeto** na memória. Com `const`, aquela linha devolve sempre o mesmo. Sem ele, cria um a cada passagem. E a primeira pergunta do Flutter, em [cada lugar da árvore](/conceitos/as-tres-arvores-do-flutter), é “é o mesmo objeto?”. Se for, acabou a conferência.

## Quando não dá

`const` exige que **tudo** seja conhecido antes de rodar:

```dart main.dart
import 'package:flutter/widgets.dart';

Widget linha(String titulo) => const Text(titulo);
```

```text
error - main.dart:3:43 - Arguments of a constant creation must be constant expressions. Try making the argument a valid constant, or use 'new' to call the constructor. - const_with_non_constant_argument
```

O título vem de fora, então a peça não pode ser constante. Deixe sem `const`, e não há nada errado nisso. Cores calculadas, textos com `$` e valores do tema caem no mesmo caso.

## O que const não impede

Uma peça `const` ainda é redesenhada quando:

- **ela mesma** tem estado e chama `setState`;
- ela **perguntou** algo com `of(context)`, e a resposta mudou. Um rodapé constante que lê a cor do tema acompanha a troca para o modo escuro.

O lacre evita a vistoria **de rotina**. Não impede que o próprio extintor dê um alarme.

## Sem const, com o mesmo efeito

O que vale é ser o mesmo objeto. Por isso, uma peça recebida pelo construtor também escapa:

```dart expansor.dart
import 'package:flutter/widgets.dart';

class Expansor extends StatefulWidget {
  const Expansor({super.key, required this.child});

  final Widget child;

  @override
  State<Expansor> createState() => _ExpansorState();
}

class _ExpansorState extends State<Expansor> {
  bool _aberto = false;

  @override
  Widget build(BuildContext context) {
    return GestureDetector(
      onTap: () => setState(() => _aberto = !_aberto),
      child: Align(heightFactor: _aberto ? 1 : 0.3, child: widget.child),
    );
  }
}
```

A cada toque, o `Expansor` roda o `build`. O `child` não foi criado ali: veio pronto da mãe e é o mesmo de antes. Tudo o que está dentro dele é pulado, seja uma linha ou uma tela inteira.

> [!sim] Deixe o analisador avisar
>
> A regra `prefer_const_constructors` aponta onde cabe um `const`. Ela não vem ligada no `flutter_lints`. Acrescente-a em `analysis_options.yaml`, e `dart fix --apply` escreve a palavra por você.

> [!nao] Tratar const como remédio para tela lenta
>
> Em uma tela pequena, a diferença não se vê. Se está travando, [meça antes](/conceitos/reconstrucoes-desnecessarias-no-flutter). O culpado costuma ser uma lista sem `builder` ou uma imagem gigante.

> [!atencao] const no construtor já ajuda quem usa
>
> Escreva o construtor das suas peças com `const` sempre que os campos forem `final`. Você pode nunca usar a versão constante, mas quem colocar a sua peça dentro de outra constante só consegue se o construtor permitir.
