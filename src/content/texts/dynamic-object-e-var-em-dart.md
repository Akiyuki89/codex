> [!definicao]
>
> **`var`** deixa o Dart **descobrir** o tipo, que depois não muda. **`Object`** aceita qualquer valor, e você precisa **conferir** o que é antes de usar. **`dynamic`** aceita qualquer valor e **desliga** as conferências: vale tudo, por sua conta.

> [!analogia] Três caixas na transportadora
>
> A primeira tem **etiqueta**, posta pelo próprio sistema ao ver o conteúdo: “copos”. É o `var`. A segunda está **lacrada, sem etiqueta**: ninguém a usa antes de abrir e olhar. É o `Object`. A terceira também não tem etiqueta, mas traz um bilhete: “confia, pode jogar”. É o `dynamic`. Às vezes eram travesseiros. Às vezes, copos.

```animacao
tres-caixas-fl
```

## var não é “qualquer coisa”

```dart main.dart
void main() {
  var paginas = 256;
  paginas = 'duzentas e cinquenta e seis';
}
```

```text
error - main.dart:3:13 - A value of type 'String' can't be assigned to a variable of type 'int'. Try changing the type of the variable, or casting the right-hand type to 'int'. - invalid_assignment
```

O tipo foi decidido na primeira linha. O `var` só poupou a digitação.

A exceção é `var x;`, **sem** valor. Aí não há de onde descobrir, e a variável vira `dynamic`. Evite.

## Object: aceita tudo, confere tudo

```dart main.dart
String descrever(Object valor) {
  if (valor is int) return '$valor páginas';
  if (valor is String) return 'título com ${valor.length} letras';
  return 'não sei o que é';
}

void main() {
  print(descrever(256));
  print(descrever('Iracema'));
  print(descrever(true));
}
```

```text
256 páginas
título com 7 letras
não sei o que é
```

O **`is`** pergunta o tipo. Dentro do `if`, o Dart já sabe a resposta e libera o que aquele tipo faz. Fora dele, um `Object` só oferece o básico, como `toString()`.

`Object` não aceita `null`. Para aceitar também, escreva `Object?`.

## dynamic: sem rede

```dart main.dart
void main() {
  dynamic valor = 'Iracema';
  print(valor.length);

  valor = 256;
  print(valor.length);
}
```

```text
7
Unhandled exception:
NoSuchMethodError: Class 'int' has no instance getter 'length'.
Receiver: 256
Tried calling: length
...
```

O editor não reclamou de nada. A segunda linha só falhou **rodando**, porque números não têm `length`. Em um aplicativo, isso acontece na mão de alguém.

| | `var` | `Object?` | `dynamic` |
| --- | --- | --- | --- |
| Tem tipo certo | Sim, descoberto | Não | Não |
| Aceita trocar de tipo | Não | Sim | Sim |
| Confere antes de rodar | Sim | Sim, e obriga o `is` | **Não** |
| Sugestões do editor | Todas | Poucas | Nenhuma |

## Onde o dynamic aparece sem convite

**JSON** é o formato de texto em que servidores respondem. O Dart não tem como saber o que virá, e devolve `dynamic`:

```dart main.dart
import 'dart:convert';

class Livro {
  Livro(this.titulo, this.paginas);

  factory Livro.deJson(Map<String, dynamic> json) {
    return Livro(json['titulo'] as String, json['paginas'] as int);
  }

  final String titulo;
  final int paginas;
}

void main() {
  const resposta = '{"titulo": "Iracema", "paginas": 128}';
  final json = jsonDecode(resposta) as Map<String, dynamic>;
  final livro = Livro.deJson(json);
  print('${livro.titulo}: ${livro.paginas}');
}
```

```text
Iracema: 128
```

O **`as`** afirma um tipo: “isto é uma String”. Se não for, falha **ali**, na porta de entrada, com o nome dos dois tipos. Da porta para dentro, todo mundo trabalha com `Livro`, e o `dynamic` ficou do lado de fora. Para muitos campos, há [geração de código](/conceitos/json-e-geracao-de-codigo-no-flutter).

> [!sim] dynamic só na porta
>
> Um lugar recebe, confere e converte. Nenhuma tela deveria ver um `Map<String, dynamic>`.

> [!nao] dynamic porque o tipo ficou difícil
>
> Se o tipo certo é complicado, o problema é real e vai aparecer depois. Pergunte-se se cabe um [generic](/conceitos/generics-em-dart).

> [!atencao] Ligue o alarme
>
> O `dynamic` se espalha: `final x = valor.algo` também é `dynamic`, sem que ninguém tenha escrito a palavra. No `analysis_options.yaml`, a regra `no_dynamic_casts`, nova no Dart 3.13, avisa quando um `dynamic` entra calado em um tipo certo. Antes, o papel era da opção `strict-casts`.
