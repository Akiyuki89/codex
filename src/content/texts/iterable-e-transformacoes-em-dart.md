> [!definicao]
>
> **`Iterable`** é o nome do Dart para **tudo o que dá para percorrer**: listas, conjuntos e outras sequências. Ele traz operações prontas: **`where`** filtra, **`map`** transforma e **`fold`** resume tudo em um valor.

> [!analogia] O lava-rápido em etapas
>
> O carro entra na esteira. Primeira etapa: água. Segunda: espuma. Terceira: secagem. Cada etapa faz **uma coisa** e passa adiante. Quer cera? Encaixe mais uma. Ninguém redesenha a esteira. Cada operação do `Iterable` é uma dessas etapas.

```animacao
lava-rapido-fl
```

## Filtrar e transformar

```dart main.dart
class Livro {
  const Livro(this.titulo, this.paginas, {this.livre = true});
  final String titulo;
  final int paginas;
  final bool livre;
}

const acervo = [
  Livro('Iracema', 128),
  Livro('Dom Casmurro', 256, livre: false),
  Livro('Vidas Secas', 176),
  Livro('Grande Sertão', 624),
];

void main() {
  final curtos = acervo
      .where((l) => l.livre)
      .where((l) => l.paginas < 200)
      .map((l) => '${l.titulo} (${l.paginas} p.)')
      .toList();
  print(curtos);
}
```

```text
[Iracema (128 p.), Vidas Secas (176 p.)]
```

Leia de cima para baixo: dos livros, os livres; deles, os curtos; de cada um, uma frase; tudo em uma lista. O `acervo` continua inteiro.

- **`where`** recebe uma pergunta. Fica quem responde sim.
- **`map`** troca cada item por outra coisa. Não confunda com o tipo `Map`: aqui é o verbo, “mapear”.
- **`toList`** fecha a esteira e entrega a lista.

## Resumir em um valor

```dart main.dart
void main() {
  final paginas = acervo.fold(0, (soma, livro) => soma + livro.paginas);
  print('$paginas páginas');

  print(acervo.any((l) => l.paginas > 500));
  print(acervo.every((l) => l.livre));
}
```

```text
1184 páginas
true
false
```

O **`fold`** começa em um valor, aqui `0`, e vai juntando item por item. Existe o `reduce`, parecido, que começa do primeiro item. Ele **quebra com lista vazia**, e o `fold` não.

## Achar um

`firstWhere` devolve o primeiro que servir. Se nenhum servir, **derruba o programa**:

```dart main.dart
void main() {
  final longo = acervo.firstWhere((l) => l.paginas > 1000);
  print(longo.titulo);
}
```

```text
Unhandled exception:
Bad state: No element
...
```

Quando “não achei” é uma resposta normal, use `where(...)` com **`firstOrNull`**:

```dart main.dart
void main() {
  final longo = acervo.where((l) => l.paginas > 1000).firstOrNull;
  print(longo?.titulo ?? 'Nenhum');
}
```

```text
Nenhum
```

## As mais usadas

| Quero | Use |
| --- | --- |
| Só alguns | `where` |
| Trocar cada um | `map` |
| Uma lista dentro de cada item, tudo junto | `expand` |
| Os primeiros, ou pular alguns | `take`, `skip` |
| Só os de um tipo | `whereType<Livro>()` |
| Somar, contar, acumular | `fold` |
| Existe algum? Todos são? | `any`, `every` |
| Juntar textos com vírgula | `join(', ')` |
| A posição e o item | `indexed` |

## Nada acontece até você pedir

`where` e `map` **não percorrem** a coleção na hora. Eles montam a esteira. O carro só anda quando alguém pede o resultado: um `for`, um `toList`, um `length`. Isso evita trabalho e guarda uma surpresa, contada em [operações preguiçosas](/conceitos/operacoes-preguicosas-em-dart).

> [!sim] Uma etapa, uma ideia
>
> Dois `where` seguidos, um para “livre” e outro para “curto”, leem melhor que um só com `&&`. O custo é quase o mesmo.

> [!nao] map para efeito
>
> `lista.map(print);` não imprime nada, porque ninguém pediu o resultado. Para **fazer** algo com cada item, use `for`.

> [!atencao] isEmpty no lugar de length == 0
>
> Em um `Iterable` com `where`, o `length` percorre tudo para contar. O `isEmpty` para no primeiro que achar. Com listas dá na mesma. Com esteiras compridas, não.
