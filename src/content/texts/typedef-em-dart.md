> [!definicao]
>
> **`typedef`** dá um **apelido** a um tipo. Depois dele, os dois nomes querem dizer **exatamente a mesma coisa**.

> [!analogia] A sigla
>
> Ninguém diz “Cadastro de Pessoas Físicas” no balcão. Diz **CPF**. A conversa anda mais rápido, e todo mundo sabe do que se trata. A sigla não criou outro documento: é o mesmo, com nome curto. E sigla que ninguém conhece atrapalha mais do que ajuda.

```animacao
sigla-e-nome-comprido-fl
```

## O caso clássico: funções

Compare os parâmetros. Sem apelido, a assinatura cansa:

```dart main.dart
List<String> filtrar(
  List<String> titulos,
  bool Function(String titulo) serve,
) {
  return [
    for (final t in titulos)
      if (serve(t)) t,
  ];
}

void main() {
  print(filtrar(['Iracema', 'Vidas Secas'], (t) => t.contains(' ')));
}
```

```text
[Vidas Secas]
```

Com apelido, o nome conta para que serve:

```dart main.dart
typedef Filtro = bool Function(String titulo);

List<String> filtrar(List<String> titulos, Filtro serve) {
  return [
    for (final t in titulos)
      if (serve(t)) t,
  ];
}

Filtro comecaCom(String letra) => (t) => t.startsWith(letra);

void main() {
  print(filtrar(['Iracema', 'Vidas Secas'], comecaCom('V')));
}
```

```text
[Vidas Secas]
```

O ganho cresce quando o tipo **se repete**: em três funções, dois campos e uma lista. `comecaCom` devolve um `Filtro`, e a linha continua legível.

O Flutter faz o mesmo. `VoidCallback` e `WidgetBuilder` são apelidos de funções.

## Outros tipos

```dart main.dart
typedef Json = Map<String, dynamic>;
typedef Posicao = ({String estante, int numero});
typedef PorLeitor<T> = Map<String, List<T>>;

void main() {
  const Json bruto = {'titulo': 'Iracema'};
  const Posicao onde = (estante: 'B', numero: 12);
  const PorLeitor<String> reservas = {
    'Bia': ['Helena'],
  };

  print('${bruto['titulo']} na ${onde.estante}-${onde.numero}');
  print(reservas['Bia']);
}
```

```text
Iracema na B-12
[Helena]
```

- **`Json`** é um apelido tão comum que quase todo projeto tem um.
- **`Posicao`** nomeia um [record](/conceitos/records-em-dart), que é um grupinho de valores.
- **`PorLeitor<T>`** deixa uma parte em aberto: o `T` é escolhido no uso.

## Apelido não protege

Aqui mora o engano. Dois apelidos para `int` **não** viram dois tipos:

```dart main.dart
typedef Centavos = int;
typedef Dias = int;

Centavos multa(Dias atraso) => atraso * 75;

void main() {
  const Centavos saldo = 5000;
  print(multa(saldo));
}
```

```text
375000
```

Passamos **dinheiro** onde se esperavam **dias**, e nada reclamou. Para o Dart, são todos `int`. O [extension type](/conceitos/extensions-e-extension-types-em-dart) existe para esse caso:

```dart main.dart
extension type Centavos(int valor) {}
extension type Dias(int valor) {}

Centavos multa(Dias atraso) => Centavos(atraso.valor * 75);

void main() {
  final saldo = Centavos(5000);
  print(multa(saldo));
}
```

```text
error - main.dart:8:15 - The argument type 'Centavos' can't be assigned to the parameter type 'Dias'.  - argument_type_not_assignable
```

| Quero | Use |
| --- | --- |
| Escrever menos | `typedef` |
| Impedir a troca de um valor por outro | `extension type` |
| Regras, métodos e conferências | Classe |

> [!sim] Apelide o que se repete
>
> A própria documentação do Dart prefere o tipo da função **por extenso** na maioria dos casos. Guarde o apelido para o que aparece em vários lugares e tem nome natural, como `Filtro`.

> [!nao] Apelido para tipo curto
>
> `typedef Texto = String;` só acrescenta uma palavra para decorar.

> [!atencao] Duas grafias
>
> Em código antigo, você verá `typedef bool Filtro(String titulo);`, sem o sinal de igual. Ainda funciona, só para funções. A forma com `=` é a recomendada hoje e vale para qualquer tipo.
