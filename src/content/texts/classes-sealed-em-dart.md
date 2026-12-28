> [!definicao]
>
> Uma classe **`sealed`** (“selada”) só pode ter filhos **no mesmo arquivo**. Com a família fechada, o compilador conhece **todos** os casos, e o `switch` pode exigir que nenhum seja esquecido.

> [!analogia] O resultado do pênalti
>
> O jogador chutou. O que pode ter acontecido? **Gol**, **defesa** ou **para fora**. Não há quarta opção. E cada uma traz uma informação própria: em que canto entrou, qual goleiro pegou, por cima ou pelo lado. O locutor precisa ter uma frase para cada uma, porque uma delas **vai** acontecer.

```animacao
resultado-do-penalti-fl
```

## Três estados de uma busca

```dart main.dart
sealed class Busca;

class Procurando extends Busca;

class Achou(final List<String> titulos) extends Busca;

class Falhou(final String motivo) extends Busca;

String tela(Busca busca) => switch (busca) {
  Procurando() => 'Procurando...',
  Achou(titulos: []) => 'Nenhum livro com esse nome',
  Achou(:final titulos) => 'Achei ${titulos.length}: ${titulos.join(', ')}',
  Falhou(:final motivo) => 'Não deu: $motivo',
};

void main() {
  print(tela(Procurando()));
  print(tela(Achou([])));
  print(tela(Achou(['Iracema', 'Helena'])));
  print(tela(Falhou('sem internet')));
}
```

```text
Procurando...
Nenhum livro com esse nome
Achei 2: Iracema, Helena
Não deu: sem internet
```

- `Achou` traz os títulos. `Falhou` traz o motivo. `Procurando` não traz nada. Um `enum` não consegue isso, porque os dados mudam a cada busca.
- Não há caso `_` para o resto, e o compilador aceita: **não existe** resto.
- A lista vazia ganhou um caso só dela, com um [padrão](/conceitos/padroes-e-desestruturacao-em-dart).

As classes terminam em ponto e vírgula porque não têm corpo. É a forma curta, explicada em [classes e construtores](/conceitos/classes-e-construtores-em-dart).

## O que ela impede

A alternativa comum são três campos soltos:

```dart
class EstadoSolto {
  bool carregando = false;
  String? erro;
  List<String>? titulos;
}
```

Aqui cabe `carregando = true` **com** erro **e** com títulos. O que a tela mostra? Com três campos, há oito combinações, e só três fazem sentido. A família selada só permite as que existem.

## Quando nasce um caso novo

Alguém acrescenta `SemPermissao` e esquece a tela:

```dart main.dart
sealed class Busca;

class Procurando extends Busca;
class Achou(final List<String> titulos) extends Busca;
class SemPermissao extends Busca;

String tela(Busca busca) => switch (busca) {
  Procurando() => 'Procurando...',
  Achou(:final titulos) => 'Achei ${titulos.length}',
};
```

```text
error - main.dart:7:29 - The type 'Busca' isn't exhaustively matched by the switch cases since it doesn't match the pattern 'SemPermissao()'. Try adding a wildcard pattern or cases that match 'SemPermissao()'. - non_exhaustive_switch_expression
```

Em um projeto grande, o compilador entrega a **lista completa** dos lugares a acertar. Ninguém precisa lembrar.

## enum, sealed ou classe comum?

| Pergunta | Use |
| --- | --- |
| Opções fixas, sem dados que variam? | [`enum`](/conceitos/enums-em-dart) |
| Casos fechados, cada um com os seus dados? | `sealed` |
| Qualquer um pode criar um tipo novo? | `abstract` ou `interface` |

Uma classe `sealed` já é abstrata: não se cria uma `Busca` pura.

## Uma família genérica

Quase todo aplicativo tem um “carregando, pronto, erro”. Dá para escrever uma vez, deixando o tipo do conteúdo em aberto:

```dart main.dart
sealed class Estado<T>;

class Espera<T> extends Estado<T>;
class Pronto<T>(final T valor) extends Estado<T>;
class Erro<T>(final String motivo) extends Estado<T>;

String mostrar<T>(Estado<T> estado) => switch (estado) {
  Espera() => '...',
  Pronto(:final valor) => 'valor: $valor',
  Erro(:final motivo) => 'erro: $motivo',
};

void main() {
  print(mostrar(Pronto(42)));
  print(mostrar(Erro<int>('sem rede')));
}
```

```text
valor: 42
erro: sem rede
```

O `<T>` é um [generic](/conceitos/generics-em-dart): um espaço para o tipo que virá.

> [!sim] Um arquivo por família
>
> A classe selada e os filhos moram juntos, e isso ajuda quem lê: abriu o arquivo, viu todos os casos.

> [!nao] Pôr um _ no switch
>
> Ele cala o compilador, e o caso novo passa em silêncio. Era exatamente o aviso que você queria receber.

> [!atencao] Fechada para filhos diretos
>
> Os filhos `Achou` e `Falhou` não são selados. Outro arquivo ainda pode herdar **deles**. Isso não estraga o `switch`, porque um neto de `Busca` continua sendo um `Achou`. Se quiser impedir, marque-os com `final`.
