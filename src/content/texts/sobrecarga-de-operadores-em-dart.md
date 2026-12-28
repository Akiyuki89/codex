> [!definicao]
>
> **Sobrecarregar um operador** é escrever o que um símbolo, como **`+`** ou **`[]`**, faz com **os seus objetos**. Por baixo, `a + b` é a chamada de um método de `a`, que recebe `b`.

> [!analogia] A mistura de tintas
>
> Somar 2 com 3 dá 5. E azul **mais** amarelo? Todo mundo entende: verde. Ninguém precisou explicar o que “mais” quer dizer com tintas. Agora, azul **dividido por** amarelo? Silêncio. Se é preciso explicar, o símbolo estava errado.

```animacao
mistura-de-tintas-fl
```

## Somar dinheiro

```dart main.dart
class Dinheiro implements Comparable<Dinheiro> {
  const Dinheiro(this.centavos);
  final int centavos;

  Dinheiro operator +(Dinheiro outro) => Dinheiro(centavos + outro.centavos);
  Dinheiro operator -(Dinheiro outro) => Dinheiro(centavos - outro.centavos);
  Dinheiro operator *(int vezes) => Dinheiro(centavos * vezes);
  Dinheiro operator -() => Dinheiro(-centavos);

  bool operator <(Dinheiro outro) => centavos < outro.centavos;
  bool operator >(Dinheiro outro) => centavos > outro.centavos;

  @override
  int compareTo(Dinheiro outro) => centavos.compareTo(outro.centavos);

  @override
  String toString() => 'R\$ ${(centavos / 100).toStringAsFixed(2)}';
}

void main() {
  const porDia = Dinheiro(75);
  final total = porDia * 4 + const Dinheiro(100);

  print(total);
  print(total > porDia);
  print(-porDia);

  var conta = porDia;
  conta += porDia;
  print(conta);
}
```

```text
R$ 4.00
true
R$ -0.75
R$ 1.50
```

- `porDia * 4 + ...` respeitou a ordem da matemática: a multiplicação veio antes. A **ordem não muda**, seja qual for o tipo.
- O **`+=`** veio de graça, a partir do `+`.
- Cada operador devolve um `Dinheiro` **novo**. O `porDia` continua valendo 75.

O ponto no lugar da vírgula é do `toStringAsFixed`. O formato brasileiro e o motivo de guardar centavos estão em [números, dinheiro e datas](/conceitos/numeros-dinheiro-e-datas-em-dart).

## O que não dá para somar

```dart main.dart
class Dinheiro {
  const Dinheiro(this.centavos);
  final int centavos;
  Dinheiro operator +(Dinheiro outro) => Dinheiro(centavos + outro.centavos);
}

void main() {
  print(const Dinheiro(75) + 4);
}
```

```text
error - main.dart:8:30 - The argument type 'int' can't be assigned to the parameter type 'Dinheiro'.  - argument_type_not_assignable
```

Quatro **o quê**? O tipo do parâmetro faz a pergunta por você.

## Colchetes

```dart main.dart
class Estante {
  final _lugares = <String, String>{};

  String? operator [](String posicao) => _lugares[posicao];
  void operator []=(String posicao, String titulo) => _lugares[posicao] = titulo;
}

void main() {
  final estante = Estante();
  estante['B-12'] = 'Iracema';
  print(estante['B-12']);
  print(estante['A-1']);
}
```

```text
Iracema
null
```

Ler e escrever são **dois** operadores. Faça só o primeiro, e a estante vira somente leitura.

## Objeto que se chama como função

Um método de nome **`call`** deixa usar o objeto com parênteses:

```dart main.dart
class CalcularMulta(final int centavosPorDia) {
  int call(int dias) => dias * centavosPorDia;
}

void main() {
  final calcular = CalcularMulta(75);
  print(calcular(4));
}
```

```text
300
```

É comum em projetos com [casos de uso](/conceitos/entidades-e-casos-de-uso-no-flutter): uma classe, uma ação.

## Quais podem

| Grupo | Operadores |
| --- | --- |
| Contas | `+`, `-`, `*`, `/`, `~/`, `%`, `-` na frente |
| Comparação | `<`, `>`, `<=`, `>=`, `==` |
| Acesso | `[]`, `[]=` |
| Bits | `&`, `\|`, `^`, `~`, `<<`, `>>`, `>>>` |

Não podem: `&&`, `||`, `!`, `??`, `=`, `?.`. Eles decidem **se** o outro lado será calculado, e isso é da linguagem. O `!=` também não: ele é sempre o contrário do `==`, que tem [regras próprias](/conceitos/igualdade-e-hashcode-em-dart).

> [!sim] O teste da adivinhação
>
> Mostre `a + b` a um colega e pergunte o que sai. Acertou de primeira? Serve. Hesitou? Dê um nome: `a.juntarCom(b)`.

> [!nao] + que altera o objeto
>
> `total + multa` nunca deveria mudar `total`. Quem lê uma soma espera que as parcelas continuem lá.

> [!atencao] Outros já fizeram por você
>
> `Duration` soma e multiplica: `const Duration(days: 1) * 3`. `Offset`, a posição na tela do Flutter, também soma. Antes de criar um operador, veja se o tipo pronto já resolve.
