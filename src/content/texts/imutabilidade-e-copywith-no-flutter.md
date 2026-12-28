> [!definicao]
>
> Um objeto **imutável** não muda depois de criado. Quando algo precisa mudar, você cria **outro objeto**, igual ao anterior menos na diferença. **`copyWith`** é o nome que se dá, por costume, ao método que faz essa cópia. Com isso, “mudou?” vira uma pergunta simples: é outro objeto?

> [!analogia] O bloquinho de desenho animado
>
> Naqueles **bloquinhos** que viram filme quando você passa as folhas, ninguém apaga um desenho para fazer o seguinte. Copia-se a folha anterior e muda-se **só o braço**. O resultado é que todas as folhas continuam lá: dá para comparar duas, ver o que mudou e voltar para a terceira. Se cada desenho fosse feito por cima do outro, restaria um borrão e nenhuma história.

```animacao
bloquinho-animado-fl
```

## A classe

```dart filtro.dart
import 'package:flutter/foundation.dart';

@immutable
class Filtro {
  const Filtro({this.termo = '', this.soLivres = false, this.autor});

  final String termo;
  final bool soLivres;
  final String? autor;

  Filtro copyWith({String? termo, bool? soLivres, String? autor}) => Filtro(
    termo: termo ?? this.termo,
    soLivres: soLivres ?? this.soLivres,
    autor: autor ?? this.autor,
  );

  @override
  bool operator ==(Object other) =>
      other is Filtro &&
      other.termo == termo &&
      other.soLivres == soLivres &&
      other.autor == autor;

  @override
  int get hashCode => Object.hash(termo, soLivres, autor);
}
```

- Todos os campos são **`final`**, e o construtor é `const`.
- **`@immutable`** faz o analisador reclamar se alguém incluir um campo que muda.
- No `copyWith`, o parâmetro que você não passa vem `null`, e o `??` usa o valor atual.

```dart
var filtro = const Filtro(termo: 'mar');
filtro = filtro.copyWith(soLivres: true);
```

O nome `filtro` passou a apontar para um objeto novo. O antigo continua intacto, para quem ainda o estiver usando.

## Por que isso ajuda a tela

Quem atualiza a tela precisa responder: **mudou ou não?** Se o objeto é alterado por dentro, o antes e o depois são o mesmo objeto, e a resposta sai errada. Foi o caso da [lista que não avisa](/conceitos/setstate-e-valuenotifier-no-flutter).

A **igualdade** completa o serviço. Aqui, um `ValueNotifier` recebe um filtro com o mesmo conteúdo. O segundo caso usa uma classe parecida, sem o `==`:

```text
Mesmo conteúdo, com ==:   0 avisos
Mesmo conteúdo, sem ==:   1 aviso
Conteúdo novo, com ==:    1 aviso
```

Um aviso à toa é uma montagem à toa.

## Menos código com Equatable

Escrever `==` e `hashCode` à mão cansa, e o erro clássico é incluir um campo novo na classe e esquecê-lo ali. O pacote **`equatable`** pede só a lista:

```dart livro.dart
import 'package:equatable/equatable.dart';

class Livro extends Equatable {
  const Livro({required this.titulo, this.temas = const []});

  final String titulo;
  final List<String> temas;

  @override
  List<Object?> get props => [titulo, temas];
}
```

Ele também compara o **conteúdo das listas**, o que o `==` do Dart não faz:

```text
Duas listas iguais, com ==:   false
Dois livros com Equatable:    true
```

Continua valendo o risco de esquecer um campo em `props`. Quem gera código com o [Freezed](/conceitos/freezed-no-flutter) escapa dele.

## O null que não entra

A pessoa escolheu um autor e agora quer limpar. Isto não funciona:

```dart
filtro = filtro.copyWith(autor: null);
```

Para o `copyWith`, passar `null` e não passar nada são a mesma coisa. O autor fica. Uma saída é receber uma **função**: a função ausente quer dizer “não mexa”, e a função que devolve `null` quer dizer “limpe”.

```dart copia.dart
class Escolha {
  const Escolha({this.autor});

  final String? autor;

  Escolha copyWith({String? Function()? autor}) =>
      Escolha(autor: autor != null ? autor() : this.autor);
}
```

O uso fica `escolha.copyWith(autor: () => null)`. A outra saída é um método com nome, `semAutor()`, mais claro quando é um campo só. O Freezed resolve isso sozinho.

## Desfazer, de graça

Se cada estado é uma folha do bloquinho, guardar as folhas já é o histórico:

```dart historico.dart
import 'package:flutter/foundation.dart';

import 'filtro.dart';

class FiltroComHistorico extends ValueNotifier<Filtro> {
  FiltroComHistorico() : super(const Filtro());

  final _anteriores = <Filtro>[];

  void trocar(Filtro novo) {
    if (novo == value) return;
    _anteriores.add(value);
    value = novo;
  }

  void desfazer() {
    if (_anteriores.isNotEmpty) value = _anteriores.removeLast();
  }
}
```

```text
Agora:            "mar", só livres: sim
Desfez uma vez:   "mar", só livres: não
Desfez outra vez: "", só livres: não
```

## E o custo de tanta cópia?

A cópia é **rasa**: copia as referências dos campos, não o conteúdo deles. Para uma classe com dez campos, é pouca coisa, e o Dart foi feito para criar e descartar objetos pequenos.

Listas grandes são outra conversa. `[...livros, novo]` percorre a lista inteira. Com centenas de itens, não se nota. Com dezenas de milhares, a cada tecla, sim: aí vale guardar por páginas, ou um [`ChangeNotifier`](/conceitos/changenotifier-e-listenablebuilder-no-flutter) que muda a lista por dentro e toca o sino.

> [!nao] `final` não congela a lista
>
> Um campo `final List<String>` não pode apontar para outra lista, mas a lista aceita `add`. Para fechar de verdade, veja [coleções que não mudam](/conceitos/colecoes-que-nao-mudam-em-dart).
