> [!definicao]
>
> **Foco** é a resposta à pergunta “**quem recebe as teclas agora?**”. Um único elemento o tem de cada vez. Ganhar foco abre o teclado do celular, e perder o fecha. **`FocusNode`** é o objeto com que o código pede, tira ou observa o foco.

> [!analogia] O microfone na roda
>
> Na roda de conversa há **um** microfone. Quem está com ele fala, e os outros esperam. Ao terminar, **passa** para o vizinho. O mediador pode pedir: “dá para a Ana, por favor”. E, quando ninguém segura, o som é desligado. O foco é o microfone. O teclado aberto é o som ligado.

```animacao
microfone-na-roda-fl
```

## Passar para o próximo

Em um formulário comum, não é preciso escrever nada com `FocusNode`. Diga qual é a tecla de cada campo:

```dart cadastro.dart
import 'package:material_ui/material_ui.dart';

class Contato extends StatelessWidget {
  const Contato({super.key, required this.enviar});

  final VoidCallback enviar;

  @override
  Widget build(BuildContext context) {
    return Column(
      children: [
        const TextField(
          autofocus: true,
          textInputAction: TextInputAction.next,
          decoration: InputDecoration(labelText: 'Nome'),
        ),
        const TextField(
          textInputAction: TextInputAction.next,
          decoration: InputDecoration(labelText: 'Telefone'),
        ),
        TextField(
          textInputAction: TextInputAction.done,
          onSubmitted: (_) => enviar(),
          decoration: const InputDecoration(labelText: 'Recado'),
        ),
      ],
    );
  }
}
```

- **`next`**: a tecla vira “próximo” e leva ao campo seguinte.
- **`done`**: vira “concluir” e fecha o teclado.
- **`autofocus`**: a tela já abre com o teclado neste campo. Use quando digitar é a única coisa a fazer ali.

```text
Abriu             foco: Nome      teclado: aberto
Próximo           foco: Telefone  teclado: aberto
Tocou fora        foco: Telefone  teclado: aberto
Próximo           foco: Recado    teclado: aberto
Concluir          foco: ninguém   teclado: fechado
Enviou 1 vez
```

## Fechar o teclado

Olhe a terceira linha: **tocar fora não fechou**. No celular, o Flutter não supõe que você queira isso. Na web e no computador, com mouse, o campo perde o foco. Para ter o mesmo no celular, há dois caminhos:

```dart
// Em um campo
TextField(onTapOutside: (_) => FocusManager.instance.primaryFocus?.unfocus())

// Em uma lista: ao rolar
ListView(keyboardDismissBehavior: ScrollViewKeyboardDismissBehavior.onDrag, ...)
```

**`unfocus()`** é “solte o microfone”. O teclado fecha como consequência.

## Mandar o foco por código

Quando a vez não segue a ordem, use um **`FocusNode`**. O caso típico é voltar ao campo com erro:

```dart
import 'package:material_ui/material_ui.dart';

class Codigo extends StatefulWidget {
  const Codigo({super.key, required this.confere});

  final bool Function(String codigo) confere;

  @override
  State<Codigo> createState() => _CodigoState();
}

class _CodigoState extends State<Codigo> {
  final _foco = FocusNode();
  String? _erro;

  @override
  void dispose() {
    _foco.dispose();
    super.dispose();
  }

  void _conferir(String codigo) {
    final certo = widget.confere(codigo);
    setState(() => _erro = certo ? null : 'Código não encontrado');
    if (!certo) _foco.requestFocus();
  }

  @override
  Widget build(BuildContext context) {
    return TextField(
      focusNode: _foco,
      onSubmitted: _conferir,
      decoration: InputDecoration(labelText: 'Código do livro', errorText: _erro),
    );
  }
}
```

Como o controlador de texto, ele nasce no `State` e morre no `dispose`. `_foco.addListener` avisa quando o campo ganha ou perde o foco.

## O campo atrás do teclado

O [`Scaffold`](/conceitos/scaffold-e-appbar-no-flutter) encolhe o corpo, e o campo com foco **rola sozinho** até ficar à vista. Isso só acontece se houver algo que role: um `SingleChildScrollView` ou uma lista em volta. Para deixar folga entre o campo e o teclado, ajuste `scrollPadding`.

## Foco não é só para texto

No computador e na web, a tecla **Tab** anda de botão em botão, e o Enter aciona. Os componentes do Material já participam. Nas peças que você cria:

- **`FocusableActionDetector`** ou `InkWell` dão foco e o contorno que mostra onde ele está;
- a ordem segue a leitura: de cima para baixo, no sentido da língua. Para mudar, `FocusTraversalGroup` e `FocusTraversalOrder`;
- **`Shortcuts`** e `Actions` ligam teclas a ações, como Ctrl e S para salvar.

O assunto continua em [teclado, mouse e telas grandes](/conceitos/teclado-mouse-e-telas-grandes-no-flutter).

> [!sim] Feche o teclado ao enviar
>
> A resposta costuma aparecer onde ele está. Um `unfocus()` antes do pedido deixa a tela livre para o aviso.

> [!nao] autofocus em tela de leitura
>
> O teclado toma metade da tela antes de a pessoa saber onde está. Em busca, sim. Em cadastro comprido, deixe que ela toque.

> [!atencao] Descobrir quem está com o foco
>
> `debugDumpFocusTree()` escreve no terminal a árvore de foco, com quem o tem no momento. É o caminho mais curto quando o teclado abre e a letra não vai para lugar nenhum.
