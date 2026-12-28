> [!definicao]
>
> Um **`Stream`** é uma **sequência de valores que chegam com o tempo**: mensagens de um chat, a posição do GPS, o progresso de um download. Você **assina** e recebe cada um quando ele aparece.

> [!analogia] A assinatura da revista
>
> Você assina, e a revista chega todo mês, sem pedir de novo. Se a edição atrasa, a vida segue. Um dia a editora pode avisar: “foi o **último número**”. E, se você mudar de casa **sem cancelar**, as revistas continuam chegando no endereço velho, empilhadas na porta.

```animacao
assinatura-da-revista-fl
```

## Assinar com listen

```dart main.dart
Stream<int> progresso() async* {
  for (final parte in [30, 60, 100]) {
    await Future.delayed(const Duration(milliseconds: 50));
    yield parte;
  }
}

void main() {
  progresso().listen(
    (valor) => print('$valor%'),
    onError: (Object e) => print('falhou: $e'),
    onDone: () => print('terminou'),
  );
  print('assinei');
}
```

```text
assinei
30%
60%
100%
terminou
```

- A primeira função recebe **cada valor**.
- **`onError`** recebe os erros. Um erro não encerra a assinatura, a não ser que você peça.
- **`onDone`** avisa que não virá mais nada.

“Assinei” saiu primeiro: assinar não espera. O `async*` que cria o Stream é explicado em [async com geradores](/conceitos/async-com-geradores-em-dart).

## Percorrer com await for

Quando a função existe só para acompanhar até o fim, o `for` com **`await`** lê melhor:

```dart main.dart
Future<void> main() async {
  await for (final valor in progresso()) {
    if (valor > 50) {
      print('Passou da metade: $valor%');
      break;
    }
  }
  print('Parei de ouvir');
}
```

```text
Passou da metade: 60%
Parei de ouvir
```

O `break` **cancela** a assinatura sozinho. E o erro se trata com `try`, como em qualquer `await`.

Cuidado: se o Stream nunca termina, como o do GPS, a linha depois do laço nunca chega.

## Cancelar

O `listen` devolve uma **assinatura**, e é por ela que se pausa e se cancela:

```dart main.dart
import 'dart:async';

Future<void> main() async {
  var chegaram = 0;
  final relogio = Stream.periodic(const Duration(milliseconds: 20), (i) => i);

  final assinatura = relogio.listen((_) => chegaram++);
  await Future.delayed(const Duration(milliseconds: 110));
  await assinatura.cancel();

  final aoCancelar = chegaram;
  await Future.delayed(const Duration(milliseconds: 100));
  print('Chegou algo antes? ${aoCancelar > 0}');
  print('Chegou algo depois? ${chegaram > aoCancelar}');
}
```

```text
Chegou algo antes? true
Chegou algo depois? false
```

Na tela do Flutter, guarde a assinatura em um campo e cancele no **`dispose`**. Sem isso, os avisos continuam chegando a uma tela que já fechou, e ela não sai da memória.

Para só **mostrar** o último valor, o [StreamBuilder](/conceitos/builder-futurebuilder-e-streambuilder-no-flutter) assina e cancela por você.

## Um ouvinte, ou vários

```dart main.dart
void main() {
  final p = progresso();
  p.listen(print);
  p.listen(print);
}
```

```text
Unhandled exception:
Bad state: Stream has already been listened to.
...
```

Um Stream comum é de **um assinante só**: os valores são produzidos para ele, desde o começo. O de **transmissão** (*broadcast*) aceita vários, como uma rádio. Quem liga tarde **perde** o que já tocou.

| | Comum | Transmissão |
| --- | --- | --- |
| Ouvintes | Um | Vários |
| Começa | Quando alguém assina | Pode já estar no ar |
| Quem chega depois | Não entra | Perde o que passou |
| Exemplo | Ler um arquivo, baixar | Avisos do sistema, sensores |

Para transformar um no outro: `progresso().asBroadcastStream()`.

## As operações de sempre

`map`, `where`, `take`, `skip`, `distinct` e `fold` também existem em Stream. Os que resumem, como `first`, `last`, `toList` e `length`, devolvem um **`Future`**, porque precisam esperar.

> [!sim] Prefira quem cancela por você
>
> `StreamBuilder`, `await for` com `break`, ou um gerenciador de estado. Menos `dispose` para lembrar.

> [!nao] Stream para um valor só
>
> Se a resposta chega uma vez, é um `Future`. O Stream traz assinatura, cancelamento e fim, sem necessidade.

> [!atencao] Erro sem ouvinte derruba
>
> Um `listen` sem `onError`, em um Stream que falha, vira um erro **não tratado**. Em um programa de terminal, ele encerra tudo. Escreva o `onError` sempre que a fonte for de fora: rede, sensor, arquivo.
