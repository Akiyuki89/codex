> [!definicao]
>
> Um **record** é um **grupinho de valores** que andam juntos, escrito entre parênteses, **sem precisar criar uma classe**. As partes podem ser reconhecidas pela posição ou pelo nome.

> [!analogia] A bandeja do café
>
> Você quer levar café, pão e suco para a mesa. Três viagens? Não: uma **bandeja**. Ela não é um móvel, não tem nome próprio, ninguém guarda na sala. Só junta as coisas durante o caminho. Chegou, cada um pega o seu, e a bandeja volta.

```animacao
bandeja-do-cafe-fl
```

## Devolver duas coisas

Uma função só devolve **um** valor. Com um record, esse valor leva vários:

```dart main.dart
(int, int) emSemanas(int dias) => (dias ~/ 7, dias % 7);

void main() {
  final (semanas, dias) = emSemanas(17);
  print('$semanas semanas e $dias dias');

  final bandeja = emSemanas(17);
  print(bandeja.$1);
}
```

```text
2 semanas e 3 dias
2
```

- `(int, int)` é o **tipo** do record.
- `final (semanas, dias) = ...` esvazia a bandeja: cada parte vai para uma variável. O nome disso é **desestruturação**.
- Sem esvaziar, as partes sem nome são **`$1`**, `$2`. A contagem começa em **um**, e não em zero.

## Partes com nome

`$1` e `$2` não dizem o que são. Com nome, dizem:

```dart main.dart
({String titulo, int livres}) consultar(String busca) {
  return (titulo: 'Iracema', livres: 2);
}

void main() {
  final achado = consultar('ira');
  print('${achado.titulo}: ${achado.livres} livres');

  final (:titulo, :livres) = consultar('ira');
  print('$titulo: $livres');
}
```

```text
Iracema: 2 livres
Iracema: 2
```

No tipo, as partes com nome ficam entre **chaves**. O `(:titulo, :livres)` cria variáveis com os **mesmos nomes** das partes.

## Iguais por dentro, iguais

```dart main.dart
void main() {
  final a = (estante: 'B', numero: 12);
  final b = (numero: 12, estante: 'B');
  print(a == b);

  final visitas = <(String, int), int>{};
  visitas[('B', 12)] = 1;
  visitas[('B', 12)] = 2;
  print(visitas);
}
```

```text
true
{(B, 12): 2}
```

Uma classe sua precisaria de `==` e `hashCode` escritos à mão. O record já traz os dois. Por isso ele serve de **chave** em um mapa, quando a chave tem duas partes.

A ordem das partes com nome não importa. A das partes por posição, sim.

## Não muda

```dart main.dart
void main() {
  final lugar = (estante: 'B', numero: 12);
  lugar.numero = 13;
}
```

```text
error - main.dart:3:9 - The setter 'numero' isn't defined for the type '({String estante, int numero})'. Try importing the library that defines 'numero', correcting the name to the name of an existing setter, or defining a setter or field named 'numero'. - undefined_setter
```

Precisa de outro valor? Crie outro record. Não há `copyWith` pronto.

## Record ou classe?

| Pergunta | Record | Classe |
| --- | --- | --- |
| Junta valores só de passagem? | **Sim** | Exagero |
| Tem regras ou métodos? | Não dá | **Sim** |
| Aparece em cinco arquivos? | Fica solto | **Sim** |
| Precisa esconder um campo? | Não dá | **Sim** |
| Compara pelo conteúdo? | Já vem | Você escreve |

Dois records com a mesma forma são do **mesmo tipo**, mesmo que um seja “estante e número” e o outro “rua e casa”. Uma classe separa os dois.

> [!sim] Nomeie a partir de três
>
> `(titulo: ..., autor: ..., ano: ...)` se lê sozinho. `($1, $2, $3)` obriga a voltar à função para lembrar.

> [!nao] Record viajando pelo projeto
>
> Se o mesmo grupinho aparece em várias telas, ele já é um conceito do seu aplicativo. Dê a ele uma classe com nome. Enquanto não chega lá, um [typedef](/conceitos/typedef-em-dart) ajuda.

> [!atencao] Um valor só pede vírgula
>
> `(5)` é o número 5 entre parênteses. O record de uma parte só é **`(5,)`**, com vírgula. Você quase nunca vai precisar, mas é bom reconhecer.
