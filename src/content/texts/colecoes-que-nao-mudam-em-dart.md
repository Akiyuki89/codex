> [!definicao]
>
> Uma coleção **que não muda** aceita leitura e recusa `add`, `remove` e troca. Há dois sabores. A **cópia** congela o que havia naquele instante. A **janela** só deixa olhar, mas mostra a lista de verdade, que o dono pode mudar.

> [!analogia] Foto da lousa e janela da sala
>
> A aula acabou, e você quer a matéria. A **foto** guarda a lousa como estava. O professor apaga, e a sua foto continua igual. Pela **janela** do corredor, você vê a lousa **agora**, com o que mudar. Nos dois casos, você não consegue escrever nela.

```animacao
foto-e-janela-fl
```

## O problema

```dart main.dart
class Estante {
  final titulos = <String>[];
}

void main() {
  final estante = Estante();
  estante.titulos.add('Iracema');
  estante.titulos.clear();
  print(estante.titulos);
}
```

```text
[]
```

O campo é `final`, e mesmo assim qualquer um **esvaziou** a estante. O `final` só impede trocar a lista por outra. O recheio está aberto.

## Foto e janela, lado a lado

```dart main.dart
import 'dart:collection';

void main() {
  final lousa = ['adição'];

  final foto = List.unmodifiable(lousa);
  final janela = UnmodifiableListView(lousa);

  lousa.add('subtração');

  print('foto: $foto');
  print('janela: $janela');
}
```

```text
foto: [adição]
janela: [adição, subtração]
```

E quem tenta escrever:

```dart main.dart
void main() {
  final foto = List.unmodifiable(['adição']);
  foto.add('divisão');
}
```

```text
Unhandled exception:
Unsupported operation: Cannot add to an unmodifiable list
...
```

Repare **quando** falhou: rodando. O tipo das duas ainda é `List`, que tem `add`, e por isso o editor não avisa.

Se quiser que ele avise, devolva **`Iterable`**, que nem tem `add`:

```dart main.dart
Iterable<String> materia() => List.unmodifiable(['adição']);

void main() {
  materia().add('divisão');
}
```

```text
error - main.dart:4:13 - The method 'add' isn't defined for the type 'Iterable<String>'. Try correcting the name to the name of an existing method, or defining a method named 'add'. - undefined_method
```

## O jeito de proteger uma classe

A lista de verdade fica escondida, com `_`. Quem é de fora recebe a janela:

```dart main.dart
import 'dart:collection';

class Estante {
  final _titulos = <String>[];

  UnmodifiableListView<String> get titulos => UnmodifiableListView(_titulos);

  void guardar(String titulo) {
    if (_titulos.contains(titulo)) return;
    _titulos.add(titulo);
  }
}

void main() {
  final estante = Estante()
    ..guardar('Iracema')
    ..guardar('Iracema');
  print(estante.titulos);
}
```

```text
[Iracema]
```

Só há **um** caminho para pôr um livro, e ele confere repetidos.

## Qual escolher

| | Pode mudar? | Vê mudanças do original? | Custo |
| --- | --- | --- | --- |
| `const [...]` | Nunca | Não há original | Nenhum: já nasce pronta |
| `List.unmodifiable(x)` | Não | Não | Copia os itens |
| `UnmodifiableListView(x)` | Não, por ela | **Sim** | Quase nada |
| `final x = [...]` | **Sim** | É a original | Nenhum |

`Map` e `Set` têm versões iguais: `Map.unmodifiable`, `UnmodifiableMapView`, `Set.unmodifiable`.

## Mudar sem mudar

No Flutter, o costume é **criar outra lista** em vez de alterar a que existe:

```dart main.dart
void main() {
  const antes = ['Iracema', 'Helena'];

  final comNovo = [...antes, 'Vidas Secas'];
  final semHelena = antes.where((t) => t != 'Helena').toList();

  print(comNovo);
  print(semHelena);
  print(identical(antes, comNovo));
}
```

```text
[Iracema, Helena, Vidas Secas]
[Iracema]
false
```

Uma lista nova é fácil de notar: basta ver que **não é a mesma**. Ferramentas de estado dependem disso para saber que a tela precisa ser refeita. Está em [imutabilidade e copyWith](/conceitos/imutabilidade-e-copywith-no-flutter).

> [!sim] Proteja na fronteira
>
> Dentro da classe, use a lista comum. Converta só ao **entregar** para fora.

> [!nao] Copiar a cada leitura
>
> Um `get` com `List.unmodifiable` copia tudo toda vez que alguém lê. Em uma tela que rola, são muitas cópias. Prefira a janela.

> [!atencao] Congelar é raso
>
> A lista não muda, mas os **objetos** dentro dela podem mudar, se tiverem campos sem `final`. Para uma estante congelada de verdade, os livros também precisam ser imutáveis.
