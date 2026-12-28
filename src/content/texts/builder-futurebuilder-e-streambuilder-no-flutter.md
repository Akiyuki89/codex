> [!definicao]
>
> Um **builder** é uma função que **devolve um widget**, entregue a outro widget para ele chamar quando precisar. O **`FutureBuilder`** a chama de novo quando uma resposta futura chega. O **`StreamBuilder`**, a cada valor de uma sequência. O **`Builder`** só a chama com um context novo.

> [!analogia] O painel do aeroporto
>
> Ao lado do seu voo há uma palavra: **aguardando**. Você não vai ao balcão a cada minuto. Olha o painel, e ele troca sozinho para **embarque no portão 7** ou **cancelado**. A resposta do servidor é o voo. O `FutureBuilder` é a linha do painel: sabe o que escrever em cada situação. E há painéis que mudam o dia inteiro: esses são o `StreamBuilder`.

```animacao
painel-do-aeroporto-fl
```

## FutureBuilder: uma resposta

```dart sinopse.dart
import 'package:material_ui/material_ui.dart';

class Sinopse extends StatefulWidget {
  const Sinopse({super.key, required this.buscar});

  final Future<String> Function() buscar;

  @override
  State<Sinopse> createState() => _SinopseState();
}

class _SinopseState extends State<Sinopse> {
  late Future<String> _pedido = widget.buscar();

  void _tentarDeNovo() {
    setState(() {
      _pedido = widget.buscar();
    });
  }

  @override
  Widget build(BuildContext context) {
    return FutureBuilder<String>(
      future: _pedido,
      builder: (context, foto) {
        if (foto.connectionState != ConnectionState.done) {
          return const Center(child: CircularProgressIndicator());
        }
        if (foto.hasError) {
          return TextButton(
            onPressed: _tentarDeNovo,
            child: const Text('Não carregou. Tentar de novo'),
          );
        }
        return Text(foto.requireData);
      },
    );
  }
}
```

O parâmetro que chamamos de `foto` é um **`AsyncSnapshot`**: um retrato de como as coisas estão **agora**. Ele responde a três perguntas:

| Leitura | Pergunta |
| --- | --- |
| `connectionState` | Já terminou? `waiting` ou `done` |
| `hasError` e `error` | Deu errado? |
| `hasData` e `data` | Veio algo? |

`requireData` entrega o valor já sem o `?`. Só use depois de descartar a espera e o erro.

Uma busca que falha na primeira vez e funciona na segunda:

```text
Abriu:          (rodinha)
Um segundo:     Não carregou. Tentar de novo
Tocou de novo:  (rodinha)
Mais um:        A virgem dos lábios de mel...
```

Um detalhe do `_tentarDeNovo`: as chaves dentro do `setState` são obrigatórias ali. Com a seta, `setState(() => _pedido = ...)` **devolveria** o `Future`, e o Flutter recusa com `setState() callback argument returned a Future`.

## O erro mais comum do Flutter

Criar o pedido **dentro** do `build`:

```dart
FutureBuilder(
  future: buscarSinopse(), // um pedido novo a cada desenho
  builder: ...,
)
```

O `build` [roda muitas vezes](/conceitos/quando-o-flutter-reconstroi): o teclado abre, o tema muda, a mãe se mexe. Cada vez nasce outro pedido, e a rodinha volta. Contamos os pedidos em uma tela redesenhada cinco vezes:

```text Pedidos ao servidor
Future criado no build:  5
Future guardado no State: 1
```

Guarde o `Future` em um campo do `State`, como no primeiro exemplo. A palavra `late` faz o pedido sair no primeiro uso, já podendo ler `widget`.

## StreamBuilder: várias respostas

A fila de um livro muda enquanto a tela está aberta. Quem avisa é uma [`Stream`](/conceitos/streams-em-dart):

```dart fila.dart
import 'package:material_ui/material_ui.dart';

class TamanhoDaFila extends StatelessWidget {
  const TamanhoDaFila({super.key, required this.fila});

  final Stream<int> fila;

  @override
  Widget build(BuildContext context) {
    return StreamBuilder<int>(
      stream: fila,
      builder: (context, foto) => switch (foto) {
        AsyncSnapshot(hasError: true) => const Text('Fila indisponível'),
        AsyncSnapshot(:final data?) => Text('$data na sua frente'),
        _ => const Text('Consultando...'),
      },
    );
  }
}
```

```text
Abriu:      Consultando...
Chegou 2:   2 na sua frente
Chegou 1:   1 na sua frente
Veio erro:  Fila indisponível
```

O [`switch` com padrões](/conceitos/padroes-e-desestruturacao-em-dart) põe os três casos um abaixo do outro. E o `StreamBuilder` **assina e cancela sozinho**: não há nada para escrever no `dispose`.

## Builder: só um context novo

Ele não espera nada. Serve para obter um [context](/conceitos/buildcontext-no-flutter) abaixo de uma peça criada ali mesmo. Outros seguem a mesma ideia da receita entregue: `LayoutBuilder` dá o espaço disponível, e `ListView.builder`, o número do item.

## Até onde vão

Ótimos para um valor em uma tela. Ficam curtos quando duas telas precisam do mesmo dado, quando é preciso guardar o resultado ao voltar ou quando há várias ações sobre ele. Aí o pedido sai da tela e vai para uma [classe de estado](/conceitos/changenotifier-e-listenablebuilder-no-flutter).

> [!sim] Trate o erro com uma saída
>
> “Algo deu errado” sem botão prende a pessoa. Ofereça tentar de novo, ali mesmo.

> [!nao] Olhar só hasData
>
> `if (foto.hasData) ... else rodinha` faz a rodinha girar para sempre quando dá erro. É o defeito que ninguém vê com a internet boa do escritório.

> [!atencao] O dado antigo continua na foto
>
> Ao trocar o `future` por outro, a situação volta para `waiting`, e `data` **mantém o valor anterior**. Isso permite mostrar o texto velho com um sinal discreto de atualização, em vez de piscar uma rodinha. Se o novo pedido é sobre **outro** livro, ponha uma [key](/conceitos/keys-no-flutter) para começar do zero.
