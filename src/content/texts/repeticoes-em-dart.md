> [!definicao]
>
> Uma **repetição** (ou **laço**, *loop*) executa o mesmo trecho **várias vezes**. O **`for`** serve quando você sabe por onde passar. O **`while`** serve quando você só sabe **a hora de parar**.

> [!analogia] A escada, degrau a degrau
>
> Para subir, você faz sempre o mesmo movimento. Em uma escada de prédio, dá para contar: “doze degraus”. É o `for`. No escuro, você sobe **enquanto** o pé achar degrau. É o `while`. Nos dois casos, o importante é o mesmo: saber quando parar. Quem erra a conta pisa no degrau que não existe.

```animacao
escada-degrau-a-degrau-fl
```

## Passar por cada item

```dart main.dart
void main() {
  final fila = ['Bia', 'Caio', 'Duda'];

  for (final pessoa in fila) {
    print('Avisar $pessoa');
  }
}
```

```text
Avisar Bia
Avisar Caio
Avisar Duda
```

Leia: “para cada pessoa na fila”. Não há contador para errar. É a forma mais usada.

Quer também a posição? Use **`indexed`**:

```dart main.dart
void main() {
  final fila = ['Bia', 'Caio', 'Duda'];

  for (final (posicao, pessoa) in fila.indexed) {
    print('${posicao + 1}. $pessoa');
  }
}
```

```text
1. Bia
2. Caio
3. Duda
```

Listas começam em **zero**. Por isso o `+ 1` na hora de mostrar.

## Contar

```dart main.dart
void main() {
  for (var dia = 1; dia <= 3; dia++) {
    print('Dia $dia');
  }
}
```

```text
Dia 1
Dia 2
Dia 3
```

São três partes: **onde começa**, **até quando vai** e **o que muda** a cada volta. `dia++` soma um.

O deslize clássico é usar `<=` com o tamanho da lista. Uma lista de 3 itens vai de 0 a 2, e a posição 3 é o degrau que não existe:

```dart main.dart
void main() {
  final fila = ['Bia', 'Caio', 'Duda'];
  for (var i = 0; i <= fila.length; i++) {
    print(fila[i]);
  }
}
```

```text
Bia
Caio
Duda
Unhandled exception:
RangeError (length): Invalid value: Not in inclusive range 0..2: 3
...
```

## Repetir até algo acontecer

```dart main.dart
void main() {
  var caixas = 0;
  var livros = 53;

  while (livros > 0) {
    livros -= 20;
    caixas++;
  }
  print('$caixas caixas');
}
```

```text
3 caixas
```

O `while` pergunta **antes** de cada volta, e pode nem começar. O `do { } while (…)` pergunta **depois**, e roda pelo menos uma vez.

## Sair e pular

```dart main.dart
void main() {
  final paginas = [120, 0, 340, 980, 75];

  for (final total in paginas) {
    if (total == 0) continue;
    if (total > 900) break;
    print('Conferir $total páginas');
  }
}
```

```text
Conferir 120 páginas
Conferir 340 páginas
```

- **`continue`** pulou o `0` e foi para o próximo.
- **`break`** encerrou tudo no `980`. O `75` nem foi olhado.

## Não serre o degrau em que está

```dart main.dart
void main() {
  final reservas = ['Bia', 'cancelada', 'Caio'];

  for (final reserva in reservas) {
    if (reserva == 'cancelada') reservas.remove(reserva);
  }
}
```

```text
Unhandled exception:
Concurrent modification during iteration: Instance(length:2) of '_GrowableList'.
#0      ListIterator.moveNext (dart:_internal/iterable.dart:366:7)
...
```

*Concurrent modification* quer dizer que a lista mudou enquanto era percorrida. O Dart prefere parar a pular um item calado. O conserto é uma linha só: `reservas.removeWhere((r) => r == 'cancelada');`.

> [!sim] Diga o que quer, e não como
>
> Se a repetição só escolhe, transforma ou soma itens, há métodos com nome próprio, como `where` e `map`. Estão em [Iterable e transformações](/conceitos/iterable-e-transformacoes-em-dart).

> [!nao] while sem saída
>
> Se nada dentro do laço muda a resposta, ele nunca termina. No Flutter, a tela congela inteira, porque o desenho espera a sua conta acabar.

> [!atencao] Laço curto na tela, laço longo fora dela
>
> Desenhar um quadro a 60 por segundo dá uns 16 milissegundos para tudo. Percorrer mil itens cabe folgado. Percorrer milhões, fazendo conta em cada um, pode não caber. Aí o trabalho vai para um [isolate](/conceitos/isolates-em-dart), que roda ao lado sem travar a tela.
