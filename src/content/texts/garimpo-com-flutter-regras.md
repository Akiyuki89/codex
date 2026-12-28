> [!definicao]
>
> Aqui moram as decisões do Garimpo: quem fica com o livro, por quanto tempo, e quem é o próximo. É Dart puro. Não há Flutter, banco nem internet, e nem o relógio: a **hora chega como parâmetro**. Por isso um prazo de dois dias pode ser testado em um milésimo de segundo.

> [!analogia] O quadro de giz da barbearia
>
> Na barbearia antiga há um **quadro de giz** com nomes. Quem chega escreve o seu no fim. O barbeiro olha o quadro, e não a sala: chama o primeiro nome e espera. Se a pessoa saiu e não voltou, ele **risca** o nome e chama o seguinte. Ninguém precisa se lembrar de quem chegou antes. Risca-se, mas não se apaga: o nome riscado mostra o que aconteceu.

```animacao
quadro-de-giz-fl
```

## Um exemplar

```yaml pacotes/regras/pubspec.yaml
name: regras
publish_to: none
environment:
  sdk: ^3.14.0
resolution: workspace

dev_dependencies:
  test: ^1.32.0
```

```dart pacotes/regras/lib/regras.dart
/// As regras do Garimpo. Este pacote não depende de nenhum outro.
library;

export 'src/exemplar.dart';
export 'src/fila.dart';
export 'src/palavras.dart';
```

```dart pacotes/regras/lib/src/exemplar.dart
/// Um livro de verdade, com as marcas dele. Dois "Iracema" são dois exemplares.
class const Exemplar({
  required final int codigo,
  required final String titulo,
  required final String autor,
  required final String casa,
  required final int ano,
});
```

É um **exemplar**, e não um título. Três cópias de “Iracema” são três exemplares, com três códigos, cada uma com as suas páginas amareladas.

## A vida de um pedido

| Situação | O que significa | O que vem depois |
| --- | --- | --- |
| `esperando` | Há alguém na frente | `separado` ou `desistiu` |
| `separado` | O livro está no balcão, no seu nome, por 48 horas | `retirado`, `desistiu` ou `venceu` |
| `retirado` | Está na sua casa | `devolvido` |
| `devolvido`, `desistiu`, `venceu` | Acabou | Nada |

## A fila

```dart pacotes/regras/lib/src/fila.dart
/// O caminho de um pedido: esperando → separado → retirado → devolvido.
/// Ele sai do caminho se a pessoa desiste ou se o prazo vence.
enum Situacao {
  esperando,
  separado,
  retirado,
  devolvido,
  desistiu,
  venceu;

  bool get comAlguem => this == separado || this == retirado;
  bool get vivo => this == esperando || comAlguem;
}

/// [id] é inventado no aparelho de quem pede. O mesmo id é sempre o mesmo pedido.
class const Pedido({
  required final String id,
  required final String leitor,
  required final Situacao situacao,
  final DateTime? ate,
}) {
  Pedido virar(Situacao nova, {DateTime? ate}) =>
      Pedido(id: id, leitor: leitor, situacao: nova, ate: ate);
}

/// Quem quer um exemplar, na ordem em que o servidor recebeu os pedidos.
///
/// Nada aqui muda no lugar: cada operação devolve uma fila nova. E toda fila
/// devolvida tem, no máximo, uma pessoa com o livro.
class const Fila([final List<Pedido> pedidos = const []]) {
  static const prazo = Duration(hours: 48);
  static const maximoPorLeitor = 3;

  /// Pedir duas vezes com o mesmo id não muda nada. Se a pessoa já está na fila com
  /// outro id, vale o que já existe, e o novo fica anotado como quem desistiu: uma
  /// cópia dele que chegue atrasada não pode criar um pedido que ninguém fez.
  Fila pedir(String id, String leitor, DateTime agora) {
    if (com(id) != null) return acertar(agora);
    final jaEsta = doLeitor(leitor) != null;
    return Fila([
      ...pedidos,
      Pedido(id: id, leitor: leitor, situacao: jaEsta ? Situacao.desistiu : Situacao.esperando),
    ]).acertar(agora);
  }

  /// Desistir de um pedido desconhecido deixa uma marca. Se o "quero" se atrasou
  /// na rede e chega depois do "desisto", ele encontra a marca e não vale mais.
  Fila desistir(String id, String leitor, DateTime agora) {
    if (!pedidos.any((p) => p.id == id)) {
      return Fila([
        ...pedidos,
        Pedido(id: id, leitor: leitor, situacao: Situacao.desistiu),
      ]).acertar(agora);
    }
    return _trocar(
      (p) =>
          p.id == id &&
          p.leitor == leitor && // só o dono desiste
          (p.situacao == Situacao.esperando || p.situacao == Situacao.separado),
      Situacao.desistiu,
    ).acertar(agora);
  }

  Fila retirar(String id, DateTime agora) => acertar(agora)._trocar(
    (p) => p.id == id && p.situacao == Situacao.separado,
    Situacao.retirado,
  );

  Fila devolver(String id, DateTime agora) => _trocar(
    (p) => p.id == id && p.situacao == Situacao.retirado,
    Situacao.devolvido,
  ).acertar(agora);

  /// Tira quem perdeu o prazo e chama o próximo. O prazo do próximo conta a
  /// partir de agora: ele não tem culpa se o servidor passou dois dias desligado.
  Fila acertar(DateTime agora) {
    final nova = [
      for (final p in pedidos) _venceu(p, agora) ? p.virar(Situacao.venceu) : p,
    ];
    if (!nova.any((p) => p.situacao.comAlguem)) {
      final proximo = nova.indexWhere((p) => p.situacao == Situacao.esperando);
      if (proximo >= 0) {
        nova[proximo] = nova[proximo].virar(Situacao.separado, ate: agora.add(prazo));
      }
    }
    return Fila(nova);
  }

  Pedido? com(String id) => pedidos.where((p) => p.id == id).firstOrNull;

  Pedido? doLeitor(String leitor) =>
      pedidos.where((p) => p.leitor == leitor && p.situacao.vivo).firstOrNull;

  /// Quantas pessoas estão na frente. Zero para quem já está com o livro.
  int naFrente(Pedido pedido) => pedidos
      .takeWhile((p) => p.id != pedido.id)
      .where((p) => p.situacao.vivo)
      .length;

  static bool _venceu(Pedido p, DateTime agora) =>
      p.situacao == Situacao.separado && !p.ate!.isAfter(agora);

  Fila _trocar(bool Function(Pedido) qual, Situacao nova) =>
      Fila([for (final p in pedidos) qual(p) ? p.virar(nova) : p]);
}
```

