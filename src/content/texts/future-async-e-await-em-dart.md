> [!definicao]
>
> Um **`Future`** é um valor que **vai chegar depois**: a resposta do servidor, um arquivo lido. **`await`** espera por ele. **`async`** marca a função em que se pode esperar. Enquanto ela espera, o resto do aplicativo **continua funcionando**.

> [!analogia] O aparelhinho da praça de alimentação
>
> Você pede o prato e recebe um **aparelhinho** que vibra. Ele não é a comida: é a **promessa** dela. Você não fica parado no balcão, travando a fila. Senta, conversa, olha o celular. Quando vibra, vai buscar. Às vezes ele vibra para avisar que **acabou o ingrediente**. Também é uma resposta.

```animacao
aparelhinho-que-vibra-fl
```

## O básico

```dart main.dart
Future<String> buscarTitulo(int id) async {
  await Future.delayed(const Duration(milliseconds: 200));
  return 'Iracema';
}

Future<void> main() async {
  print('Pedi.');
  final titulo = await buscarTitulo(7);
  print('Chegou: $titulo');
}
```

```text
Pedi.
Chegou: Iracema
```

- **`Future<String>`** se lê: “uma `String`, mais tarde”.
- **`await`** espera chegar e entrega a `String` já pronta.
- **`async`** é obrigatório em toda função que usa `await`. E uma função `async` sempre devolve um `Future`.

O `Future.delayed` imita a demora da internet. Nos exemplos desta parte, ele faz o papel do servidor.

## Esqueci o await

É o deslize da primeira semana:

```dart main.dart
void main() {
  final titulo = buscarTitulo(7);
  print('Chegou: $titulo');
}
```

```text
Chegou: Instance of 'Future<String>'
```

`Instance of 'Future<String>'` é o aparelhinho, e não o prato. Viu isso na tela? Falta um `await`.

## A função para, o aplicativo não

```dart main.dart
Future<void> carregar() async {
  print('2. comecei a buscar');
  final titulo = await buscarTitulo(7);
  print('4. $titulo');
}

void main() {
  print('1. tela aberta');
  carregar();
  print('3. a tela segue respondendo');
}
```

```text
1. tela aberta
2. comecei a buscar
3. a tela segue respondendo
4. Iracema
```

Siga os números. No `await`, a função `carregar` **saiu de cena** e devolveu o controle. O `main` continuou na linha seguinte. Quando o título chegou, ela voltou exatamente de onde estava.

## Quando dá errado

Com `await`, o erro de um `Future` se comporta como qualquer outro:

```dart main.dart
Future<String> buscarTitulo(int id) async {
  await Future.delayed(const Duration(milliseconds: 100));
  throw Exception('sem internet');
}

Future<void> main() async {
  try {
    print(await buscarTitulo(7));
  } on Exception catch (e) {
    print('Não deu: $e');
  } finally {
    print('Some a rodinha de espera');
  }
}
```

```text
Não deu: Exception: sem internet
Some a rodinha de espera
```

O **`finally`** roda nos dois casos. É o lugar de esconder a rodinha.

Sem o `await`, o `try` termina **antes** de o erro acontecer, e não pega nada. Se um `catch` parece não funcionar, confira isso primeiro.

## A forma antiga

Antes do `await`, encadeava-se com `then`. Você ainda vai encontrar:

```dart main.dart
void main() {
  buscarTitulo(7)
      .then((titulo) => print('Chegou: $titulo'))
      .catchError((Object e) => print('Não deu: $e'));
}
```

```text
Chegou: Iracema
```

Faz o mesmo. Com três passos seguidos, o `await` se lê melhor.

| Tipo | Quantos valores | Quando |
| --- | --- | --- |
| `String` | Um | Agora |
| `Future<String>` | Um | Depois |
| `Iterable<String>` | Vários | Agora |
| [`Stream<String>`](/conceitos/streams-em-dart) | Vários | Com o tempo |

> [!sim] Ligue o alarme do esquecimento
>
> A regra `unawaited_futures`, no `analysis_options.yaml`, avisa quando um `Future` fica sem `await` dentro de uma função `async`. Ela não vem ligada. Quando for de propósito, escreva `unawaited(salvar());`.

> [!nao] Buscar dentro do build
>
> Cada redesenho faria um pedido novo ao servidor. Peça uma vez, no `initState` ou no gerenciador de estado, e guarde o `Future`.

> [!atencao] A tela pode ter fechado
>
> Entre o `await` e a linha seguinte, a pessoa pode ter voltado. Mexer em uma tela que já fechou dá erro. No Flutter, confira antes: `if (!mounted) return;` no `State`, ou `if (!context.mounted) return;` quando for usar o `context`.
