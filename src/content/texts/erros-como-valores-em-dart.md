> [!definicao]
>
> Em vez de **lançar** uma exceção, a função pode **devolver** um valor que diz: “deu certo, aqui está” **ou** “não deu, o motivo é este”. O nome mais comum é **`Result`** (“resultado”). Quem chama recebe os dois casos **no tipo**, e o compilador cobra.

> [!analogia] A máquina que devolve a moeda
>
> Você põe a moeda e aperta o B4. A máquina entrega o chocolate **ou** devolve a moeda com o visor dizendo “B4 esgotado”. Nos dois casos, **algo sai pela frente**. A máquina ruim faz outra coisa: apita e desliga. Você fica sem saber se o problema foi a moeda, o chocolate ou a tomada.

```animacao
maquina-devolve-moeda-fl
```

## O problema escondido

Leia esta linha: `Future<String> buscarTitulo(int id)`. Ela pode falhar? **Não diz.** O Dart não obriga a função a avisar quais exceções lança. Você só descobre lendo o código dela, ou quando estoura.

## O Result

```dart main.dart
sealed class Result<T>;

class Ok<T>(final T valor) extends Result<T>;

class Falha<T>(final String motivo) extends Result<T>;

Result<String> buscarTitulo(int id) => switch (id) {
  7 => Ok('Iracema'),
  _ => Falha('não há livro com o código $id'),
};

void main() {
  for (final id in [7, 8]) {
    final texto = switch (buscarTitulo(id)) {
      Ok(:final valor) => 'Achei $valor',
      Falha(:final motivo) => 'Não deu: $motivo',
    };
    print(texto);
  }
}
```

```text
Achei Iracema
Não deu: não há livro com o código 8
```

O tipo `Result<String>` conta a verdade inteira. Não dá para usar o título **sem passar** pelo `switch`, e não dá para esquecer a falha:

```dart main.dart
void main() {
  print(buscarTitulo(8).toUpperCase());
  final texto = switch (buscarTitulo(8)) {
    Ok(:final valor) => valor,
  };
  print(texto);
}
```

```text
error - main.dart:2:25 - The method 'toUpperCase' isn't defined for the type 'Result<String>'. Try correcting the name to the name of an existing method, or defining a method named 'toUpperCase'. - undefined_method
error - main.dart:3:17 - The type 'Result<String>' isn't exhaustively matched by the switch cases since it doesn't match the pattern 'Falha<String>()'. Try adding a wildcard pattern or cases that match 'Falha<String>()'. - non_exhaustive_switch_expression
```

## Converter na fronteira

Os pacotes de rede e de banco lançam exceções. Um lugar só as transforma:

```dart main.dart
import 'dart:async';

Future<String> pacoteDeRede(int id) async {
  if (id == 7) return 'Iracema';
  throw TimeoutException('servidor lento');
}

Future<Result<String>> buscarNoServidor(int id) async {
  try {
    return Ok(await pacoteDeRede(id));
  } on TimeoutException {
    return Falha('O acervo demorou a responder.');
  } on FormatException {
    return Falha('O acervo mandou uma resposta estranha.');
  }
}

Future<void> main() async {
  for (final id in [7, 8]) {
    switch (await buscarNoServidor(id)) {
      case Ok(:final valor):
        print(valor);
      case Falha(:final motivo):
        print(motivo);
    }
  }
}
```

```text
Iracema
O acervo demorou a responder.
```

Da fronteira para dentro, não há `try` espalhado. Só o que foi **previsto** virou valor. Um `RangeError`, que é defeito, continua subindo e aparece no relatório.

## Encadear

Quando um passo depende do outro, um método evita `switch` dentro de `switch`:

```dart main.dart
sealed class Result<T> {
  Result<R> depois<R>(Result<R> Function(T valor) passo) => switch (this) {
    Ok(:final valor) => passo(valor),
    Falha(:final motivo) => Falha(motivo),
  };
}

class Ok<T>(final T valor) extends Result<T>;

class Falha<T>(final String motivo) extends Result<T>;

Result<int> lerCodigo(String texto) => switch (int.tryParse(texto)) {
  final int n => Ok(n),
  null => Falha('"$texto" não é um código'),
};

Result<String> buscar(int id) =>
    id == 7 ? Ok('Iracema') : Falha('não há livro $id');

void main() {
  for (final texto in ['7', '8', 'sete']) {
    switch (lerCodigo(texto).depois(buscar)) {
      case Ok(:final valor):
        print('Achei $valor');
      case Falha(:final motivo):
        print(motivo);
    }
  }
}
```

```text
Achei Iracema
não há livro 8
"sete" não é um código
```

Na primeira falha, os passos seguintes são **pulados**, e o motivo chega ao fim.

## Qual caminho?

| Situação | Melhor |
| --- | --- |
| Falha comum, e a tela precisa mostrar | `Result` |
| Só “tem ou não tem”, sem motivo | `null`, com `?` |
| Problema raro, tratado lá em cima | [Exceção](/conceitos/excecoes-em-dart) |
| Engano de quem programou | [`Error`](/conceitos/error-e-exception-em-dart), sem tratar |

O guia de arquitetura do Flutter mostra um `Result` parecido, entre a camada de dados e a tela. Há também pacotes com versões mais completas, em que ele costuma se chamar `Either`. Comece com o seu, de dez linhas.

> [!sim] Motivo com tipo
>
> Aqui o motivo é um texto, para caber no exemplo. No aplicativo, use uma família de [erros próprios](/conceitos/erros-proprios-em-dart), e a tela escolhe a frase.

> [!nao] Result em todas as funções
>
> Uma soma não falha. Embrulhar tudo enche o código de `switch` sem ganho. Use onde há rede, disco e entrada de gente.

> [!atencao] Ninguém obriga a olhar
>
> Se você chamar `salvar()` e ignorar o que ela devolve, a falha passa **em silêncio**, pior que uma exceção. Marque essas funções com `@useResult`, do pacote `meta`: o analisador avisa quando o resultado é jogado fora.