O que olhar:

- **Nada muda no lugar.** `pedir`, `desistir` e as outras devolvem uma fila **nova**. Se a gravação falhar, a antiga continua intacta, e não há meia mudança para desfazer.
- **`acertar` resolve tudo.** Depois de qualquer operação, ele risca quem perdeu o prazo e chama o próximo. É o único lugar do projeto que entrega um livro a alguém.
- **O prazo do próximo conta a partir de agora.** Se o servidor passou dois dias desligado, a pessoa chamada não pode receber um prazo que já venceu.
- **`class const Pedido({...})`** é o [construtor primário](/conceitos/classes-e-construtores-em-dart): os campos são declarados junto com ele.

## Os dois pedidos fantasmas

A rede pode entregar mensagens **fora de ordem**. Isso cria dois casos que parecem impossíveis até acontecerem.

**O “quero” atrasado.** A Lia toca em “Quero este” e, um segundo depois, em “Desistir”. O primeiro pedido fica preso no caminho. O “desisto” chega antes, e o servidor não sabe do que ela está falando. Se ele só ignorar, o “quero” chega depois e separa um livro para quem já desistiu.

A cura é anotar a desistência **mesmo sem conhecer o pedido**. Quando o “quero” chega, encontra o nome já riscado.

**O pedido trocado.** A Lia pediu o livro no celular e pediu de novo no computador. Vale o do celular, e o computador adota o número dele. Mais tarde, ela desiste. Só que uma cópia do pedido do computador ainda estava presa na rede. Ela chega, não encontra a Lia na fila, e cria um pedido que **ninguém fez e ninguém vê**.

Não imaginamos este. Quem o achou foi o [teste de caos](/conceitos/garimpo-com-flutter-desempenho-e-entrega): dois pedidos assim, em mais de quatro mil. Por isso o segundo número também é anotado, já como desistência.

## Os testes

O exemplo comum testa o que a gente pensou:

```dart pacotes/regras/test/regras_test.dart (trecho)
test('vence no minuto exato, e o próximo ganha o prazo inteiro', () {
  final f = const Fila().pedir('a', 'Lia', hoje).pedir('b', 'Beto', hoje);
  final fim = hoje.add(Fila.prazo);
  expect(de(f.acertar(fim.subtract(const Duration(seconds: 1))), 'a'), Situacao.separado);
  expect(de(f.acertar(fim), 'a'), Situacao.venceu);
  final tarde = fim.add(const Duration(days: 5));
  final g = f.acertar(tarde);
  expect(de(g, 'a'), Situacao.venceu);
  expect(g.com('b')!.ate, tarde.add(Fila.prazo));
});
```

Para o que ninguém pensou, sorteamos. São mil histórias de quarenta passos, com gente pedindo, desistindo, retirando e sumindo por dias. Depois de cada passo, duas verdades precisam valer:

```dart pacotes/regras/test/regras_test.dart (trecho)
final com = f.pedidos.where((p) => p.situacao.comAlguem).length;
final esperando = f.pedidos.any((p) => p.situacao == Situacao.esperando);
expect(com, lessThanOrEqualTo(1), reason: 'semente $semente, passo $passo');
expect(com == 0 && esperando, isFalse, reason: 'livro parado: semente $semente');
```

Nunca dois com o livro. E nunca um livro parado com gente esperando. A segunda é a que se esquece: uma fila que não entrega nada também “nunca tem dois donos”.

A **semente** torna o sorteio repetível. Se a história 417 falhar, ela falha sempre do mesmo jeito, e dá para depurar.

```text dart test
00:00 +9: All tests passed!
```

Os mesmos nove testes passaram compilados para JavaScript, com `dart test -p node`. Vale rodar: na web, os números do Dart se comportam de outro jeito, e [inteiros](/conceitos/tipos-basicos-em-dart) muito grandes perdem precisão.

> [!nao] Pedir a hora dentro da regra
>
> Um `DateTime.now()` no meio de `acertar` parece prático. Mas o teste do prazo passaria a depender do dia em que roda, e o servidor não poderia decidir com uma hora só para a operação inteira. Receba a hora de fora.

> [!atencao] Ordem de chegada é justa?
>
> A fila respeita a ordem em que o **servidor** recebeu os pedidos, e não a ordem dos toques. Quem estava sem internet fica atrás. A alternativa seria confiar na hora do aparelho, e qualquer um pode adiantar o próprio relógio.
