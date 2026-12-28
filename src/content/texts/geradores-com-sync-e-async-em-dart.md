> [!definicao]
>
> Um **gerador** é uma função que devolve **vários** valores, **um de cada vez**. Em vez do `return`, ela usa **`yield`** (“entregar”): solta um valor, **pausa** e continua dali quando pedirem o próximo. Com **`sync*`**, os valores saem na hora do pedido. Com **`async*`**, podem demorar.

> [!analogia] Um capítulo por noite
>
> Na hora de dormir, a avó conta **um capítulo**. Marca a página e apaga a luz. Na noite seguinte, retoma de onde parou. Ela não lê o livro inteiro de uma vez, nem começa do início. E, se a criança perder o interesse, os capítulos que faltam **nunca são lidos**.

```animacao
um-capitulo-por-noite-fl
```

## Na hora: sync*

```dart main.dart
Iterable<String> capitulos() sync* {
  print('(abre o livro)');
  yield 'Capítulo 1';
  print('(vira a página)');
  yield 'Capítulo 2';
  print('(fecha o livro)');
}

void main() {
  final historia = capitulos();
  print('Ainda não começou.');

  for (final capitulo in historia) {
    print(capitulo);
  }
}
```

```text
Ainda não começou.
(abre o livro)
Capítulo 1
(vira a página)
Capítulo 2
(fecha o livro)
```

Olhe a primeira linha da saída. Chamar `capitulos()` **não executou nada**. O livro só abriu quando o `for` pediu o primeiro. E a leitura e o uso se **alternam**: um capítulo, uma volta do `for`.

**`Iterable`** é o nome do Dart para “algo que dá para percorrer”. Uma lista é um deles.

## Sem fim, e sem travar

Como só se calcula o que foi pedido, a sequência pode ser infinita:

```dart main.dart
Iterable<DateTime> sabados(DateTime inicio) sync* {
  var dia = inicio;
  while (true) {
    if (dia.weekday == DateTime.saturday) yield dia;
    dia = DateTime(dia.year, dia.month, dia.day + 1);
  }
}

void main() {
  for (final d in sabados(DateTime(2026, 12, 28)).take(3)) {
    print('${d.day}/${d.month}/${d.year}');
  }
}
```

```text
2/1/2027
9/1/2027
16/1/2027
```

`take(3)` pede três e vai embora. O `while (true)` fica pausado para sempre, sem gastar nada. Com `toList()` no lugar, o programa nunca terminaria.

## Com espera: async*

Troque `sync*` por **`async*`**, e a função pode usar `await` entre um valor e outro. O resultado é um **`Stream`**, uma sequência que chega **com o tempo**:

```dart main.dart
Stream<int> contagem(int de) async* {
  for (var n = de; n > 0; n--) {
    yield n;
    await Future.delayed(const Duration(milliseconds: 200));
  }
}

Future<void> main() async {
  await for (final n in contagem(3)) {
    print('Fecha em $n');
  }
  print('Fechado');
}
```

```text
Fecha em 3
Fecha em 2
Fecha em 1
Fechado
```

Para percorrer um `Stream`, o `for` ganha um **`await`**: a cada volta, ele espera o próximo chegar. Há mais em [async\* com geradores](/conceitos/async-com-geradores-em-dart).

| | `sync*` | `async*` |
| --- | --- | --- |
| Devolve | `Iterable` | `Stream` |
| Pode usar `await`? | Não | Sim |
| Percorre-se com | `for` | `await for` |
| Exemplo | Datas, combinações, páginas | Relógio, progresso, mensagens |

## Entregar o que é de outro

**`yield*`** passa adiante uma sequência inteira. Com ele, uma função pode chamar a si mesma e percorrer uma árvore de assuntos:

```dart main.dart
class Assunto {
  Assunto(this.nome, [this.filhos = const []]);
  final String nome;
  final List<Assunto> filhos;
}

Iterable<String> nomes(Assunto a, [String recuo = '']) sync* {
  yield '$recuo${a.nome}';
  for (final filho in a.filhos) {
    yield* nomes(filho, '$recuo  ');
  }
}

void main() {
  final acervo = Assunto('Literatura', [
    Assunto('Romance', [Assunto('Regional')]),
    Assunto('Poesia'),
  ]);
  nomes(acervo).forEach(print);
}
```

```text
Literatura
  Romance
    Regional
  Poesia
```

> [!sim] Gerador para sequência com regra
>
> Datas, páginas, combinações: quando montar a lista inteira é desperdício, ou quando ela não tem fim.

> [!nao] Percorrer duas vezes achando que é de graça
>
> Cada `for` **recomeça** o gerador do zero e refaz as contas. Se vai usar mais de uma vez, guarde com `toList()`.

> [!atencao] O asterisco não é enfeite
>
> `async` devolve **um** valor no futuro. `async*` devolve **muitos**. Esqueceu o asterisco e usou `yield`? O compilador acusa. Lembre assim: o asterisco é um “vários”.
