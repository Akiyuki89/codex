> [!definicao]
>
> **Ordenar** é decidir quem vem antes. **Agrupar** é separar em montes por alguma característica. **Juntar** é combinar duas coleções que têm um dado em comum, como o código do livro.

> [!analogia] O baralho sobre a mesa
>
> Embaralharam tudo. Você pode pôr as cartas em **sequência**, do ás ao rei: ordenou. Pode fazer **quatro montes**, um por naipe: agrupou. Ou pegar dois baralhos e casar cada carta com a sua **gêmea**: juntou. São as mesmas cartas, com três arrumações.

```animacao
baralho-na-mesa-fl
```

## Ordenar

```dart main.dart
class Livro {
  const Livro(this.titulo, this.genero, this.ano);
  final String titulo;
  final String genero;
  final int ano;
  @override
  String toString() => '$titulo ($ano)';
}

const acervo = [
  Livro('Vidas Secas', 'romance', 1938),
  Livro('A Rosa do Povo', 'poesia', 1945),
  Livro('Iracema', 'romance', 1865),
  Livro('Libertinagem', 'poesia', 1930),
];

void main() {
  final porAno = [...acervo];
  porAno.sort((a, b) => a.ano.compareTo(b.ano));
  print(porAno);
}
```

```text
[Iracema (1865), Libertinagem (1930), Vidas Secas (1938), A Rosa do Povo (1945)]
```

O `sort` recebe uma função que compara **dois** itens. O `compareTo` devolve negativo se o primeiro vem antes, zero se empata, positivo se vem depois. Do maior para o menor? Troque de lugar: `b.ano.compareTo(a.ano)`.

Dois avisos:

- O `sort` **arruma a própria lista** e não devolve nada. Por isso copiamos antes com `[...acervo]`.
- Uma lista `const` não pode ser arrumada: dá erro.

## Mais curto, com o pacote collection

O **`collection`** é um pacote do time do Dart. Peça com `flutter pub add collection`:

```dart main.dart
import 'package:collection/collection.dart';

void main() {
  print(acervo.sortedBy((l) => l.titulo));

  final porGeneroEAno = acervo.sorted(
    (a, b) => switch (a.genero.compareTo(b.genero)) {
      0 => a.ano.compareTo(b.ano),
      final ordem => ordem,
    },
  );
  print(porGeneroEAno);
}
```

```text
[A Rosa do Povo (1945), Iracema (1865), Libertinagem (1930), Vidas Secas (1938)]
[Libertinagem (1930), A Rosa do Povo (1945), Iracema (1865), Vidas Secas (1938)]
```

`sortedBy` e `sorted` devolvem uma lista **nova**. No segundo caso há desempate: primeiro o gênero e, se for igual, o ano.

## Agrupar

```dart main.dart
import 'package:collection/collection.dart';

void main() {
  final montes = acervo.groupListsBy((l) => l.genero);
  montes.forEach((genero, livros) => print('$genero: $livros'));

  final contagem = montes.map((genero, livros) => MapEntry(genero, livros.length));
  print(contagem);
}
```

```text
romance: [Vidas Secas (1938), Iracema (1865)]
poesia: [A Rosa do Povo (1945), Libertinagem (1930)]
{romance: 2, poesia: 2}
```

O resultado é um `Map`: a chave é o naipe, e o valor é o monte. É o que uma tela com seções precisa.

## Juntar

O servidor manda empréstimos só com o **código** do livro. Para mostrar o título, monte antes um mapa por código:

```dart main.dart
void main() {
  const livros = [(id: 7, titulo: 'Iracema'), (id: 9, titulo: 'Helena')];
  const emprestimos = [(livro: 9, leitor: 'Bia'), (livro: 4, leitor: 'Caio')];

  final porId = {for (final l in livros) l.id: l};

  for (final e in emprestimos) {
    print('${e.leitor}: ${porId[e.livro]?.titulo ?? 'livro não encontrado'}');
  }
}
```

```text
Bia: Helena
Caio: livro não encontrado
```

O mapa é montado **uma vez**. Procurar na lista a cada empréstimo faria o trabalho crescer multiplicando um tamanho pelo outro. Aqueles parênteses com nomes são [records](/conceitos/records-em-dart).

Para andar por duas listas lado a lado, o pacote tem `IterableZip([a, b])`.

## Letras e acentos

```dart main.dart
void main() {
  print(['Zélia', 'Érico', 'ana', 'Bruno']..sort());
}
```

```text
[Bruno, Zélia, ana, Érico]
```

Para o computador, vale o número de cada letra: maiúsculas primeiro, depois minúsculas, e as acentuadas no fim. Uma saída simples é comparar versões **sem acento e em minúsculas**, guardadas em um campo próprio, como `tituloParaBusca`. O Dart não traz pronta a ordem alfabética de cada idioma.

| Quero | Método | Muda a original? |
| --- | --- | --- |
| Arrumar a própria lista | `sort` | Sim |
| Uma cópia em ordem | `sorted`, `sortedBy` | Não |
| Montes por chave | `groupListsBy` | Não |
| Inverter | `reversed` | Não |

> [!sim] Ordene onde é mais barato
>
> Se o servidor ou o banco já podem devolver em ordem, peça a eles. O celular recebe pronto.

> [!nao] sort dentro do build
>
> A tela pode ser desenhada muitas vezes por segundo. Ordene quando os dados **chegam**, e guarde o resultado.

> [!atencao] Empatados podem trocar de lugar
>
> A documentação do `sort` não garante manter a ordem anterior entre iguais. Testamos com 40 itens e só três valores: os empatados saíram **embaralhados**. O `mergeSort`, do pacote `collection`, garante, e no mesmo teste manteve a ordem. Outra saída é sempre ter um desempate.
