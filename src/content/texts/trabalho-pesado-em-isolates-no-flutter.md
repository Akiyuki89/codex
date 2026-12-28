> [!definicao]
>
> Um **isolate** é um trabalhador do Dart com memória própria, que roda ao lado da tela sem parar os quadros. Já vimos [como ele funciona](/conceitos/isolates-em-dart) e [como mandar uma conta só](/conceitos/isolate-run-e-trabalho-longo-em-dart). Aqui, o caso difícil: uma conta que se repete **a cada letra digitada**, sobre dezenas de milhares de livros.

> [!analogia] A lavanderia da esquina
>
> Lavar a roupa em casa ocupa a cozinha: enquanto a máquina treme, ninguém almoça. Então você leva à **lavanderia** e recebe um **tíquete com número**. A cozinha fica livre. Só que carregar o cesto pesado de ida e de volta, todo dia, também cansa. Melhor é a lavanderia que **guarda o seu enxoval** e só recebe o recado: “hoje, o lençol azul”. E se você mandou dois recados, o número do tíquete diz qual entrega vale.

```animacao
tiquete-da-lavanderia-fl
```

## O problema

O Sebinho junta o acervo de vários bairros, 40 mil livros, e a busca ignora acentos. A primeira versão refaz tudo a cada tecla: tira os acentos dos 40 mil títulos e depois procura. Digitar engasga.

As duas funções da conta são comuns, sem nada de isolate:

```dart procura.dart
const _com = 'áàâãéêíóôõúç';
const _sem = 'aaaaeeiooouc';

String preparar(String texto) {
  final s = StringBuffer();
  for (final letra in texto.toLowerCase().split('')) {
    final i = _com.indexOf(letra);
    s.write(i < 0 ? letra : _sem[i]);
  }
  return s.toString();
}

/// Os 50 melhores: quem começa com o texto vem antes.
List<int> procurar(List<(int, String)> indice, String texto) {
  final alvo = preparar(texto);
  final notas = <(int, int)>[];
  for (final (id, linha) in indice) {
    final onde = linha.indexOf(alvo);
    if (onde >= 0) notas.add((onde, id));
  }
  notas.sort((a, b) => a.$1 != b.$1 ? a.$1.compareTo(b.$1) : a.$2.compareTo(b.$2));
  return [for (final (_, id) in notas.take(50)) id];
}
```

A nota é a posição em que o texto aparece. “Sertão” no começo do título vale mais que no fim.

## Quatro jeitos

Medimos a busca por “sertão”, letra a letra, em um programa **compilado**, em um **computador com Linux**. São a mediana das sete buscas, na rodada do meio de três. A última coluna é a que se sente na mão: o maior tempo em que a thread da tela ficou sem responder.

| Jeito | Resposta em | Tela parada por |
| --- | --- | --- |
| 1. Tudo na tela, a cada tecla | 57 ms | 57 ms |
| 2. Na tela, com os títulos já preparados | 6,5 ms | 6,5 ms |
| 3. `Isolate.run`, a cada tecla | 64 ms | 4,3 ms |
| 4. Um isolate que fica e guarda os títulos | 6,6 ms | 1,1 ms |

- **Do 1 para o 2**, nenhum isolate: só deixar de repetir a preparação. Foi o maior ganho da tabela. Comece **sempre** por aqui.
- **O 3** libera a tela, e a resposta fica mais lenta. Os 4 ms que sobram são a cópia da lista, feita na ida, a cada tecla.
- **O 4** junta os dois: prepara uma vez, guarda do lado de lá, e cada pedido leva só o texto.

No computador, o jeito 2 já cabe no [prazo do quadro](/conceitos/os-16-milissegundos-de-cada-quadro-no-flutter). Em um celular de entrada, várias vezes mais lento, pode não caber. É o tipo de decisão que se toma medindo no [aparelho fraco](/conceitos/modo-profile-e-aparelho-fraco-no-flutter).

## O trabalhador que fica

