> [!definicao]
>
> **`setState`** é o jeito mais simples de atualizar a tela: você muda um campo do `State` e pede ao Flutter para montar o widget de novo. **`ValueNotifier`** é uma caixinha com **um valor** dentro. Quem se inscreve nela é avisado na troca, e só esse pedaço da tela se refaz.

> [!analogia] A placa de preços do posto
>
> Mudou o preço da gasolina. Uma saída seria reformar o posto inteiro com o número novo na fachada. A outra é ter uma **placa** com dígitos que trocam: o funcionário muda o número, e quem passa na rua lê. O posto continua igual. O `setState` refaz o posto, o que é rápido quando ele é uma barraquinha. O `ValueNotifier` é a placa.

```animacao
placa-do-posto-fl
```

## setState

```dart contador.dart
import 'package:material_ui/material_ui.dart';

class Exemplares extends StatefulWidget {
  const Exemplares({super.key});

  @override
  State<Exemplares> createState() => _ExemplaresState();
}

class _ExemplaresState extends State<Exemplares> {
  int quantos = 1;

  @override
  Widget build(BuildContext context) {
    return Row(
      children: [
        Text('Exemplares: $quantos'),
        IconButton(
          tooltip: 'Mais um',
          icon: const Icon(Icons.add),
          onPressed: () => setState(() => quantos++),
        ),
      ],
    );
  }
}
```

A função passada é executada **na hora**. Em seguida o widget fica marcado como “precisa refazer”, e o `build` roda no próximo quadro. Por isso três `setState` seguidos custam uma montagem, não três.

Sem o `setState`, a variável muda e a tela não fica sabendo.

## ValueNotifier

```dart placa.dart
import 'package:material_ui/material_ui.dart';

class ExemplaresComPlaca extends StatefulWidget {
  const ExemplaresComPlaca({super.key});

  @override
  State<ExemplaresComPlaca> createState() => _ExemplaresComPlacaState();
}

class _ExemplaresComPlacaState extends State<ExemplaresComPlaca> {
  final quantos = ValueNotifier(1);

  @override
  void dispose() {
    quantos.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Row(
      children: [
        ValueListenableBuilder(
          valueListenable: quantos,
          builder: (context, valor, _) => Text('Exemplares: $valor'),
        ),
        IconButton(
          tooltip: 'Mais um',
          icon: const Icon(Icons.add),
          onPressed: () => quantos.value++,
        ),
      ],
    );
  }
}
```

O **`ValueListenableBuilder`** se inscreve na caixinha, refaz o que está no `builder` a cada troca e cancela a inscrição quando sai da tela. A caixinha, quem criou descarta, no `dispose`.

## A diferença, contada

Uma tela com um título, uma capa pesada e o contador. Tocamos cinco vezes no botão e contamos as montagens:

```text
setState       tela: 5  capa: 5  texto: 5
ValueNotifier  tela: 0  capa: 0  texto: 5
```

Repare que a capa se refez à toa. Uma capa declarada com [`const`](/conceitos/const-e-widgets-que-nao-mudam-no-flutter) também escaparia no primeiro caso. Montar widgets é barato: não troque todo `setState` por precaução. Troque quando a parte que muda é pequena e o resto é grande, ou quando o valor muda muitas vezes por segundo.

## A lista que não avisa

O `ValueNotifier` compara o valor novo com o antigo usando `==`. Mexer **por dentro** da lista não troca o valor:

```dart lista.dart
import 'package:flutter/foundation.dart';

final reservas = ValueNotifier<List<String>>([]);

void errado() => reservas.value.add('Iracema');

void certo() => reservas.value = [...reservas.value, 'Iracema'];
```

```text
errado(): 1 na lista, 0 avisos
certo():  1 na lista, 1 aviso
```

No primeiro caso, o livro entrou na lista e a tela não soube. É a principal razão para usar [dados que não mudam](/conceitos/imutabilidade-e-copywith-no-flutter).

## Três erros do setState

**Depois que a tela fechou.** A resposta da rede chega, e o widget já não existe:

```dart salvar.dart
import 'package:material_ui/material_ui.dart';

class Salvar extends StatefulWidget {
  const Salvar({super.key, required this.enviar});

  final Future<void> Function() enviar;

  @override
  State<Salvar> createState() => _SalvarState();
}

class _SalvarState extends State<Salvar> {
  bool enviando = false;

  Future<void> _tocar() async {
    setState(() => enviando = true);
    await widget.enviar();
    if (!mounted) return;
    setState(() => enviando = false);
  }

  @override
  Widget build(BuildContext context) => TextButton(
    onPressed: enviando ? null : _tocar,
    child: Text(enviando ? 'Enviando' : 'Salvar'),
  );
}
```

**`mounted`** diz se o `State` ainda está na árvore. Sem aquela linha, o erro é este:

```text
setState() called after dispose()
setState() callback argument returned a Future.
```

**Com `async` dentro.** `setState(() async { ... })` também é recusado: é a segunda linha acima. Espere primeiro e chame o `setState` depois, só com a troca do valor.

**Dentro do `build`.** Montar a tela não pode pedir para montar a tela. O Flutter acusa `setState() or markNeedsBuild() called during build`.

Essas conferências existem no modo de desenvolvimento. No aplicativo publicado, elas são retiradas, e o defeito fica sem a mensagem.

## Qual usar

| Situação | Escolha |
| --- | --- |
| Widget pequeno, estado só dele | `setState` |
| Um valor, e só um pedaço da tela muda | `ValueNotifier` |
| Vários valores ligados entre si, com regras | [`ChangeNotifier`](/conceitos/changenotifier-e-listenablebuilder-no-flutter) |

> [!sim] O setState vazio
>
> `setState(() {})` funciona, mas esconde qual dado mudou. Ponha a troca do valor dentro da função: quem lê entende o motivo.
