> [!definicao]
>
> **`null`** é a ausência de valor: “nada aqui”. **Null safety** é a regra do Dart que separa os tipos em dois: os que **sempre** têm valor (`String`) e os que **podem não ter** (`String?`). Quem pode faltar precisa ser conferido antes.

> [!analogia] O interfone antes de subir
>
> Você vai visitar um amigo no quinto andar, sem elevador. Subir sem avisar é arriscar cinco lances de escada para achar a porta fechada. O **interfone** resolve lá embaixo: tem alguém? Suba. Não tem? Volte outra hora. O `?` no tipo é o prédio dizendo: “aqui, toque o interfone antes”.

```animacao
interfone-antes-de-subir-fl
```

## O ponto de interrogação

Nem todo livro foi emprestado. Quando está na estante, não há leitor:

```dart main.dart
void main() {
  String titulo = 'Iracema';
  String? leitor;

  print(titulo.length);
  print(leitor.length);
  titulo = null;
}
```

```text
error - main.dart:6:16 - The property 'length' can't be unconditionally accessed because the receiver can be 'null'. Try making the access conditional (using '?.') or adding a null check to the target ('!'). - unchecked_use_of_nullable_value
error - main.dart:7:12 - A value of type 'Null' can't be assigned to a variable of type 'String'. Try changing the type of the variable, or casting the right-hand type to 'String'. - invalid_assignment
```

- `titulo` é `String`: **sempre** tem texto, e pôr `null` ali é proibido.
- `leitor` é `String?`: pode ter texto ou `null`. Por isso o Dart **recusa** o `.length` direto.

Sem essa regra, o erro só apareceria na mão de quem usa o aplicativo.

## Tocar o interfone

A conferência mais simples é um `if`. Depois dele, o Dart **lembra**:

```dart main.dart
String situacao(String? leitor) {
  if (leitor == null) {
    return 'Na estante';
  }
  return 'Com ${leitor.toUpperCase()}';
}

void main() {
  print(situacao(null));
  print(situacao('Bia'));
}
```

```text
Na estante
Com BIA
```

Na linha do `toUpperCase`, `leitor` já é tratado como `String`, sem `?`. O nome disso é **promoção**. O compilador percebeu que, se fosse `null`, a função teria saído antes.

Há atalhos para os casos comuns, como `leitor ?? 'ninguém'` e `leitor?.length`. Eles estão em [operadores que tratam null](/conceitos/operadores-que-tratam-null-em-dart).

## A promessa perigosa

O **`!`** diz ao compilador: “confie em mim, há valor”. Ele confia. E, se for mentira:

```dart main.dart
void main() {
  String? leitor;
  print(leitor!.length);
}
```

```text
Unhandled exception:
Null check operator used on a null value
#0      main (main.dart:3:15)
...
```

O programa cai, com uma das mensagens de erro mais conhecidas do Flutter. O `!` não **confere** nada. Ele só cala o aviso.

| Escreveu | Quando há valor | Quando é `null` |
| --- | --- | --- |
| `if (x != null)` | Usa | Segue outro caminho |
| `x ?? 'reserva'` | Usa `x` | Usa a reserva |
| `x?.length` | Dá o tamanho | Dá `null` |
| `x!` | Usa | **Derruba** |

## Quando a promoção não pega

Uma variável **dentro da função** é promovida, porque ninguém mais mexe nela. Um campo público de uma classe, não: outra parte do programa poderia trocá-lo entre a conferência e o uso.

```dart main.dart
class Exemplar {
  String? leitor;

  int letras() {
    if (leitor == null) return 0;
    return leitor.length;
  }
}
```

```text
error - main.dart:6:19 - The property 'length' can't be unconditionally accessed because the receiver can be 'null'. Try making the access conditional (using '?.') or adding a null check to the target ('!'). - unchecked_use_of_nullable_value
```

O conserto é copiar para uma variável local, `final quem = leitor;`, e conferir a cópia. Se o campo for privado **e** `final`, como `final String? _leitor;`, o Dart promove direto.

> [!sim] Prefira o tipo sem interrogação
>
> Cada `?` é uma pergunta que alguém terá de responder depois. Se o livro sempre tem título, escreva `String`, exija na criação, e ninguém mais confere.

> [!nao] Espalhar ! até o editor calar
>
> Cada um é uma aposta. Se você **sabe** que há valor, mostre ao compilador com um `if`. Se não sabe, o `!` só mudou a hora do tombo.

> [!atencao] A garantia vale até o fim
>
> Em algumas linguagens, um tipo “sem null” pode receber `null` por uma brecha. No Dart, a garantia vale também com o programa rodando. Por isso, o compilador joga fora conferências inúteis, e o aplicativo da loja sai um pouco menor.
