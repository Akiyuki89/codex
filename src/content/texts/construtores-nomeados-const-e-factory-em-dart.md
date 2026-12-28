> [!definicao]
>
> Um **construtor nomeado** é um segundo jeito de criar, com nome próprio: `Livro.usado(...)`. Um construtor **`const`** permite objetos que já nascem prontos na compilação. Um **`factory`** é um construtor que pode **escolher o que entregar**, inclusive algo que já existia.

> [!analogia] O balcão da segunda via
>
> Você vai ao balcão pedir um documento. Pode ser **primeira via**, com a certidão na mão, ou **segunda via**, só com o número: são pedidos com nomes diferentes. E o atendente às vezes nem imprime: abre a gaveta e entrega o que **já estava pronto**. Você pediu e recebeu. Como ele fez, é problema dele. Isso é o `factory`.

```animacao
balcao-segunda-via-fl
```

## Com nome

```dart main.dart
class Multa {
  const Multa(this.centavos);
  const Multa.zero() : centavos = 0;
  Multa.porDias(int dias) : centavos = dias * 75;

  final int centavos;
}

void main() {
  print(const Multa.zero().centavos);
  print(Multa.porDias(4).centavos);
}
```

```text
0
300
```

`Multa.porDias(4)` se explica. `Multa(4)` deixaria a dúvida: quatro dias ou quatro centavos?

O próprio Dart faz isso: `DateTime.now()`, `DateTime.utc(...)`, `List.filled(...)`.

## A escrita curta do 3.13

Repetir o nome da classe a cada construtor cansa. Desde o Dart 3.13, dentro da classe, **`new`** ocupa o lugar dele:

```dart main.dart
class Multa {
  const new(this.centavos);
  const new zero() : centavos = 0;
  new porDias(int dias) : centavos = dias * 75;

  final int centavos;
}

void main() => print(Multa.porDias(4).centavos);
```

```text
300
```

Quem usa a classe não percebe diferença.

## const: o mesmo objeto, sempre

Se todos os campos são `final`, o construtor pode ser `const`. Aí, dois pedidos iguais recebem **o mesmo objeto**:

```dart main.dart
class Etiqueta {
  const Etiqueta(this.texto);
  final String texto;
}

void main() {
  print(identical(const Etiqueta('novo'), const Etiqueta('novo')));
  print(identical(Etiqueta('novo'), Etiqueta('novo')));
}
```

```text
true
false
```

Preste atenção na segunda linha. Ter um construtor `const` **não basta**: é preciso escrever `const` na hora de criar, ou estar dentro de algo que já é `const`. É por isso que o editor insiste em sugerir a palavra nas peças do Flutter.

## factory: o atendente decide

Um construtor comum **sempre** cria um objeto novo daquela classe. O `factory` usa `return` e entrega o que quiser:

```dart main.dart
class Genero {
  Genero._(this.nome);

  factory Genero(String nome) {
    final chave = nome.trim().toLowerCase();
    return _gaveta.putIfAbsent(chave, () => Genero._(chave));
  }

  static final _gaveta = <String, Genero>{};
  final String nome;
}

void main() {
  final a = Genero('Romance');
  final b = Genero(' romance ');
  print(identical(a, b));
}
```

```text
true
```

O primeiro pedido criou. O segundo **abriu a gaveta**. O construtor de verdade, `Genero._`, está escondido pelo sublinhado.

## fromJson: o mais comum

A resposta do servidor é um mapa. Um `factory` confere e monta:

```dart main.dart
class Livro {
  const Livro({required this.titulo, required this.paginas});

  factory Livro.fromJson(Map<String, dynamic> json) => switch (json) {
    {'titulo': final String titulo, 'paginas': final int paginas} => Livro(
      titulo: titulo,
      paginas: paginas,
    ),
    _ => throw FormatException('Livro inválido: $json'),
  };

  final String titulo;
  final int paginas;
}

void main() {
  print(Livro.fromJson({'titulo': 'Iracema', 'paginas': 128}).titulo);
  try {
    Livro.fromJson({'titulo': 'Helena', 'paginas': 'cem'});
  } on FormatException catch (e) {
    print(e.message);
  }
}
```

```text
Iracema
Livro inválido: {titulo: Helena, paginas: cem}
```

O molde só aceita o mapa se os **dois** campos existirem e tiverem o tipo certo. O segundo livro foi barrado na porta.

| Preciso de | Use |
| --- | --- |
| Outro jeito de preencher os campos | Construtor nomeado |
| Objeto fixo, conhecido antes | `const` |
| Reaproveitar um que já existe | `factory` |
| Conferir antes e talvez recusar | `factory` |
| Esperar por algo, como o servidor | Método `static` com `Future` |

> [!sim] Um nome que diz a origem
>
> `Livro.fromJson`, `Livro.vazio`, `Data.deTexto`. Quem lê a chamada sabe de onde vieram os dados.

> [!nao] Esperar dentro do construtor
>
> Nenhum construtor pode ser `async`. Se precisar buscar algo, faça `static Future<Livro> buscar(int id) async`.

> [!atencao] Um objeto só para o aplicativo inteiro
>
> Você verá `factory` usado para devolver **sempre o mesmo objeto**, o chamado *singleton*. Funciona, mas esconde a dependência: ninguém vê, de fora, que a tela usa aquilo, e trocar por um dublê no teste fica difícil. Prefira entregar o objeto a quem precisa, como em [injeção de dependência](/conceitos/injecao-de-dependencia-no-flutter).
