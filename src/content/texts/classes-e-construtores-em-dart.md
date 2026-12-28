> [!definicao]
>
> Uma **classe** é um **modelo**: diz que dados algo tem e o que sabe fazer. Um **objeto** é um exemplar feito com ele. O **construtor** é a parte que recebe os valores e **monta** o objeto.

> [!analogia] A carteirinha em branco
>
> A biblioteca imprimiu mil carteirinhas iguais, com espaços: nome, número, validade. Essa folha é a **classe**. Quando a Bia se inscreve, alguém preenche uma. A carteirinha **dela** é o objeto, e preencher no balcão é o construtor. A do Caio saiu do mesmo modelo, com outros dados.

```animacao
carteirinha-em-branco-fl
```

## A forma tradicional

```dart main.dart
class Socio {
  Socio(this.nome, {this.livros = 0});

  final String nome;
  int livros;

  void emprestar() {
    livros++;
  }

  String resumo() => '$nome está com $livros';
}

void main() {
  final bia = Socio('Bia');
  final caio = Socio('Caio', livros: 2);

  bia.emprestar();
  print(bia.resumo());
  print(caio.resumo());
}
```

```text
Bia está com 1
Caio está com 2
```

- `nome` e `livros` são **campos**, os dados de cada um.
- `emprestar` e `resumo` são **métodos**, o que ele sabe fazer.
- `Socio(this.nome)` é o construtor. O **`this.`** diz: “guarde direto no campo”.

Bia pegou um livro, e o Caio não mudou. Cada objeto tem a sua carteirinha.

Em código antigo, você verá `new Socio('Bia')`. O `new` na criação é dispensável, e pode ser apagado.

## A forma curta: construtor primário

No exemplo, o nome de cada campo apareceu duas vezes: no construtor e na lista. Desde o **Dart 3.13**, dá para declarar tudo no cabeçalho:

```dart main.dart
class Socio(final String nome, {var int livros = 0}) {
  void emprestar() => livros++;

  String resumo() => '$nome está com $livros';
}

void main() {
  final bia = Socio('Bia')..emprestar();
  print(bia.resumo());
}
```

```text
Bia está com 1
```

- **`final`** cria um campo que não troca. **`var`** cria um que troca.
- **Sem** nenhum dos dois, o valor é só recebido, e **não vira campo**.

Quando a classe só guarda dados, cabe em uma linha, terminada em ponto e vírgula:

```dart main.dart
class Livro(final String titulo, final int paginas);

void main() {
  final livro = Livro('Iracema', 128);
  print('${livro.titulo}, ${livro.paginas} páginas');
}
```

```text
Iracema, 128 páginas
```

É só outra escrita. O objeto resultante é igual. Nesta trilha usamos as duas, porque a maioria dos projetos e tutoriais ainda está na tradicional.

## Conferir ou calcular na criação

Na forma tradicional, o que vem depois dos **dois-pontos** roda antes de o objeto existir. Serve para calcular um campo `final`:

```dart main.dart
class Emprestimo {
  Emprestimo(this.titulo, DateTime retirada)
    : assert(titulo != ''),
      devolucao = retirada.add(const Duration(days: 14));

  final String titulo;
  final DateTime devolucao;
}

void main() {
  print(Emprestimo('Iracema', DateTime.utc(2026, 12, 28)).devolucao);
}
```

```text
2027-01-11 00:00:00.000Z
```

Na forma curta, o parâmetro do cabeçalho pode ser usado direto nos campos, e a conferência vai depois de `this :`

```dart main.dart
class Emprestimo(final String titulo, DateTime retirada) {
  this : assert(titulo != '');

  final DateTime devolucao = retirada.add(const Duration(days: 14));
}

void main() {
  print(Emprestimo('Iracema', DateTime.utc(2026, 12, 28)).devolucao);
}
```

```text
2027-01-11 00:00:00.000Z
```

`retirada` não tem `final` nem `var`: foi usada na conta e esquecida.

## O que esconder

Um campo com **`_`** só é visto no próprio arquivo. E quem cria a classe não precisa saber do sublinhado:

```dart main.dart
class Cofre({required final int _senha}) {
  bool abrir(int tentativa) => tentativa == _senha;
}

void main() {
  print(Cofre(senha: 42).abrir(7));
}
```

```text
false
```

O campo é `_senha`, e na chamada ele se chama `senha`. Isso vale desde o Dart 3.12, também em `{required this._senha}`.

> [!sim] Comece com tudo final
>
> Um objeto que não muda pode ser entregue a qualquer tela sem susto. Tire o `final` do campo que provar que precisa.

> [!nao] Classe com vinte campos
>
> `Socio` com endereço, multa, preferências e histórico são quatro classes apertadas em uma. Separe.

> [!atencao] Cabeçalho ou corpo, um dos dois
>
> Com construtor primário, não dá para ter no corpo outro construtor que monte o objeto por conta própria. Os demais precisam **passar pelo** principal, com `: this(...)`. É de propósito: todo objeto nasce pelo mesmo caminho.