```dart buscador.dart
import 'dart:async';
import 'dart:isolate';

import 'procura.dart';

typedef Livro = ({int id, String titulo, String autor});

/// Um isolate que guarda o índice do acervo e responde buscas.
class Buscador {
  Buscador._(this._isolate, this._pedidos, this._respostas) {
    _respostas.listen((m) {
      final (int numero, List<int> ids) = m as (int, List<int>);
      _esperando.remove(numero)?.complete(ids);
    });
  }

  final Isolate _isolate;
  final SendPort _pedidos;
  final ReceivePort _respostas;
  final _esperando = <int, Completer<List<int>>>{};
  int _ultimo = 0;

  static Future<Buscador> abrir(List<Livro> acervo) async {
    final partida = ReceivePort();
    final respostas = ReceivePort();
    final isolate = await Isolate.spawn(
      _trabalhar,
      (partida.sendPort, respostas.sendPort, acervo),
    );
    final pedidos = await partida.first as SendPort;
    return Buscador._(isolate, pedidos, respostas);
  }

  Future<List<int>> buscar(String texto) {
    final numero = ++_ultimo;
    final resposta = Completer<List<int>>();
    _esperando[numero] = resposta;
    _pedidos.send((numero, texto));
    return resposta.future;
  }

  void fechar() {
    _isolate.kill();
    _respostas.close();
    for (final c in _esperando.values) {
      c.completeError(StateError('busca encerrada'));
    }
  }

  static void _trabalhar((SendPort, SendPort, List<Livro>) entrada) {
    final (partida, respostas, acervo) = entrada;
    final indice = [
      for (final l in acervo) (l.id, preparar('${l.titulo} ${l.autor}')),
    ];
    final pedidos = ReceivePort();
    partida.send(pedidos.sendPort);
    pedidos.listen((m) {
      final (int numero, String texto) = m as (int, String);
      respostas.send((numero, procurar(indice, texto)));
    });
  }
}
```

Siga o caminho de um pedido:

**O tíquete, da ida à volta**

```fluxo
buscar('ser') pega o próximo número e guarda um Completer com ele
A porta de pedidos leva (número, texto)
O trabalhador procura no índice que já tem
A porta de respostas traz (número, achados)
O Completer daquele número é completado, e o await termina
```

- **`Isolate.spawn`** cria o trabalhador e entrega o acervo **uma vez**.
- A primeira mensagem de volta é o endereço dele. Só depois dela dá para pedir.
- O **número** casa cada resposta com o seu pedido. Sem ele, duas buscas seguidas poderiam trocar de dono.
- **`fechar`** encerra o trabalhador e avisa quem ainda esperava. Sem isso, um `await` ficaria pendurado para sempre.

```dart
import 'buscador.dart';

Future<void> main() async {
  final buscador = await Buscador.abrir([
    (id: 1, titulo: 'Grande Sertão: Veredas', autor: 'Guimarães Rosa'),
    (id: 2, titulo: 'Os Sertões', autor: 'Euclides da Cunha'),
    (id: 3, titulo: 'Vidas Secas', autor: 'Graciliano Ramos'),
    (id: 4, titulo: 'Iracema', autor: 'José de Alencar'),
  ]);

  final respostas = await Future.wait([
    buscador.buscar('sertao'),
    buscador.buscar('jose'),
  ]);
  print(respostas);
  buscador.fechar();
}
```

```text
[[1], [4]]
```

“Os Sertões” não entrou na primeira busca: sem acentos, vira “sertoes”, que não contém “sertao”. Achar o plural já pede uma busca de verdade, no servidor ou no [banco local](/conceitos/banco-local-com-drift).

## Na tela

Quem digita rápido faz cinco pedidos em um segundo, e só o último importa. Duas proteções: uma **pausa** curta antes de pedir, e a conferência de que a resposta ainda é a esperada.

