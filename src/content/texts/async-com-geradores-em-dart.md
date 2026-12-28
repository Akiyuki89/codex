> [!definicao]
>
> Uma função **`async*`** (lê-se “async estrela”) devolve um **`Stream`** e o preenche com **`yield`**, um valor por vez. Entre um e outro, pode usar **`await`**. É o jeito mais direto de criar um Stream quando os valores saem de um **passo a passo**.

> [!analogia] O locutor do jogo
>
> O locutor de rádio não espera o jogo acabar para contar tudo. Ele **narra** cada lance quando acontece, e nos intervalos fica atento. Você liga o rádio e começa a ouvir. Quando o juiz apita, ele encerra a transmissão, agradece e **desliga o microfone**.

```animacao
locutor-do-jogo-fl
```

## Página por página

O acervo tem muitos livros, e o servidor entrega de dois em dois. Quem consome não quer saber disso:

```dart main.dart
Future<List<String>> buscarPagina(int n) async {
  const tudo = ['Iracema', 'Helena', 'Vidas Secas', 'Dom Casmurro', 'Til'];
  print('  (servidor: página $n)');
  await Future.delayed(const Duration(milliseconds: 30));
  return tudo.skip((n - 1) * 2).take(2).toList();
}

Stream<String> acervo() async* {
  for (var n = 1; ; n++) {
    final pagina = await buscarPagina(n);
    if (pagina.isEmpty) return;
    yield* Stream.fromIterable(pagina);
  }
}

Future<void> main() async {
  await for (final livro in acervo().take(3)) {
    print(livro);
  }
}
```

```text
  (servidor: página 1)
Iracema
Helena
  (servidor: página 2)
Vidas Secas
```

Pedimos três livros. A página 3 **nunca foi buscada**. O laço parece infinito, e só anda enquanto alguém ouve.

**`yield*`** entrega todos os valores de outra sequência. **`return`**, sem valor, encerra o Stream.

## O ritmo de quem ouve

Com `await for`, o gerador **espera** você terminar antes de seguir:

```dart main.dart
Stream<int> lances() async* {
  for (var n = 1; n <= 2; n++) {
    print('narrar $n');
    yield n;
  }
}

Future<void> main() async {
  await for (final n in lances()) {
    await Future.delayed(const Duration(milliseconds: 50));
    print('  anotei $n');
  }
}
```

```text
narrar 1
  anotei 1
narrar 2
  anotei 2
```

O segundo lance só foi narrado depois da anotação do primeiro. Ninguém é atropelado.

## Repetir de tempos em tempos

Verificar a fila a cada tanto, até o livro ficar livre:

```dart main.dart
Stream<int> acompanharFila(Future<int> Function() consultar) async* {
  while (true) {
    final posicao = await consultar();
    yield posicao;
    if (posicao == 0) return;
    await Future.delayed(const Duration(milliseconds: 50));
  }
}

Future<void> main() async {
  var fila = 3;
  await for (final p in acompanharFila(() async => --fila)) {
    print(p == 0 ? 'É a sua vez!' : 'Faltam $p');
  }
}
```

```text
Faltam 2
Faltam 1
É a sua vez!
```

Em um aplicativo, o intervalo seria de segundos ou minutos. E, se o servidor puder **avisar**, com um [WebSocket](/conceitos/websocket-no-flutter), é melhor do que perguntar.

## Desligar o microfone

Quando quem ouve cancela, a função para **no próximo `yield`**. O `finally` roda, e é o lugar da limpeza:

```dart main.dart
Stream<int> transmitir() async* {
  print('microfone ligado');
  try {
    for (var n = 1; ; n++) {
      yield n;
    }
  } finally {
    print('microfone desligado');
  }
}

Future<void> main() async {
  await for (final n in transmitir()) {
    print('lance $n');
    if (n == 2) break;
  }
  print('fim');
}
```

```text
microfone ligado
lance 1
lance 2
microfone desligado
fim
```

Um arquivo aberto ou uma conexão se fecham ali, saia você como sair.

## Quando dá erro

Um erro lançado dentro da função **chega a quem ouve** e **encerra** o Stream. Se você quer continuar depois de uma falha, trate-a lá dentro, com `try`, e entregue um valor que a represente.

| | `async*` | `StreamController` |
| --- | --- | --- |
| Valores vêm de | Um passo a passo seu | Fora: toques, retornos |
| Começa | Quando alguém assina | Quando você quiser |
| Ouvintes | Um | Um ou vários |
| Limpeza | `finally` | `onCancel`, `close` |

> [!sim] Teste com toList
>
> `expect(await acervo().toList(), [...])` confere a sequência inteira em uma linha. Com `take`, serve até para os infinitos.

> [!nao] Usar async* para um valor só
>
> Se há um `yield` e acabou, é um `Future`.

> [!atencao] Cancelar não interrompe o await
>
> O cancelamento só é percebido no `yield`. Se a função está parada em um `await` de trinta segundos, ela termina a espera antes de sair, e o `cancel` só se completa depois. Esperas longas pedem um [limite de tempo](/conceitos/cancelar-e-limitar-o-tempo-em-dart).
