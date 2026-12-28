> [!definicao]
>
> O **`==`** pergunta “**são iguais?**”. Nas suas classes, a resposta de fábrica é “só se forem **o mesmo objeto**”. Para comparar pelo conteúdo, você reescreve o `==`. E, junto, o **`hashCode`**, um número que resume o objeto e que `Set` e `Map` usam para achar as coisas.

> [!analogia] Dois exemplares do mesmo livro
>
> Há duas cópias de “Iracema” na estante. São **iguais**? Para quem quer ler, sim: mesmo texto. Para o bibliotecário que cobra uma devolução, não: ele quer **aquele** exemplar, com a mancha de café. A resposta depende da pergunta. O Dart, sem instrução, pensa como o bibliotecário.

```animacao
dois-exemplares-fl
```

## A surpresa

```dart main.dart
class Codigo {
  Codigo(this.isbn);
  final String isbn;
}

void main() {
  final a = Codigo('978-85');
  final b = Codigo('978-85');

  print(a == b);
  print(a == a);
  print({a, b}.length);
}
```

```text
false
true
2
```

Mesmo código, e o Dart diz que são diferentes. O `Set` guardou os dois.

## Comparar pelo conteúdo

```dart main.dart
class Codigo {
  const Codigo(this.isbn, this.edicao);
  final String isbn;
  final int edicao;

  @override
  bool operator ==(Object other) =>
      other is Codigo && other.isbn == isbn && other.edicao == edicao;

  @override
  int get hashCode => Object.hash(isbn, edicao);
}

void main() {
  final a = Codigo('978-85', 1);
  final b = Codigo('978-85', 1);

  print(a == b);
  print({a, b}.length);
  print(identical(a, b));
}
```

```text
true
1
false
```

- **`other is Codigo`** vem primeiro: do outro lado pode haver qualquer coisa.
- **`Object.hash`** mistura os campos em um número. Para muitos campos, há o `Object.hashAll([...])`.
- **`identical`** continua sendo a pergunta do bibliotecário: é **o mesmo**?

## Por que o hashCode vai junto

Um `Set` é um armário com gavetas numeradas. O `hashCode` diz **em qual gaveta** olhar. Só dentro dela ele usa o `==`. Se dois objetos iguais dão números diferentes, o armário procura na gaveta errada:

```dart main.dart
class Codigo {
  Codigo(this.isbn);
  final String isbn;

  @override
  bool operator ==(Object other) => other is Codigo && other.isbn == isbn;
}

void main() {
  final cadastrados = {Codigo('978-85')};
  print(Codigo('978-85') == cadastrados.first);
  print(cadastrados.contains(Codigo('978-85')));
}
```

```text
true
false
```

São iguais, e o conjunto jura que não tem. O analisador percebe esse esquecimento e avisa, com a regra `hash_and_equals`.

A regra completa: **iguais têm o mesmo hashCode**. O contrário não vale. Dois diferentes podem cair na mesma gaveta, e o `==` resolve.

## Listas, conjuntos e mapas

```dart main.dart
import 'package:collection/collection.dart';

void main() {
  print([1, 2] == [1, 2]);
  print(const ListEquality<int>().equals([1, 2], [1, 2]));
  print(const DeepCollectionEquality().equals({'a': [1]}, {'a': [1]}));
}
```

```text
false
true
true
```

Coleções também comparam pela identidade. O pacote `collection` compara pelo conteúdo, e o **`DeepCollectionEquality`** entra nas de dentro. No Flutter há prontos o `listEquals`, o `setEquals` e o `mapEquals`.

## Menos trabalho

| Caminho | Como | Bom para |
| --- | --- | --- |
| [Record](/conceitos/records-em-dart) | `(isbn: '978', edicao: 1)` | Um grupinho de valores, sem métodos |
| À mão | Como acima | Uma ou duas classes |
| Pacote `equatable` | Lista os campos em `props` | Várias classes simples |
| [Freezed](/conceitos/freezed-no-flutter) | Gera o código por você | Modelos do aplicativo |

> [!sim] Compare o que identifica
>
> Um `Livro` pode ser igual a outro pelo código, sem olhar o resto. Ou pelo conteúdo inteiro. Escolha uma regra, escreva em uma frase na documentação e siga.

> [!nao] Campo que muda dentro do hashCode
>
> Se `isbn` puder trocar depois de o objeto entrar em um `Set`, ele fica na gaveta velha e some. Use só campos `final`.

> [!atencao] Isso mexe com a tela
>
> Ferramentas de estado do Flutter comparam o valor novo com o velho para decidir se redesenham. Sem `==`, um estado igual parece novo, e a tela trabalha à toa. Com um `==` que esquece um campo, acontece o pior: o dado muda, e a tela **não atualiza**.
