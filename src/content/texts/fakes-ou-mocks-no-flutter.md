> [!definicao]
>
> Um **dublê** entra no lugar de uma peça real durante o teste, como no cinema. O **fake** é uma implementação pequena que funciona: um banco guardado em uma lista. O **mock** não faz nada por conta própria. Ele responde o que você mandou e **anota** quem o chamou.

> [!analogia] O boneco e a câmera escondida
>
> No curso de primeiros socorros há um **boneco**. Ele tem peito que afunda e pulmão que enche: dá para treinar nele como se fosse gente. Já o dono da lanchonete quer saber se os atendentes lavam as mãos. Boneco não ajuda. Ele põe uma **câmera**, que não faz nada, só registra quem foi à pia e quantas vezes. Um finge ser. A outra observa.

```animacao
boneco-e-camera-fl
```

## O caso

Ao reservar, o Sebinho grava a reserva e manda **um** aviso. Se a gravação falha, nenhum aviso pode sair.

```dart reservar.dart
class Reserva {
  const Reserva(this.leitor, this.livro);

  final String leitor;
  final int livro;
}

class LivroJaReservado implements Exception {}

abstract interface class Reservas {
  /// Lança [LivroJaReservado] se outra pessoa chegou antes.
  Future<void> gravar(Reserva r);
  Future<List<Reserva>> doLeitor(String leitor);
}

abstract interface class Avisos {
  Future<void> enviar(String leitor, String texto);
}

class Reservar {
  const Reservar(this._reservas, this._avisos);

  final Reservas _reservas;
  final Avisos _avisos;

  Future<bool> call(Reserva r) async {
    try {
      await _reservas.gravar(r);
    } on LivroJaReservado {
      return false;
    }
    await _avisos.enviar(r.leitor, 'Livro ${r.livro} separado por 3 dias');
    return true;
  }
}
```

São duas perguntas de naturezas diferentes. "**O que ficou guardado?**" é sobre estado. "**O aviso saiu uma vez?**" é sobre uma chamada.

## O boneco: um fake

```dart reservas_na_memoria.dart
import 'reservar.dart';

class ReservasNaMemoria implements Reservas {
  final _todas = <Reserva>[];

  @override
  Future<void> gravar(Reserva r) async {
    // A mesma regra do servidor de verdade.
    if (_todas.any((x) => x.livro == r.livro)) throw LivroJaReservado();
    _todas.add(r);
  }

  @override
  Future<List<Reserva>> doLeitor(String leitor) async =>
      [for (final r in _todas) if (r.leitor == leitor) r];
}
```

Dez linhas, e **se comporta**. O teste grava e depois lê, como o aplicativo faria. O mesmo fake serve a cinquenta testes e até para abrir o aplicativo sem servidor.

## A câmera: um mock

O pacote **`mocktail`** cria a câmera em uma linha:

```dart reservar_test.dart
import 'package:flutter_test/flutter_test.dart';
import 'package:mocktail/mocktail.dart';

import 'reservar.dart';
import 'reservas_na_memoria.dart';

class AvisosAnotados extends Mock implements Avisos {}

void main() {
  test('avisa uma vez, e só quem conseguiu', () async {
    final avisos = AvisosAnotados();
    when(() => avisos.enviar(any(), any())).thenAnswer((_) async {});
    final reservar = Reservar(ReservasNaMemoria(), avisos);

    print('Lia: ${await reservar(const Reserva('Lia', 7))}');
    print('Beto: ${await reservar(const Reserva('Beto', 7))}');

    final textos = verify(() => avisos.enviar('Lia', captureAny())).captured;
    verifyNever(() => avisos.enviar('Beto', any()));
    print('avisos para Lia: $textos');
  });
}
```

```text
Lia: true
Beto: false
avisos para Lia: [Livro 7 separado por 3 dias]
```

- **`when`** ensina a resposta. O `any()` aceita qualquer valor.
- **`verify`** confere que a chamada houve, e quantas vezes: `verify(...).called(1)`.
- **`verifyNever`** é o que um fake não dá de graça: provar que algo **não** aconteceu.

### Os dois erros do mocktail

Esquecer de ensinar uma resposta dá uma mensagem que confunde:

```dart
import 'package:flutter_test/flutter_test.dart';
import 'package:mocktail/mocktail.dart';

import 'reservar.dart';

class ReservasMudas extends Mock implements Reservas {}

void main() {
  test('sem when, a resposta é null', () async {
    try {
      await ReservasMudas().doLeitor('Lia');
    } on TypeError catch (e) {
      print(e);
    }
  });

  test('any() com um tipo seu', () {
    try {
      when(() => ReservasMudas().gravar(any())).thenAnswer((_) async {});
    } on StateError catch (e) {
      print(e.message.split('\n').where((l) => l.isNotEmpty).take(2).join('\n'));
    }
  });
}
```

```text
type 'Null' is not a subtype of type 'Future<List<Reserva>>'
A test tried to use `any` or `captureAny` on a parameter of type `Reserva`, but
registerFallbackValue was not previously called to register a fallback value for `Reserva`.
```

O primeiro quer dizer "faltou um `when`". O segundo pede um valor de exemplo, uma vez por arquivo: `setUpAll(() => registerFallbackValue(const Reserva('', 0)));`.

