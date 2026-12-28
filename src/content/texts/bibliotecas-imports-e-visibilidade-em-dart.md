> [!definicao]
>
> No Dart, cada **arquivo** é uma **biblioteca**. Com **`import`**, um arquivo usa o que outro oferece. **Visibilidade** é o que cada um deixa à mostra: tudo, menos os nomes que começam com **`_`**.

> [!analogia] Palco e bastidores
>
> O público vê o **palco**: atores, luz, cenário. Atrás da cortina ficam as cordas, a maquiagem, o papelão. Ninguém precisa saber como a tempestade é feita. E a companhia pode trocar o truque amanhã, porque ninguém na plateia dependia dele. O `_` é a placa “somente equipe”.

```animacao
palco-e-bastidores-fl
```

## Três origens

| Começa com | Vem de | Exemplo |
| --- | --- | --- |
| `dart:` | Da própria linguagem | `import 'dart:convert';` |
| `package:` | De um pacote, inclusive o seu | `import 'package:intl/intl.dart';` |
| Só o caminho | De um arquivo vizinho | `import 'multa.dart';` |

O básico, como `String`, `List` e `print`, vem de `dart:core`, que já está importado em todo arquivo.

## Palco e bastidores no código

```dart multa.dart
const _centavosPorDia = 75;

int calcularMulta(int dias) => dias <= _tolerancia() ? 0 : dias * _centavosPorDia;

int _tolerancia() => 1;
```

```dart main.dart
import 'multa.dart';

void main() {
  print(calcularMulta(1));
  print(calcularMulta(4));
}
```

```text
0
300
```

Só `calcularMulta` está no palco. Tentar mexer nas cordas não compila:

```dart main.dart
import 'multa.dart';

void main() {
  print(_centavosPorDia);
}
```

```text
error - main.dart:4:9 - Undefined name '_centavosPorDia'. Try correcting the name to one that is defined, or defining the name. - undefined_identifier
```

O valor da multa pode mudar, ou vir do servidor, e nenhuma tela quebra. Elas nem sabiam do `75`.

Não há palavras `public` e `private`. O sublinhado faz parte do nome, e vale para funções, classes, campos e variáveis. E a cerca é o **arquivo**, e não a classe: duas classes no mesmo arquivo enxergam o `_` uma da outra.

## Nomes que se repetem

Dois arquivos oferecem um `calcularMulta`? O Dart não escolhe por você:

```dart antiga.dart
int calcularMulta(int dias) => dias * 10;
```

```dart main.dart
import 'antiga.dart';
import 'multa.dart';

void main() {
  print(calcularMulta(4));
}
```

```text
error - main.dart:5:9 - The name 'calcularMulta' is defined in the libraries 'package:sebinho/antiga.dart' and 'package:sebinho/multa.dart'. Try using 'as prefix' for one of the import directives, or hiding the name from all but one of the imports. - ambiguous_import
```

Com **`as`**, um deles ganha sobrenome:

```dart main.dart
import 'antiga.dart' as antiga;
import 'multa.dart';

void main() {
  print(calcularMulta(4));
  print(antiga.calcularMulta(4));
}
```

```text
300
40
```

- **`show`** traz só o que você citar: `import 'dart:math' show max;`.
- **`hide`** traz tudo, menos o citado.

## Uma porta só

Quando uma parte do projeto tem muitos arquivos, um deles pode reunir os outros com **`export`**:

```text lib/acervo.dart
export 'src/livro.dart';
export 'src/multa.dart' show calcularMulta;
```

Quem usa importa `acervo.dart` e pronto. Nos pacotes, o costume é este: tudo o que está em `lib/src/` é bastidor, e o arquivo em `lib/` é o palco. Não importe o `src` de um pacote alheio, porque ele pode mudar sem aviso.

> [!sim] Comece com sublinhado
>
> Na dúvida, esconda. Mostrar depois é apagar um caractere. Esconder depois quebra quem já usava.

> [!nao] Um arquivo utils.dart com tudo
>
> Ele cresce, e todo mundo depende dele. Dê ao arquivo o nome do assunto: `multa.dart`, `datas.dart`.

> [!atencao] part não é import
>
> Você verá `part 'livro.g.dart';` em arquivos com código gerado. Isso **cola** o outro arquivo dentro deste: viram uma biblioteca só, e um enxerga o `_` do outro. Fora do código gerado, prefira o `import`.
