> [!definicao]
>
> **`Isolate.run`** executa uma função em **outro isolate** e devolve o resultado como um `Future`. Criar o trabalhador, mandar a tarefa, receber e encerrar: tudo em uma chamada.

> [!analogia] Mandar encadernar na gráfica
>
> Grampear dez folhas, você faz no balcão. Encadernar **mil** travaria o balcão a tarde inteira, com a fila esperando. Então você manda para a gráfica. Entre ir e voltar, **demora mais**. Só que, enquanto isso, o balcão continuou atendendo. E ninguém manda dez folhas para a gráfica.

```animacao
encadernar-na-grafica-fl
```

## Em uma linha

```dart main.dart
import 'dart:convert';
import 'dart:isolate';

int contarLivres(String texto) {
  final livros = jsonDecode(texto) as List<dynamic>;
  return livros.where((l) => (l as Map)['livre'] == true).length;
}

Future<void> main() async {
  final resposta = jsonEncode([
    for (var i = 0; i < 50000; i++) {'id': i, 'livre': i.isEven},
  ]);

  final livres = await Isolate.run(() => contarLivres(resposta));
  print('$livres livres');
}
```

```text
25000 livres
```

Entrou um texto grande, saiu um número. É o formato ideal: **pouco volta**, e a conta pesada fica toda do lado de lá.

## Compensa?

Lemos o mesmo JSON dos dois jeitos, em um computador com Linux, com o programa compilado. “Maior pausa” é o tempo máximo que o isolate principal ficou sem responder durante a leitura feita à parte:

| Livros | Texto | Direto | Com `Isolate.run` | Maior pausa |
| --- | --- | --- | --- | --- |
| 1.000 | 86 KB | 0,6 ms | 0,7 ms | 2 ms |
| 10.000 | 898 KB | 4 ms | 11 ms | 5 ms |
| 100.000 | 9 MB | 73 ms | 106 ms | 11 ms |

Leia com calma, porque há uma surpresa. O isolate foi **mais lento** nos três casos. O ganho está na última coluna: com 9 MB, a tela pararia por 73 milissegundos, mais de quatro quadros. À parte, a maior pausa foi de 11.

Para mil livros, não vale a viagem. Em um celular de entrada, tudo isso é mais lento que no nosso computador, e o ponto em que compensa chega antes. **Meça no aparelho.**

## O que vai no pacote

A função leva **tudo o que ela usa de fora**. Isso inclui coisas que você não percebeu:

```dart main.dart
import 'dart:isolate';

class Tela {
  final porta = ReceivePort();
  int paginas = 1200;

  Future<int> calcular() => Isolate.run(() => paginas * 2);
}

Future<void> main() async {
  print(await Tela().calcular());
}
```

```text
Unhandled exception:
Invalid argument(s): Illegal argument in isolate message: object is unsendable - Library:'dart:isolate' Class: _ReceivePortImpl@1026248 (see restrictions listed at `SendPort.send()` documentation for more information)
 <- porta in Instance of 'Tela' (from main.dart)
...
```

Só queríamos `paginas`. Mas `paginas` é `this.paginas`, e o **`this`** foi junto, com a porta, que não pode viajar. No Flutter, acontece ao chamar de dentro de um `State`: o pacote leva a tela inteira.

O conserto é separar antes o que interessa:

```dart main.dart
import 'dart:isolate';

int dobrar(int paginas) => paginas * 2;

class Tela {
  final porta = ReceivePort();
  int paginas = 1200;

  Future<int> calcular() {
    final n = paginas;
    return _rodar(n);
  }

  static Future<int> _rodar(int n) => Isolate.run(() => dobrar(n));
}

Future<void> main() async {
  final tela = Tela();
  print(await tela.calcular());
  tela.porta.close();
}
```

```text
2400
```

O método **`static`** não tem `this`. Ele garante que nada mais entre no pacote.

## Erros

```dart main.dart
import 'dart:convert';
import 'dart:isolate';

Future<void> main() async {
  try {
    await Isolate.run(() => jsonDecode('{quebrado'));
  } on FormatException catch (e) {
    print('Resposta inválida: ${e.message}');
  }
}
```

```text
Resposta inválida: Unexpected character
```

A exceção atravessou de volta, com o tipo certo. Trate como em qualquer `await`.

## Candidatos

| Trabalho | Vai para outro isolate? |
| --- | --- |
| JSON de alguns megabytes | Sim |
| Reduzir ou filtrar uma foto em Dart | Sim |
| Buscar em dezenas de milhares de itens | Meça |
| Esperar o servidor ou o banco | Não: é `await` |
| Somar uma lista de cem | Não |

> [!sim] Devolva pouco
>
> Se a tela mostra vinte livros, filtre lá e traga vinte. O resultado é transferido sem cópia, mas o Dart ainda confere tudo o que volta.

> [!nao] Pedir barra de progresso ao Isolate.run
>
> Ele só responde uma vez, no fim. Para mandar avisos no caminho, use `Isolate.spawn` com portas, como em [isolates](/conceitos/isolates-em-dart).

> [!atencao] compute é o mesmo, com outro nome
>
> No Flutter, `await compute(contarLivres, resposta)` equivale a `Isolate.run`, no celular e no computador. A diferença é a web: `compute` funciona lá, rodando na própria tela. Se o seu projeto tem versão web, use `compute`.
