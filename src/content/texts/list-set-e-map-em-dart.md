> [!definicao]
>
> Uma **coleção** guarda vários valores em um nome só. **`List`** é uma fila com posições. **`Set`** é um conjunto **sem repetidos**. **`Map`** guarda **pares**: uma chave leva a um valor.

> [!analogia] Playlist, lista de presença e cardápio
>
> Na **playlist**, a ordem importa, e a mesma música pode tocar duas vezes: é a `List`. Na **lista de presença**, cada nome entra uma vez, e a pergunta é “fulano veio?”: é o `Set`. No **cardápio**, você procura pelo prato e acha o preço: é o `Map`.

```animacao
playlist-presenca-cardapio-fl
```

## List: em ordem

```dart main.dart
void main() {
  final fila = ['Bia', 'Caio'];
  fila.add('Duda');
  fila.insert(0, 'Ana');

  print(fila);
  print(fila[0]);
  print('${fila.length} pessoas, a última é ${fila.last}');

  fila.remove('Caio');
  print(fila);
}
```

```text
[Ana, Bia, Caio, Duda]
Ana
4 pessoas, a última é Duda
[Ana, Bia, Duda]
```

A primeira posição é a **zero**. Pedir uma posição que não existe, como `fila[9]`, derruba o programa. Para o primeiro item de uma lista que pode estar vazia, use `fila.firstOrNull`.

## Set: sem repetidos

```dart main.dart
void main() {
  final presentes = {'Bia', 'Caio'};

  print(presentes.add('Duda'));
  print(presentes.add('Bia'));
  print(presentes);
  print(presentes.contains('Caio'));

  final inscritos = {'Bia', 'Duda', 'Edu'};
  print('Faltaram: ${inscritos.difference(presentes)}');
}
```

```text
true
false
{Bia, Caio, Duda}
true
Faltaram: {Edu}
```

O segundo `add` devolveu `false`: Bia já estava. Um `Set` também sabe comparar grupos: `difference` (só de um lado), `intersection` (dos dois) e `union` (todos).

Quer tirar repetidos de uma lista? `lista.toSet().toList()`.

## Map: por nome

```dart main.dart
void main() {
  final copias = {'Iracema': 2, 'Helena': 1};

  copias['Vidas Secas'] = 4;
  copias.update('Helena', (n) => n + 1);

  print(copias['Iracema']);
  print(copias['Dom Casmurro']);
  print(copias['Dom Casmurro'] ?? 0);

  for (final MapEntry(:key, :value) in copias.entries) {
    print('$key: $value');
  }
}
```

```text
2
null
0
Iracema: 2
Helena: 2
Vidas Secas: 4
```

Quem não está no mapa volta como **`null`**, e por isso o `?? 0`. No `for`, o `MapEntry(:key, :value)` separa a chave e o valor de cada par.

As chaves `{ }` servem para os dois: com dois-pontos dentro é `Map`, sem eles é `Set`. E `{}` vazio é um **`Map`**. Para um conjunto vazio, diga o tipo: `<String>{}`.

## Qual usar

| Pergunta | Coleção |
| --- | --- |
| A ordem conta? Pode repetir? | `List` |
| Só quero saber se está lá | `Set` |
| Tenho um nome ou código e quero o resto | `Map` |

A diferença aparece quando cresce. Procuramos 20 mil códigos, um por um, em 20 mil livros:

| Onde | Tempo |
| --- | --- |
| `List` | 509 ms |
| `Set` | 1,6 ms |

A lista olha item por item. O `Set` e o `Map` calculam **onde** o valor deveria estar e vão direto, como quem abre o cardápio na página certa.

## O tipo de dentro

O Dart descobre: `['Bia']` é `List<String>`, e pôr um número ali não compila. Em uma coleção vazia não há de onde descobrir, então escreva: `final fila = <String>[];`.

> [!sim] Mapa para achar, lista para mostrar
>
> Em telas, a lista dá a ordem. Se você vive procurando nela por código, monte também um `Map` de código para livro.

> [!nao] contains de lista dentro de um for
>
> São duas buscas uma dentro da outra. Com dez itens, ninguém nota. Com dez mil, a tela trava. Transforme em `Set` antes.

> [!atencao] A ordem é a de chegada
>
> O `Set` e o `Map` comuns do Dart **lembram a ordem** em que você pôs os itens. Em outras linguagens isso não é garantido. Se quiser sempre em ordem de chave, há o `SplayTreeMap`, em `dart:collection`.
