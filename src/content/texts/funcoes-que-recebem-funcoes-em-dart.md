> [!definicao]
>
> No Dart, uma função é um **valor**: dá para guardar, devolver e **entregar a outra função**. A que recebe decide **quando** chamar. A função entregue costuma ser chamada de ***callback***: “chame de volta quando precisar”.

> [!analogia] A batedeira e as pás
>
> A batedeira sabe girar, e só. A pá de arame bate claras. O gancho sova pão. A massa de bolo pede a pá larga. Ninguém compra três batedeiras: a parte que muda **se encaixa**. A função que recebe é o motor. A função entregue é a pá.

```animacao
pas-da-batedeira-fl
```

## Encaixar uma pá

```dart main.dart
void paraCada(List<String> titulos, void Function(String) fazer) {
  for (final titulo in titulos) {
    fazer(titulo);
  }
}

void main() {
  final titulos = ['Iracema', 'Helena'];

  paraCada(titulos, (t) => print('Limpar $t'));
  paraCada(titulos, (t) => print('Etiquetar $t'));
}
```

```text
Limpar Iracema
Limpar Helena
Etiquetar Iracema
Etiquetar Helena
```

`void Function(String)` é o **formato do encaixe**: qualquer função que receba um texto e não devolva nada. O percurso foi escrito uma vez. O trabalho mudou.

O próprio Dart faz isso o tempo todo: `where` recebe a pergunta, `map` recebe a transformação, `sort` recebe a comparação.

## Entregar ou executar?

A diferença são dois parênteses:

```dart main.dart
void avisar() => print('avisei!');

void depois(void Function() acao) {
  print('preparando...');
  acao();
}

void main() {
  depois(avisar);
}
```

```text
preparando...
avisei!
```

`avisar` **sem** parênteses é a função, inteira, na mão. `avisar()` é o **resultado** dela. Usar o nome puro no lugar de `() => avisar()` chama-se ***tear-off***, “destacar”.

Trocar um pelo outro costuma nem compilar:

```dart main.dart
void avisar() => print('avisei!');

void depois(void Function() acao) => acao();

void main() {
  depois(avisar());
}
```

```text
error - main.dart:6:10 - This expression has a type of 'void' so its value can't be used. Try checking to see if you're using the correct API; there might be a function or call that returns void you didn't expect. Also check type parameters and variables which might also be void. - use_of_void_result
```

O `depois` esperava uma função e recebeu o “nada” que `avisar()` devolve.

## Como as peças do Flutter conversam

O botão não sabe o que o seu aplicativo faz. Ele só promete: “quando tocarem, eu chamo”. Peças suas fazem igual:

```dart nota_do_livro.dart
import 'package:material_ui/material_ui.dart';

class NotaDoLivro extends StatelessWidget {
  const NotaDoLivro({super.key, required this.nota, required this.aoMudar});

  final int nota;
  final ValueChanged<int> aoMudar;

  @override
  Widget build(BuildContext context) {
    return Row(
      children: [
        for (var n = 1; n <= 5; n++)
          IconButton(
            tooltip: 'Nota $n',
            icon: Icon(n <= nota ? Icons.star : Icons.star_border),
            onPressed: () => aoMudar(n),
          ),
      ],
    );
  }
}
```

A peça **mostra** a nota e **avisa** quando alguém escolhe outra. Quem guarda o valor é quem a usa. Um teste, que toca na quarta estrela, confirma:

```dart nota_do_livro_test.dart
import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';
import 'nota_do_livro.dart';

void main() {
  testWidgets('avisa a nota escolhida', (tester) async {
    await tester.pumpWidget(
      MaterialApp(
        home: Scaffold(
          body: NotaDoLivro(nota: 2, aoMudar: (n) => print('escolheu $n')),
        ),
      ),
    );
    await tester.tap(find.byTooltip('Nota 4'));
  });
}
```

```text
escolheu 4
```

| Nome no Flutter | É o mesmo que | Uso comum |
| --- | --- | --- |
| `VoidCallback` | `void Function()` | Toque em botão |
| `ValueChanged<T>` | `void Function(T)` | Campo, seletor, nota |
| `WidgetBuilder` | `Widget Function(BuildContext)` | Montar uma tela quando for preciso |

> [!sim] Nome que diz o momento
>
> `aoMudar`, `aoTocar`, ou, em inglês, `onChanged`, `onPressed`. Quem usa a peça lê e já sabe quando será chamado.

> [!nao] Avisar durante o desenho
>
> Chamar o callback direto dentro do `build` faz a peça mandar o pai se redesenhar enquanto ainda está sendo desenhada. O Flutter reclama. Avise em resposta a um toque, e não ao desenhar.

> [!atencao] null desliga o botão
>
> No Flutter, `onPressed: null` deixa o botão apagado, sem resposta ao toque. Por isso é comum ver `onPressed: podeReservar ? reservar : null`. Uma função vazia, `() {}`, é diferente: o botão parece funcionar e não faz nada.
