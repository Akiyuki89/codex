> [!definicao]
>
> Uma **variável** é um **nome** para um valor. Com **`var`**, o nome pode passar a apontar para outro valor. Com **`final`**, ele recebe um valor **uma vez só**. Com **`const`**, o valor já é conhecido **antes** de o programa começar.

> [!analogia] Placar, escalação e escudo
>
> Em um jogo de futebol, o **placar** muda a toda hora: é o `var`. A **escalação** só se conhece na hora do jogo, mas, entregue ao juiz, não muda: é o `final`. O **escudo** do clube já veio bordado de fábrica, muito antes de qualquer jogo: é o `const`.

```animacao
placar-escalacao-escudo-fl
```

## Os três

```dart main.dart
void main() {
  var reservas = 2;
  reservas = 3;

  final retirada = DateTime(2026, 12, 28);
  const prazo = 14;

  print('$reservas reservas');
  print('Devolver em ${retirada.add(const Duration(days: prazo))}');
}
```

```text
3 reservas
Devolver em 2027-01-11 00:00:00.000
```

O Dart descobriu os tipos sozinho: `reservas` é um número inteiro, porque começou com `2`. E isso é para sempre. Escrever `reservas = 'três'` nem compila.

Se quiser, escreva o tipo no lugar do `var`: `int reservas = 2;`. O efeito é o mesmo.

## final não troca

```dart main.dart
void main() {
  final titulo = 'Vidas Secas';
  titulo = 'Dom Casmurro';
}
```

```text
error - main.dart:3:3 - The final variable 'titulo' can only be set once. Try making 'titulo' non-final. - assignment_to_final_local
```

Parece uma limitação, e é um descanso. Ao ler `final titulo` no alto da função, você sabe que ele vale o mesmo cinquenta linhas depois. Não precisa procurar quem mudou.

## const é decidido antes

O compilador precisa conseguir calcular o valor **sem rodar** o programa. A hora de agora, por exemplo, ele não tem como saber:

```dart main.dart
void main() {
  const prazo = 7 * 2;
  const agora = DateTime.now();
  print('$prazo $agora');
}
```

```text
error - main.dart:3:17 - Const variables must be initialized with a constant value. Try changing the initializer to be a constant expression. - const_initialized_with_non_constant_value
error - main.dart:3:17 - The constructor being called isn't a const constructor. Try removing 'const' from the constructor invocation. - const_with_non_const
```

`7 * 2` passou: é conta que se faz no papel. `DateTime.now()` só existe com o programa rodando. Troque por `final`, e funciona.

| | `var` | `final` | `const` |
| --- | --- | --- | --- |
| Pode trocar? | Sim | Não | Não |
| Quando se sabe o valor | A qualquer hora | Ao executar a linha | Antes de rodar |
| Exemplo | Contador | Resposta do servidor, hora atual | Prazo padrão, cor da marca |

## A pegadinha da lista

`final` prende o **nome**, e não o que há dentro:

```dart main.dart
void main() {
  final estante = ['Vidas Secas'];
  estante.add('Dom Casmurro');
  print(estante);

  const vitrine = ['Capitães da Areia'];
  vitrine.add('Quincas Borba');
}
```

```text
[Vidas Secas, Dom Casmurro]
Unhandled exception:
Unsupported operation: Cannot add to an unmodifiable list
#0      UnmodifiableListMixin.add (dart:_internal/list.dart:112:5)
#1      main (main.dart:7:11)
...
```

A lista `final` cresceu sem reclamar: a estante é a mesma, só ganhou um livro. A lista `const` é congelada **por dentro**. A tentativa derrubou o programa. Mais sobre isso em [coleções que não mudam](/conceitos/colecoes-que-nao-mudam-em-dart).

## Por que o Flutter fala tanto em const

Duas constantes iguais são **o mesmo objeto** na memória:

```dart main.dart
void main() {
  print(identical(const [1, 2], const [1, 2]));
  print(identical([1, 2], [1, 2]));
}
```

```text
true
false
```

`identical` pergunta se são a mesma coisa, e não duas parecidas. Quando uma peça da tela é `const`, o Flutter percebe que é **a mesma** do quadro anterior e pula o trabalho. É barato para você e bom para o celular: veja [const e widgets que não mudam](/conceitos/const-e-widgets-que-nao-mudam-no-flutter).

> [!sim] Comece por final
>
> Escreva `final`. Se precisar trocar o valor, o editor reclama, e aí você muda para `var`, sabendo por quê. Se o valor for fixo, ele mesmo sugere `const`.

> [!nao] Reaproveitar variável
>
> Usar `texto` para o título e, dez linhas depois, para o autor economiza um nome e custa um defeito. Crie outra.

> [!atencao] O sublinhado sozinho não guarda nada
>
> Desde o Dart 3.7, uma variável local chamada `_` é um “tanto faz”: recebe o valor e o joga fora. Serve para `for (final _ in lista)`, quando só interessa repetir. Tentar ler o `_` depois não compila.
