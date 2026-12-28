> [!definicao]
>
> Uma **`extension`** pendura **métodos novos** em um tipo que já existe, mesmo que não seja seu. Um **`extension type`** embrulha um valor em um **tipo novo**, só para o compilador, sem criar um objeto a mais.

> [!analogia] Gancho adesivo e capa de documento
>
> O **gancho adesivo** cola na parede do apartamento alugado. Você ganha um lugar para o casaco sem furar nada, e a parede é a mesma. É a `extension`. A **capa** do passaporte deixa claro, na gaveta, que aquilo é um passaporte, e não a caderneta do banco. Por dentro, é papel igual. É o `extension type`.

```animacao
gancho-e-capa-fl
```

## extension: o gancho

```dart main.dart
extension TextoDoSebinho on String {
  String get iniciais =>
      split(' ').where((p) => p.isNotEmpty).map((p) => p[0].toUpperCase()).join();

  String cortar(int maximo) =>
      length <= maximo ? this : '${substring(0, maximo)}...';
}

void main() {
  print('machado de assis'.iniciais);
  print('Memórias Póstumas de Brás Cubas'.cortar(17));
}
```

```text
MDA
Memórias Póstumas...
```

`iniciais` parece nascer com a `String`. Dentro da extensão, **`this`** é o próprio texto.

Serve bem para números e datas:

```dart main.dart
extension Prazo on DateTime {
  DateTime maisDias(int n) => DateTime(year, month, day + n);
  bool mesmoDia(DateTime outra) =>
      year == outra.year && month == outra.month && day == outra.day;
}

void main() {
  final hoje = DateTime(2026, 12, 28);
  print(hoje.maisDias(14));
  print(hoje.mesmoDia(DateTime(2026, 12, 28, 18, 30)));
}
```

```text
2027-01-11 00:00:00.000
true
```

Três limites:

- Ela **não guarda** dados: nada de campos novos.
- Ela **não substitui** um método que já existe. Se o tipo já tem `cortar`, vale o dele.
- Ela é decidida **ao compilar**, pelo tipo escrito. Em uma variável `dynamic`, não funciona.

O pacote `collection` é, em boa parte, isso: `sortedBy` e `groupListsBy` são extensões sobre `Iterable`.

## extension type: a capa

Centavos e dias são números. Trocar um pelo outro compila, e a conta sai errada:

```dart main.dart
extension type const Centavos(int valor) {
  Centavos operator +(Centavos outro) => Centavos(valor + outro.valor);
  String get emReais => 'R\$ ${(valor / 100).toStringAsFixed(2)}';
}

extension type const Dias(int valor);

Centavos multa(Dias atraso) => Centavos(atraso.valor * 75);

void main() {
  print(multa(Dias(4)).emReais);
  print(multa(Centavos(500)));
}
```

```text
error - main.dart:12:15 - The argument type 'Centavos' can't be assigned to the parameter type 'Dias'.  - argument_type_not_assignable
```

Sem a última linha, funciona:

```dart main.dart
extension type const Centavos(int valor) {
  Centavos operator +(Centavos outro) => Centavos(valor + outro.valor);
  String get emReais => 'R\$ ${(valor / 100).toStringAsFixed(2)}';
}

extension type const Dias(int valor);

Centavos multa(Dias atraso) => Centavos(atraso.valor * 75);

void main() {
  print((multa(Dias(4)) + Centavos(50)).emReais);
}
```

```text
R$ 3.50
```

O tipo só oferece o que **você** escreveu. Não dá para multiplicar centavos por centavos, porque ninguém definiu isso. E o `'R$ 3.50'` com ponto é proposital: para o formato brasileiro, use o [intl](/conceitos/numeros-dinheiro-e-datas-em-dart).

## A capa some

```dart main.dart
extension type const Centavos(int valor);

void main() {
  final dynamic preco = Centavos(500);
  print(preco is int);
  print(preco.runtimeType);
  print(Centavos(500) == 500);
}
```

```text
true
int
true
```

Com o programa rodando, é um `int` puro. Por isso ele **não custa nada** em memória. E por isso a proteção tem limite: passou por `dynamic`, a capa caiu.

| | `extension` | `extension type` | Classe |
| --- | --- | --- | --- |
| Cria um tipo novo? | Não | Sim, só ao compilar | Sim |
| Esconde os métodos do original? | Não | **Sim** | Sim |
| Objeto a mais na memória? | Não | Não | Sim |
| Protege com o programa rodando? | Não | Não | **Sim** |

> [!sim] Códigos com capa própria
>
> `IdLivro` e `IdLeitor`, em volta de `String`, impedem emprestar um leitor para um livro. É o uso que mais paga.

> [!nao] Extensão para tudo
>
> Um gancho em cada parede vira bagunça. Se o método é regra do Sebinho, ele pertence a uma classe do Sebinho, e não a `String`.

> [!atencao] Duas extensões, o mesmo nome
>
> Se dois pacotes penduram um método igual no mesmo tipo, o compilador pede que você escolha. Use `hide` no `import`, ou diga qual: `TextoDoSebinho(titulo).cortar(17)`.
