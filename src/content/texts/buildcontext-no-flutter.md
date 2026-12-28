> [!definicao]
>
> **`BuildContext`** é o **endereço** de uma peça na árvore de widgets. Com ele, a peça consegue perguntar a quem está **acima**: qual é o tema? qual o tamanho da tela? quem cuida da navegação? É por isso que o `build` sempre o recebe.

> [!analogia] Perguntar andar por andar
>
> Você mora no quinto andar e quer saber a cor oficial da fachada. Sobe e pergunta no sexto: não sabem. No sétimo, também não. No oitavo mora o **síndico**, e ele responde. Quem mora **abaixo** de você nunca é consultado. E a resposta depende de **onde você está**: em outro prédio, haveria outro síndico.

```animacao
pergunta-andar-por-andar-fl
```

## Subir até achar

```dart titulo.dart
import 'package:material_ui/material_ui.dart';

class Titulo extends StatelessWidget {
  const Titulo(this.texto, {super.key});

  final String texto;

  @override
  Widget build(BuildContext context) {
    final cor = Theme.of(context).colorScheme.primary;
    return Text(texto, style: TextStyle(color: cor));
  }
}
```

**`Theme.of(context)`** quer dizer: “a partir **daqui**, suba até achar um `Theme` e me dê o que ele traz”. A mesma peça, em lugares diferentes, acha respostas diferentes:

```dart uso.dart
import 'package:material_ui/material_ui.dart';

final tela = Column(
  children: [
    const Titulo('Estante'),
    Theme(
      data: ThemeData(colorScheme: const ColorScheme.light(primary: Colors.red)),
      child: const Titulo('Atrasados'),
    ),
  ],
);
```

`Estante` usa a cor do aplicativo. `Atrasados` encontra antes o tema de alerta, que está mais perto, e fica vermelho.

Você usa o context o tempo todo assim:

| Escreva | Pergunta |
| --- | --- |
| `Theme.of(context)` | Quais são as cores e as letras? |
| `MediaQuery.sizeOf(context)` | Qual o tamanho da janela? |
| `Navigator.of(context)` | Quem troca as telas? |
| `ScaffoldMessenger.of(context)` | Quem mostra os avisos? |

## O erro clássico: perguntar do andar errado

Aqui a mesma peça **cria** o `Scaffold`, a estrutura da tela, e tenta achá-lo:

```dart tela.dart
import 'package:material_ui/material_ui.dart';

class Estante extends StatelessWidget {
  const Estante({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      drawer: const Drawer(child: Text('Menu')),
      body: TextButton(
        onPressed: () => Scaffold.of(context).openDrawer(),
        child: const Text('Abrir menu'),
      ),
    );
  }
}
```

```text
Scaffold.of() called with a context that does not contain a Scaffold.
```

Esse `context` é o de `Estante`, que está **acima** do `Scaffold`. Subindo dali, ele nunca vai aparecer. Há duas saídas:

- **Separar o botão em uma classe própria.** O context dela já nasce abaixo do `Scaffold`. É a melhor.
- **Usar um `Builder`**, uma peça que só serve para dar um context novo naquele ponto:

```dart
body: Builder(
  builder: (contextDeDentro) => TextButton(
    onPressed: () => Scaffold.of(contextDeDentro).openDrawer(),
    child: const Text('Abrir menu'),
  ),
),
```

## of e maybeOf

`of` **exige** achar, e cai com erro se não houver. **`maybeOf`** devolve `null`. Use o segundo em peças que podem viver em qualquer lugar.

## Perguntar é assinar

`Theme.of(context)` faz duas coisas: responde agora e **anota o seu endereço**. Quando o tema mudar, o Flutter redesenha todos os que perguntaram, e só eles. É o mecanismo do [`InheritedWidget`](/conceitos/inheritedwidget-no-flutter).

Daí vem uma regra de economia. `MediaQuery.of(context).size` assina **tudo** da janela, até a abertura do teclado. `MediaQuery.sizeOf(context)` assina só o tamanho.

## Depois de um await

Enquanto o servidor pensa, a pessoa pode fechar a tela. O endereço, então, não leva mais a lugar nenhum. O analisador avisa:

```dart main.dart
import 'package:material_ui/material_ui.dart';

Future<void> devolver(BuildContext context, Future<void> pedido) async {
  await pedido;
  Navigator.of(context).pop();
}
```

```text
info - main.dart:5:16 - Don't use 'BuildContext's across async gaps. Try rewriting the code to not use the 'BuildContext', or guard the use with a 'mounted' check. - use_build_context_synchronously
```

Conserte com `if (!context.mounted) return;` entre o `await` e o uso. Dentro de um `State`, vale o `mounted` dele, visto no [ciclo de vida](/conceitos/ciclo-de-vida-do-state-no-flutter).

> [!sim] Use o context mais perto
>
> Dentro de um `builder`, use o context que **ele** entrega. Se os dois se chamam `context`, o de dentro esconde o de fora, e isso costuma ser o que você quer.

> [!nao] Guardar o context em uma variável global
>
> Ele aponta para um lugar que pode deixar de existir. Além disso, prende na memória tudo o que está em volta.

> [!atencao] Por dentro, é o próprio Element
>
> `BuildContext` é a face pública do **Element**, o objeto que ocupa um lugar fixo na árvore enquanto os widgets vão e vêm. Por isso ele sabe subir, sabe se ainda está montado e sabe quem o assinou. A história completa está em [as três árvores](/conceitos/as-tres-arvores-do-flutter).
