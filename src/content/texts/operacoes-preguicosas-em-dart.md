> [!definicao]
>
> Uma operação **preguiçosa** (*lazy*) **não faz nada** quando você a escreve. Ela anota o pedido e só trabalha quando alguém quer um resultado, item por item. No Dart, `where`, `map`, `take`, `skip` e `expand` são assim.

> [!analogia] O garimpeiro que para na pepita
>
> Um garimpeiro sensato não peneira o rio inteiro para depois procurar ouro no monte. Ele peneira **uma bateia por vez** e olha. Achou a pepita de que precisava? **Vai embora.** O resto do rio continua lá, sem ninguém ter mexido. O preguiçoso, aqui, é o esperto.

```animacao
garimpeiro-na-bateia-fl
```

## Espiando o trabalho

```dart main.dart
void main() {
  final paginas = [90, 300, 450, 120, 700];

  final longos = paginas.where((p) {
    print('peneirando $p');
    return p > 200;
  });

  print('Nada foi feito ainda.');
  print('Achei: ${longos.first}');
}
```

```text
Nada foi feito ainda.
peneirando 90
peneirando 300
Achei: 300
```

Dois fatos:

1. “Nada foi feito” saiu **antes** da peneira. Escrever o `where` não executou coisa alguma.
2. Depois de achar o 300, parou. O 450, o 120 e o 700 **nem foram olhados**.

## Um item por vez, pela esteira toda

```dart main.dart
void main() {
  final saida = [1, 2, 3]
      .map((n) {
        print('  dobrar $n');
        return n * 2;
      })
      .where((n) {
        print('  testar $n');
        return n > 2;
      })
      .take(1);
  print(saida.toList());
}
```

```text
  dobrar 1
  testar 2
  dobrar 2
  testar 4
[4]
```

Não se dobram todos para depois testar todos. O 1 passa pelas duas etapas, depois o 2. Com o `take(1)` satisfeito, o 3 não chega a entrar. E nenhuma lista intermediária foi criada.

## A surpresa: trabalho repetido

O resultado preguiçoso **não fica guardado**. Cada vez que alguém pergunta, a esteira roda de novo:

```dart main.dart
void main() {
  var consultas = 0;
  final caros = [1, 2, 3].map((n) {
    consultas++;
    return n * 100;
  });

  print(caros.length);
  print(caros.last);
  print(caros.join(' '));
  print('consultas: $consultas');

  consultas = 0;
  final guardados = [1, 2, 3].map((n) {
    consultas++;
    return n * 100;
  }).toList();
  print(guardados.last);
  print(guardados.join(' '));
  print('com toList: $consultas');
}
```

```text
3
300
100 200 300
consultas: 4
300
100 200 300
com toList: 3
```

O `length` não precisou de conta nenhuma: o `map` não muda a quantidade. O `last` calculou só o último. O `join` calculou os três. Foram quatro contas para três itens. Com **`toList`**, foram três, uma por item, não importa quantas vezes você leia depois.

## E se a lista mudar no meio?

```dart main.dart
void main() {
  final fila = ['Bia', 'Caio'];
  final comB = fila.where((n) => n.startsWith('B'));

  fila.add('Bento');
  print(comB.toList());
}
```

```text
[Bia, Bento]
```

O Bento apareceu, mesmo tendo chegado **depois** do `where`. O pedido foi anotado antes, mas a leitura só aconteceu no fim.

| Situação | Feche com `toList()`? |
| --- | --- |
| Vou percorrer uma vez, em um `for` | Não precisa |
| Só quero o primeiro, ou saber se há algum | Não: perderia a economia |
| Vou ler várias vezes | **Sim** |
| A conta é cara ou muda algo | **Sim** |
| Vou guardar em um campo ou no estado | **Sim** |

> [!sim] Esteira por dentro, lista por fora
>
> Dentro da função, encadeie à vontade. Na hora de devolver para o resto do aplicativo, `toList()`. Quem recebe não precisa saber que havia uma esteira.

> [!nao] Mudar algo dentro do map
>
> Somar um contador, gravar, chamar o servidor: você não controla quantas vezes nem quando aquilo roda. O `map` deve só transformar.

> [!atencao] A mesma preguiça salva a rolagem
>
> O `ListView.builder` do Flutter só monta as linhas que estão **perto da tela**. Uma lista de dez mil livros abre depressa porque quase ninguém foi construído ainda. É a mesma ideia, em outra roupa: veja [ListView e GridView](/conceitos/listview-e-gridview-no-flutter).