```dart campo_de_busca.dart
import 'dart:async';

import 'package:material_ui/material_ui.dart';

typedef Procurar = Future<List<int>> Function(String texto);

class CampoDeBusca extends StatefulWidget {
  const CampoDeBusca({super.key, required this.procurar});

  final Procurar procurar;

  @override
  State<CampoDeBusca> createState() => _CampoDeBuscaState();
}

class _CampoDeBuscaState extends State<CampoDeBusca> {
  Timer? _pausa;
  int _vez = 0;
  List<int> _achados = const [];

  void _mudou(String texto) {
    _pausa?.cancel();
    _pausa = Timer(const Duration(milliseconds: 150), () => _pedir(texto));
  }

  Future<void> _pedir(String texto) async {
    final minha = ++_vez;
    final achados = await widget.procurar(texto);
    if (!mounted || minha != _vez) return; // chegou tarde
    setState(() => _achados = achados);
  }

  @override
  void dispose() {
    _pausa?.cancel();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) => Column(
    children: [
      TextField(
        decoration: const InputDecoration(labelText: 'Título ou autor'),
        onChanged: _mudou,
      ),
      Text('${_achados.length} livros'),
    ],
  );
}
```

O teste digita rápido e faz a primeira resposta chegar **depois** da segunda:

```dart
import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';

import 'campo_de_busca.dart';

void main() {
  testWidgets('só vale a resposta do último texto', (t) async {
    final pedidos = <String>[];
    Future<List<int>> procurar(String texto) async {
      pedidos.add(texto);
      final demora = texto == 'mar' ? 500 : 50;
      await Future<void>.delayed(Duration(milliseconds: demora));
      return List.filled(texto.length, 0);
    }

    await t.pumpWidget(
      MaterialApp(home: Scaffold(body: CampoDeBusca(procurar: procurar))),
    );
    for (final texto in ['m', 'ma', 'mar']) {
      await t.enterText(find.byType(TextField), texto);
      await t.pump(const Duration(milliseconds: 40));
    }
    await t.pump(const Duration(milliseconds: 200));
    await t.enterText(find.byType(TextField), 'mar morto');
    await t.pump(const Duration(milliseconds: 1000));

    print('pedidos: $pedidos');
    print('na tela: ${(t.widget(find.textContaining('livros')) as Text).data}');
    await t.pumpAndSettle();
  });
}
```

```text
pedidos: [mar, mar morto]
na tela: 9 livros
```

Foram quatro textos digitados e dois pedidos. A resposta atrasada de “mar” foi ignorada.

## O que não atravessa

- **Widgets, `context`, `rootBundle` e desenho** ficam na tela. Leia o arquivo de recursos antes e mande o texto.
- **Plugins** funcionam do outro lado com um preparo: envie o `RootIsolateToken.instance!` e chame, lá, `BackgroundIsolateBinaryMessenger.ensureInitialized(token)`. Ainda assim, só para **perguntar e receber**. Um plugin que avisa sozinho, como um ouvinte do Firestore, precisa ficar no principal.
- **Variáveis globais** não são divididas. Cada isolate tem as suas, começando do zero.

## E na web

O navegador não oferece isolates ao Dart, e o `Isolate.spawn` não funciona lá. O `compute` compila e roda **na própria tela**. As saídas, em ordem: buscar no servidor; preparar o índice uma vez, como no jeito 2; ou **fatiar** o trabalho, devolvendo a vez à tela entre um pedaço e outro com `await Future<void>.delayed(Duration.zero)`.

> [!sim] Deixe a conta em função pura
>
> `preparar` e `procurar` não sabem que existe isolate. Dá para testá-las em um segundo, sem portas, e trocar de jeito sem reescrever nada.

> [!nao] Isolate para esperar
>
> Baixar um arquivo ou ler do banco é **espera**, e o [`await`](/conceitos/future-async-e-await-em-dart) já libera a tela. O isolate serve para quando o processador trabalha.

> [!atencao] Dados grandes podem viajar sem cópia
>
> Para bytes, como os de uma foto, existe o `TransferableTypedData`: ele **entrega** a memória em vez de copiá-la, e quem mandou perde o acesso. E o que volta do `Isolate.run` já é transferido assim, sem cópia.
