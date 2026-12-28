> [!definicao]
>
> Um **enum** (de *enumeração*) é um tipo com um **número fechado de opções**, cada uma com nome. Só aquelas existem, e o compilador conhece todas.

> [!analogia] A alavanca do câmbio
>
> O câmbio tem posições **marcadas**: ré, ponto morto, primeira, segunda. A alavanca encaixa em uma delas. Não existe “entre a segunda e a terceira, mais para a esquerda”. O enum é essa grade: ou é uma das posições, ou não entra.

```animacao
alavanca-de-cambio-fl
```

## O problema do texto solto

`situacao = 'emprestdo'` compila. Ninguém percebe a letra que falta, e o livro some do filtro. Com um enum, o erro nem chega a rodar:

```dart main.dart
enum Situacao { naEstante, emprestado, reservado }

void main() {
  print(Situacao.emprestdo);
}
```

```text
error - main.dart:4:18 - There's no constant named 'emprestdo' in 'Situacao'. Try correcting the name to the name of an existing constant, or defining a constant named 'emprestdo'. - undefined_enum_constant
```

E o editor ainda **sugere** as opções enquanto você digita.

## O que já vem pronto

```dart main.dart
enum Situacao { naEstante, emprestado, reservado }

void main() {
  const atual = Situacao.emprestado;

  print(atual.name);
  print(atual.index);
  print(Situacao.values.length);
  print(Situacao.values.byName('reservado'));
}
```

```text
emprestado
1
3
Situacao.reservado
```

- **`name`** é o nome, em texto. **`index`** é a posição, a partir do zero.
- **`values`** é a lista de todas as opções. Serve para montar um menu.
- **`byName`** faz o caminho de volta. Se o nome não existir, **derruba o programa**. Quando o texto vem de fora, use `Situacao.values.asNameMap()['...']`, que devolve `null`.

## Opções com dados

Cada opção pode carregar o que é só dela. Assim, a regra mora **junto da opção**, e não espalhada em `if`:

```dart main.dart
enum Categoria {
  livro(prazo: 14, multa: 75),
  revista(prazo: 3, multa: 50),
  raro(prazo: 0, multa: 0);

  const Categoria({required this.prazo, required this.multa});

  final int prazo;
  final int multa;

  bool get saiDaBiblioteca => prazo > 0;
}

void main() {
  for (final c in Categoria.values) {
    print('${c.name}: ${c.saiDaBiblioteca ? '${c.prazo} dias' : 'só aqui'}');
  }
}
```

```text
livro: 14 dias
revista: 3 dias
raro: só aqui
```

Repare no **ponto e vírgula** depois da última opção: ele separa as opções do resto. O construtor é sempre `const`, e os campos são sempre `final`. As opções são fixas.

Desde o Dart 3.13, os campos podem ir no cabeçalho, como nas [classes](/conceitos/classes-e-construtores-em-dart):

```dart main.dart
enum Estante(final String rotulo) {
  a('Romance'),
  b('Poesia'),
}

void main() => print(Estante.b.rotulo);
```

```text
Poesia
```

## Com switch

O par perfeito. O compilador exige todas as opções, e avisa quando nascer uma nova. O tipo já é conhecido, então o ponto vem sozinho:

```dart main.dart
enum Situacao { naEstante, emprestado, reservado }

String botao(Situacao s) => switch (s) {
  .naEstante => 'Levar',
  .emprestado || .reservado => 'Entrar na fila',
};

void main() => print(botao(.reservado));
```

```text
Entrar na fila
```

O **`||`** junta duas opções na mesma resposta.

| Situação | Melhor escolha |
| --- | --- |
| Opções fixas, sem dados que variam | `enum` |
| Cada opção tem os **mesmos** campos, com valor fixo | `enum` com dados |
| Cada caso traz dados **diferentes**, que mudam a cada vez | [Classe sealed](/conceitos/classes-sealed-em-dart) |
| Lista que o administrador edita | Não é enum: é dado, vem do servidor |

> [!sim] Um bool que virou dois
>
> `carregando` e `comErro` permitem os dois verdadeiros ao mesmo tempo, o que não faz sentido. Um enum `espera, erro, pronto` só permite um.

> [!nao] Guardar o index
>
> No banco, `1` é “emprestado”. Alguém põe uma opção nova no começo, e todos os registros mudam de sentido. Guarde o `name`, ou um código seu.

> [!atencao] O servidor pode mandar um valor novo
>
> O seu aplicativo de hoje não conhece a opção que o servidor criará amanhã. Crie uma opção `desconhecida` e use-a como reserva: `Situacao.values.asNameMap()[texto] ?? .desconhecida`. Escolher uma opção real como reserva mostraria uma informação falsa. Quem não atualiza o aplicativo agradece.
