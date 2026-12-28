> [!definicao]
>
> **`assert`** é uma frase de confiança: “aqui, isto **tem** de ser verdade”. Se não for, o programa para na hora e mostra onde. Ele só age **enquanto você desenvolve**. No aplicativo publicado, a linha não existe.

> [!analogia] O andaime da obra
>
> Enquanto a casa é construída, há andaimes. Eles deixam o pedreiro chegar perto e ver a rachadura cedo. Na entrega das chaves, o andaime **vai embora**. Ninguém mora com ele, e ninguém pendura nele o lustre da sala, porque o lustre iria junto.

```animacao
andaime-da-obra-fl
```

## Um exemplo

O prazo de um empréstimo nunca deveria ser zero ou negativo. Se for, alguém errou **no código**:

```dart main.dart
DateTime devolucao(DateTime retirada, int prazo) {
  assert(prazo > 0, 'O prazo tem de ser positivo, veio $prazo');
  return DateTime(retirada.year, retirada.month, retirada.day + prazo);
}

void main() {
  print(devolucao(DateTime(2026, 12, 28), -14));
}
```

```text Durante o desenvolvimento
Unhandled exception:
'main.dart': Failed assertion: line 2 pos 10: 'prazo > 0': O prazo tem de ser positivo, veio -14
#0      _AssertionError._doThrowNew (dart:core-patch/errors_patch.dart:67:4)
#1      _AssertionError._throwNew (dart:core-patch/errors_patch.dart:49:5)
#2      devolucao (main.dart:2:10)
#3      main (main.dart:7:9)
#4      _delayEntrypointInvocation.<anonymous closure> (dart:isolate-patch/isolate_patch.dart:313:19)
...
```

O erro diz a condição que falhou, a sua mensagem e a linha. Você descobre no minuto em que errou.

## O mesmo código na loja

```dart main.dart
void main() {
  print(devolucao(DateTime(2026, 12, 28), -14));
}
```

```text Sem as conferências
2026-12-14 00:00:00.000
```

Nenhum aviso. A função seguiu e devolveu uma data **no passado**. É assim que o aplicativo publicado se comporta: o `assert` é ignorado, e nem a conta dentro dele é feita.

| Onde | `assert` funciona? |
| --- | --- |
| `flutter run` (modo de desenvolvimento) | Sim |
| `flutter test` e `dart test` | Sim |
| Aplicativo da loja (modo *release*) | **Não** |
| `dart run` no terminal | Só com `--enable-asserts` |

A última linha engana muita gente. Quem testa um `assert` com `dart run` acha que ele está quebrado.

## Você já se beneficia dele

O próprio Flutter usa muitos. Várias das telas vermelhas de erro, com o texto *Failed assertion*, são um `assert` do Flutter explicando que você montou algo de um jeito impossível. É por isso que essas explicações só aparecem no desenvolvimento.

O lugar mais comum nas suas classes é o construtor:

```dart main.dart
class Nota {
  const Nota(this.valor) : assert(valor >= 0 && valor <= 5);
  final double valor;
}

void main() {
  final digitada = double.parse('7');
  print(Nota(digitada).valor);
}
```

```text
Unhandled exception:
'main.dart': Failed assertion: line 2 pos 35: 'valor >= 0 && valor <= 5': is not true.
#0      _AssertionError._doThrowNew (dart:core-patch/errors_patch.dart:67:4)
#1      _AssertionError._throwNew (dart:core-patch/errors_patch.dart:49:5)
...
```

E se o objeto for `const`, a conferência acontece **antes de rodar**. O editor já risca de vermelho:

```dart main.dart
class Nota {
  const Nota(this.valor) : assert(valor >= 0 && valor <= 5);
  final double valor;
}

void main() {
  print(const Nota(7).valor);
}
```

```text
error - main.dart:7:9 - Evaluation of this constant expression throws an exception. - const_eval_throws_exception
```

## Quem errou?

| Situação | Use |
| --- | --- |
| Outro programador passou um valor impossível | `assert` |
| A pessoa digitou uma nota 7 | Validação, com mensagem na tela |
| O servidor respondeu algo estranho | [Exceção](/conceitos/excecoes-em-dart) |
| Falhar em produção seria grave | `throw ArgumentError(...)`, que não some |

> [!sim] Escreva a mensagem
>
> O segundo parâmetro é um bilhete para você mesmo, daqui a três meses. Diga o que esperava e o que veio.

> [!nao] Trabalho dentro do assert
>
> `assert(salvar())` salva no seu computador e **não salva** na loja. O lustre foi embora com o andaime. O defeito só existe para quem usa.

> [!atencao] assert não é segurança
>
> Uma regra que protege dinheiro, dados ou permissão precisa valer sempre. Use `if` com `throw`, e confira de novo no servidor. O `assert` é uma ajuda para achar enganos cedo, e só.