## Por que preferir o fake

Um mock amarra o teste ao **jeito** de fazer. Imagine que o `Reservar` passe a conferir antes se o leitor já tem o livro, chamando `doLeitor`. O comportamento é o mesmo:

```dart
import 'package:flutter_test/flutter_test.dart';
import 'package:mocktail/mocktail.dart';

import 'reservar.dart';
import 'reservas_na_memoria.dart';

/// A versão nova: pergunta antes de gravar.
Future<bool> reservarNovo(Reservas reservas, Reserva r) async {
  final minhas = await reservas.doLeitor(r.leitor);
  if (minhas.any((x) => x.livro == r.livro)) return true;
  await reservas.gravar(r);
  return true;
}

class ReservasMudas extends Mock implements Reservas {}

void main() {
  const pedido = Reserva('Lia', 7);
  test('a mesma mudança, dois dublês', () async {
    final mock = ReservasMudas();
    registerFallbackValue(pedido);
    when(() => mock.gravar(any())).thenAnswer((_) async {}); // só o que se usava
    for (final (nome, r) in [('fake', ReservasNaMemoria()), ('mock', mock)]) {
      try {
        print('$nome: ${await reservarNovo(r, pedido)}');
      } catch (e) {
        print('$nome: o teste quebrou, com ${e.runtimeType}');
      }
    }
  });
}
```

```text
fake: true
mock: o teste quebrou, com _TypeError
```

Nada estava errado no código. O teste com mock quebrou porque conhecia **cada chamada**. Multiplique por cem testes, e o time deixa de melhorar o código por medo deles.

| | Fake | Mock |
| --- | --- | --- |
| Melhor para | dados que entram e saem | "foi chamado?", "não foi?" |
| Custo | escrever a classe uma vez | repetir o `when` em cada teste |
| Quando o código muda por dentro | continua valendo | costuma quebrar |
| Provocar uma falha rara | um campo, como `foraDoAr = true` | `thenThrow`, em uma linha |

Para o aviso, o fake também serve: uma lista `enviados` e um `expect(enviados, hasLength(1))`. Muita gente nunca precisa do pacote.

## O dublê que mente

O perigo dos dois é o mesmo. No teste, o servidor de mentira devolve `null` quando não acha. O de verdade lança um erro. **Tudo verde, e o aplicativo quebra na mão do cliente.**

A defesa é um teste de **contrato**: as mesmas perguntas, feitas ao fake e ao de verdade.

```dart contrato_de_reservas.dart
import 'package:flutter_test/flutter_test.dart';

import 'reservar.dart';

/// Toda implementação de [Reservas] precisa passar por aqui.
void contratoDeReservas(String nome, Reservas Function() criar) {
  group('$nome cumpre o contrato', () {
    test('o que se grava, se lê', () async {
      final r = criar();
      await r.gravar(const Reserva('Lia', 7));
      expect((await r.doLeitor('Lia')).single.livro, 7);
    });

    test('quem não tem reserva recebe lista vazia', () async {
      expect(await criar().doLeitor('Ninguém'), isEmpty);
    });

    test('o segundo a chegar é recusado', () async {
      final r = criar();
      await r.gravar(const Reserva('Lia', 7));
      await expectLater(
        r.gravar(const Reserva('Beto', 7)),
        throwsA(isA<LivroJaReservado>()),
      );
    });
  });
}
```

```dart
import 'contrato_de_reservas.dart';
import 'reservas_na_memoria.dart';

void main() {
  contratoDeReservas('na memória', ReservasNaMemoria.new);
  // E, uma vez por noite, contra o servidor de ensaio:
  // contratoDeReservas('na API', () => ReservasNaApi(clienteDeEnsaio));
}
```

## O que não precisa de dublê

- **Classes de dados.** Crie um `Livro` de verdade.
- **Regras puras.** Conta e validação são rápidas e não falham sozinhas.
- **Um pacote de terceiros.** Não imite o Dio inteiro. Crie uma [interface sua](/conceitos/injecao-de-dependencia-no-flutter) com as três funções que você usa, e faça o dublê dela.
- **O relógio.** Passe a hora por fora, como em [testar o tempo](/conceitos/testar-navegacao-e-tempo-no-flutter).

O dublê fica na **borda**: rede, disco, câmera, notificação. Dentro dela, use as peças reais juntas.

- [ ] O fake segue as mesmas regras do original
- [ ] Existe um teste de contrato para os dois
- [ ] Nenhum `verify` confere um detalhe que a pessoa não perceberia
- [ ] Os testes continuam verdes quando melhoro o código por dentro

> [!sim] Quando usar
>
> Fake para repositório, banco e servidor. Mock para confirmar um envio, uma cobrança ou um registro que não pode sair duas vezes.

> [!nao] Quando não usar
>
> Nas classes simples do próprio projeto. Se tudo em volta é dublê, o teste só prova que os dublês combinam entre si.

> [!atencao] Resumindo
>
> No boneco você treina, com a câmera você observa. Comece pelo boneco, use a câmera para o que não pode acontecer duas vezes, e confira de tempos em tempos se o boneco ainda parece gente.
