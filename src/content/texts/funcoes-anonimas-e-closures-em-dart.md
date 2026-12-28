> [!definicao]
>
> Uma **função anônima** é uma função **sem nome**, escrita ali onde é necessária. Quando ela usa variáveis **de fora** e continua lembrando delas mais tarde, chama-se **closure** (“fechamento”).

> [!analogia] O cartão fidelidade
>
> O café entrega um cartão: “a cada 5, um grátis”. Você o leva na carteira, e **ele carrega os seus carimbos**. O café não precisa lembrar de você. Outro cliente tem outro cartão, com outra conta. A closure é o cartão: uma função que anda com a própria memória no bolso.

```animacao
cartao-fidelidade-fl
```

## Sem nome

```dart main.dart
void main() {
  final saudar = (String nome) {
    return 'Oi, $nome!';
  };
  final dobro = (int n) => n * 2;

  print(saudar('Bia'));
  print(dobro(21));
}
```

```text
Oi, Bia!
42
```

É uma função comum, sem o nome antes dos parênteses. Aqui ela foi guardada em variáveis só para você ver que **dá**. O editor até sugere, com razão, dar um nome a ela nesse caso. O uso normal é entregá-la direto a quem precisa:

```dart main.dart
void main() {
  final titulos = ['Iracema', 'Vidas Secas', 'Helena'];
  final curtos = titulos.where((t) => t.length <= 7);
  print(curtos.toList());
}
```

```text
[Iracema, Helena]
```

`(t) => t.length <= 7` é a pergunta que o `where` faz a cada título.

## Com memória

```dart main.dart
String Function() cartao(String dono) {
  var carimbos = 0;
  return () {
    carimbos++;
    return '$dono: $carimbos de 5';
  };
}

void main() {
  final bia = cartao('Bia');
  final caio = cartao('Caio');

  print(bia());
  print(bia());
  print(caio());
}
```

```text
Bia: 1 de 5
Bia: 2 de 5
Caio: 1 de 5
```

A função `cartao` já terminou, e `carimbos` deveria ter sumido com ela. Não sumiu, porque a função devolvida ainda usa. Cada chamada de `cartao` cria **outro** cartão, com a própria conta.

O tipo `String Function()` se lê: “uma função sem parâmetros, que devolve `String`”.

## Lembra da variável, e não do valor

```dart main.dart
void main() {
  var aviso = 'Biblioteca aberta';
  void mostrar() => print(aviso);

  mostrar();
  aviso = 'Biblioteca fechada';
  mostrar();
}
```

```text
Biblioteca aberta
Biblioteca fechada
```

Funções com nome, criadas dentro de outra, também são closures. E esta não tirou uma foto do texto. Ela olha para a **mesma variável**, e vê o que estiver lá na hora.

Quem vem de outra linguagem pode temer o `for`. No Dart, cada volta cria uma variável **nova**, e cada função guarda a sua:

```dart main.dart
void main() {
  final acoes = <void Function()>[];
  for (var i = 1; i <= 3; i++) {
    acoes.add(() => print('Estante $i'));
  }
  for (final acao in acoes) {
    acao();
  }
}
```

```text
Estante 1
Estante 2
Estante 3
```

Em JavaScript antigo, com `var`, as três diriam o mesmo número.

## No Flutter

Quase todo toque é uma closure:

```dart botao.dart
import 'package:material_ui/material_ui.dart';

class BotaoReservar extends StatelessWidget {
  const BotaoReservar({super.key, required this.titulo, required this.reservar});

  final String titulo;
  final void Function(String titulo) reservar;

  @override
  Widget build(BuildContext context) {
    return FilledButton(
      onPressed: () => reservar(titulo),
      child: const Text('Reservar'),
    );
  }
}
```

A função em `onPressed` só roda no toque, talvez minutos depois. E ainda sabe qual é o `titulo`.

> [!sim] Curta, ou com nome
>
> Três linhas ali mesmo, tudo bem. Passou disso, dê um nome à função e entregue o nome. O código em volta volta a caber na vista.

> [!nao] onPressed: reservar(titulo)
>
> Sem o `() =>`, você **chama** a função em vez de entregá-la. Se ela não devolve nada, o compilador recusa. Se devolver algo que sirva, ela roda na hora do desenho, sem ninguém tocar.

> [!atencao] A memória tem dono
>
> Enquanto a closure existir, tudo o que ela lembra continua ocupando espaço. Um aviso registrado em um lugar que dura para sempre segura a tela inteira junto. Por isso telas cancelam seus avisos no `dispose`. Veja [memória e vazamentos](/conceitos/memoria-e-vazamentos-no-flutter).
