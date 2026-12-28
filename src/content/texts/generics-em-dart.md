> [!definicao]
>
> **Generics** são tipos com um **espaço em aberto**, escrito entre `< >`. `List<String>` é uma lista **de textos**. Quem cria a classe deixa o espaço, chamado em geral de **`T`**. Quem usa preenche.

> [!analogia] O estojo do instrumento
>
> A fábrica faz estojos com alça, fecho e forro. O desenho é **um só**. O que muda é o **molde de dentro**: para violino, para flauta, para trompete. O estojo de violino não fecha com uma flauta torta dentro. O generic é o projeto do estojo. O `<Violino>` é o molde.

```animacao
estojo-do-instrumento-fl
```

## Você já usa

```dart main.dart
void main() {
  final titulos = <String>['Iracema'];
  titulos.add(128);
}
```

```text
error - main.dart:3:15 - The argument type 'int' can't be assigned to the parameter type 'String'.  - argument_type_not_assignable
```

A lista sabe o que guarda, e por isso `titulos.first.toUpperCase()` funciona sem conferir nada.

## Uma classe com espaço

O Sebinho mostra livros em páginas de dez. Leitores e multas também. O mecanismo é igual:

```dart main.dart
class Pagina<T>(final List<T> itens, final int total) {
  bool get temMais => itens.length < total;

  Pagina<R> trocar<R>(R Function(T item) f) =>
      Pagina(itens.map(f).toList(), total);
}

void main() {
  final livros = Pagina(['Iracema', 'Helena'], 40);
  print(livros.temMais);

  final tamanhos = livros.trocar((t) => t.length);
  print(tamanhos.itens);
  print(tamanhos.runtimeType);
}
```

```text
true
[7, 6]
Pagina<int>
```

- **`Pagina<T>`**: “página de alguma coisa”.
- Na criação, ninguém escreveu o tipo. O Dart viu textos e entendeu `Pagina<String>`.
- **`trocar<R>`** é um método com o próprio espaço: entra página de `T`, sai página de `R`.

## Função com espaço

```dart main.dart
T primeiroOu<T>(List<T> itens, bool Function(T) serve, {required T reserva}) {
  for (final item in itens) {
    if (serve(item)) return item;
  }
  return reserva;
}

void main() {
  final n = primeiroOu([3, 8, 12], (n) => n > 5, reserva: 0);
  print(n.isEven);
}
```

```text
true
```

O que entra decide o que sai. Com números, `n` é `int`, e `isEven` está disponível.

## Por que não dynamic?

Com `dynamic` também serviria para tudo. Só que o tipo **se perde**, e o erro só aparece rodando. O generic guarda a informação do começo ao fim.

## Limitar com extends

Às vezes, não serve qualquer tipo. Para achar o maior, os itens precisam saber se comparar:

```dart main.dart
T maior<T extends Comparable<T>>(List<T> itens) =>
    itens.reduce((a, b) => a.compareTo(b) >= 0 ? a : b);

void main() {
  print(maior(['Helena', 'Iracema']));
  print(maior([DateTime.utc(2026), DateTime.utc(1999)]).year);
}
```

```text
Iracema
2026
```

**`T extends Comparable<T>`** se lê: “qualquer tipo, **desde que** saiba se comparar”. Dentro da função, o `compareTo` fica liberado. Uma lista de algo sem comparação nem compila.

## O tipo não some

```dart main.dart
void main() {
  final Object coisa = <String>['Iracema'];
  print(coisa is List<String>);
  print(coisa is List<int>);
}
```

```text
true
false
```

No Dart, a lista **lembra** do seu tipo com o programa rodando. Em Java e Kotlin, em geral, essa informação é apagada ao compilar.

| Letra, por costume | Quer dizer |
| --- | --- |
| `T` | Tipo qualquer |
| `E` | Elemento de coleção |
| `K`, `V` | Chave e valor |
| `R` | Resultado |

São só nomes. Com dois ou três espaços, um nome inteiro, como `Item`, lê melhor.

> [!sim] Espere a segunda vez
>
> Escreva a página de livros. Quando surgir a de leitores, e o código for igual, transforme em `Pagina<T>`. Antes disso, você está adivinhando.

> [!nao] Lista sem tipo
>
> `List itens` quer dizer `List<dynamic>`: a conferência sumiu. O lint `no_raw_types`, do Dart 3.13, avisa quando isso escapa.

> [!atencao] Lista de gatos é lista de animais?
>
> No Dart, sim: `List<Livro>` é aceita onde se pede `List<Item>`. É prático, com um risco: se alguém puser uma `Revista` ali, o programa cai, porque a lista de verdade só aceita livros. Quem só vai **ler** deve pedir `Iterable<Item>`, que não tem como acrescentar.
