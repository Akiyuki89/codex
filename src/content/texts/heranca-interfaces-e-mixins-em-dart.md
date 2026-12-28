> [!definicao]
>
> **`extends`** faz uma classe **herdar** de outra: recebe o que ela já faz. **`implements`** faz uma **promessa**: “terei tudo isso, escrito por mim”. **`with`** encaixa um **mixin**, um pacote de habilidades prontas.

> [!analogia] Família, profissão e curso de férias
>
> Da **família** você herda: o nariz, o jeito de rir. É uma só. Uma **profissão** é um compromisso: quem se diz eletricista precisa saber trocar um disjuntor, tenha aprendido como for. E um **curso de férias** acrescenta uma habilidade, tocar violão, a gente de qualquer família e profissão. Dá para fazer vários.

```animacao
familia-profissao-curso-fl
```

## extends: herdar

```dart main.dart
abstract class Item {
  Item(this.titulo);
  final String titulo;

  int get prazo;

  String etiqueta() => '$titulo: $prazo dias';
}

class Livro extends Item {
  Livro(super.titulo);

  @override
  int get prazo => 14;
}

class Revista extends Item {
  Revista(super.titulo, this.numero);
  final int numero;

  @override
  int get prazo => 3;

  @override
  String etiqueta() => '${super.etiqueta()} (nº $numero)';
}

void main() {
  for (final item in [Livro('Iracema'), Revista('Cordel', 8)]) {
    print(item.etiqueta());
  }
}
```

```text
Iracema: 14 dias
Cordel: 3 dias (nº 8)
```

- **`abstract`**: não dá para criar um `Item` puro. O que ele deixa em branco, `prazo`, os filhos preenchem.
- **`super.titulo`** entrega o valor ao pai.
- **`@override`** avisa que está trocando algo herdado. **`super.etiqueta()`** chama a versão do pai.

Cada classe tem **um** pai só.

## implements: prometer

Uma tela que avisa leitores não quer saber **como**. Quer algo que saiba avisar:

```dart main.dart
abstract interface class Avisador {
  void avisar(String leitor, String texto);
}

class AvisoPorEmail implements Avisador {
  @override
  void avisar(String leitor, String texto) => print('E-mail para $leitor: $texto');
}

class AvisoDeTeste implements Avisador {
  final enviados = <String>[];

  @override
  void avisar(String leitor, String texto) => enviados.add('$leitor: $texto');
}

void lembrar(Avisador avisador) => avisador.avisar('Bia', 'devolva até sexta');

void main() {
  lembrar(AvisoPorEmail());

  final falso = AvisoDeTeste();
  lembrar(falso);
  print(falso.enviados);
}
```

```text
E-mail para Bia: devolva até sexta
[Bia: devolva até sexta]
```

`lembrar` aceita qualquer um que cumpra a promessa. No teste, entregamos um dublê que só anota, e nenhum e-mail saiu.

Quem promete e não cumpre não compila:

```dart main.dart
class AvisoPorPombo implements Avisador {}
```

```text
error - main.dart:1:7 - Missing concrete implementation of 'Avisador.avisar'. Try implementing the missing method, or make the class abstract. - non_abstract_class_inherits_abstract_member
```

No Dart, **qualquer classe comum** pode ser prometida com `implements`, e não só as marcadas com `interface`. Um dublê de uma classe comum se faz assim.

## with: acrescentar

```dart main.dart
mixin Favoritavel {
  bool favorito = false;
  void alternarFavorito() => favorito = !favorito;
}

class Livro with Favoritavel {
  Livro(this.titulo);
  final String titulo;
}

class Autor with Favoritavel {
  Autor(this.nome);
  final String nome;
}

void main() {
  final livro = Livro('Iracema')..alternarFavorito();
  final autor = Autor('Machado');
  print('${livro.favorito} ${autor.favorito}');
}
```

```text
true false
```

Livro e autor não são parentes, e os dois ganharam a mesma habilidade, com campo e tudo. Dá para encaixar vários: `with A, B`. Se dois trazem o mesmo método, vale o **último**.

Um mixin pode exigir uma base: `mixin X on State` só encaixa em quem é um `State`. É o caso do `SingleTickerProviderStateMixin`, que você verá em [animações](/conceitos/animationcontroller-no-flutter).

## As três, lado a lado

| | `extends` | `implements` | `with` |
| --- | --- | --- | --- |
| Recebe código pronto? | Sim | **Não** | Sim |
| Quantos? | Um | Vários | Vários |
| Quer dizer | “é um tipo de” | “cumpre o combinado de” | “também sabe” |
| Exemplo no Flutter | `extends StatelessWidget` | Dublê em testes | Mixins de animação |

> [!sim] Interface no lugar que troca
>
> Banco, rede, relógio, avisos: dependa da promessa, e não de quem a cumpre. O teste fica rápido, e trocar de fornecedor mexe em um arquivo.

> [!nao] Herdar para aproveitar três linhas
>
> `class Carrinho extends List` ganha dezenas de métodos que não fazem sentido e ainda deixa furar as regras. Guarde a lista **dentro**: veja [composição no lugar de herança](/conceitos/composicao-no-lugar-de-heranca-em-dart).

> [!atencao] Combinação na mesma linha
>
> A ordem é fixa: `class A extends B with C implements D`. E o `with` ganha do `extends`: se o mixin e o pai têm o mesmo método, quem responde é o mixin.
