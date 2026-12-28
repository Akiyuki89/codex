> [!definicao]
>
> Um **`StatelessWidget`** (sem estado) mostra o que **recebeu** de quem o criou. Um **`StatefulWidget`** (com estado) tem ao lado um objeto **`State`**, uma memória que ele mesmo atualiza. **Estado** é qualquer informação que muda enquanto a tela está aberta.

> [!analogia] A placa da rua e o semáforo
>
> A **placa** diz “Rua das Flores”, e pronto. Se a rua mudar de nome, a prefeitura vem e põe **outra placa**. O **semáforo** é diferente: dentro da caixa há algo que **lembra** em que cor está e troca sozinho, sem ninguém subir no poste. A placa recebe. O semáforo lembra.

```animacao
placa-e-semaforo-fl
```

## Sem estado: a placa

```dart etiqueta.dart
import 'package:material_ui/material_ui.dart';

class Etiqueta extends StatelessWidget {
  const Etiqueta({super.key, required this.titulo});

  final String titulo;

  @override
  Widget build(BuildContext context) => Text(titulo);
}
```

- O **construtor** recebe o que a peça precisa. O `super.key` é explicado em [Keys](/conceitos/keys-no-flutter).
- Os campos são **`final`**: não mudam depois.
- O **`build`** devolve as peças que formam esta.

Sem estado não quer dizer que nunca muda na tela. Se a mãe criar a etiqueta com outro título, aparece o novo. Só não é **ela** quem decide.

## Com estado: o semáforo

Um marcador de “quero ler”, que liga e desliga no toque:

```dart quero_ler.dart
import 'package:material_ui/material_ui.dart';

class QueroLer extends StatefulWidget {
  const QueroLer({super.key, required this.titulo});

  final String titulo;

  @override
  State<QueroLer> createState() => _QueroLerState();
}

class _QueroLerState extends State<QueroLer> {
  bool _marcado = false;

  void _trocar() {
    setState(() => _marcado = !_marcado);
  }

  @override
  Widget build(BuildContext context) {
    return TextButton(
      onPressed: _trocar,
      child: Text('${widget.titulo}: ${_marcado ? 'quero ler' : 'sem marca'}'),
    );
  }
}
```

São **duas classes**, e cada uma tem o seu papel:

| | `QueroLer` | `_QueroLerState` |
| --- | --- | --- |
| O que é | A descrição | A memória |
| Guarda | O que veio de fora: `titulo` | O que muda aqui: `_marcado` |
| Dura | Até a mãe se desenhar de novo | Enquanto a peça estiver na tela |
| O `build` mora | Não | Sim |

- **`widget.titulo`**: de dentro do State, `widget` é a descrição atual.
- **`setState`**: troca o valor **e** avisa o Flutter que é hora de rodar o `build` outra vez.

## Por que duas classes

Porque uma é descartável, e a outra não. Neste teste, tocamos no botão e depois a mãe criou um `QueroLer` **novo**, com outro título:

```text
Abriu         -> Iracema: sem marca
Tocou         -> Iracema: quero ler
Título trocou -> Helena: quero ler

É o mesmo widget? não
É o mesmo State?  sim
```

O título veio do widget novo, e a marca veio do State antigo. Se tudo fosse uma classe só, a marca se perderia a cada redesenho.

O exemplo mostra também uma armadilha: a marca era de Iracema e **passou para Helena**. Para o Flutter, continuava sendo a mesma peça, no mesmo lugar. Quando cada livro precisa da sua memória, dê uma [key](/conceitos/keys-no-flutter) à peça.

## Qual escolher?

**Três perguntas**

```fluxo
Alguma informação muda enquanto a tela está aberta? Se não, StatelessWidget
Quem muda é outra peça, e esta só mostra? StatelessWidget, com o valor pelo construtor
Só esta peça precisa lembrar? StatefulWidget
Várias telas precisam saber? O estado sai daqui e vai para um lugar comum
```

Texto que está sendo digitado, aba aberta, animação em andamento: estado da peça. Usuário logado, livros reservados: [estado do aplicativo](/conceitos/estado-da-tela-e-estado-do-aplicativo-no-flutter).

## Os erros de sempre

Mudar o valor **sem** `setState`: a memória muda, e a tela não fica sabendo. E pôr um campo que muda no widget, em vez de no State:

```dart main.dart
import 'package:flutter/widgets.dart';

class Marcador extends StatelessWidget {
  Marcador({super.key});

  bool marcado = false;

  @override
  Widget build(BuildContext context) => Text(marcado ? 'sim' : 'não');
}
```

```text
warning - main.dart:3:7 - This class (or a class that this class inherits from) is marked as '@immutable', but one or more of its instance fields aren't final: Marcador.marcado - must_be_immutable
```

O analisador lembra que widget não muda. Se ignorado, o valor some assim que a mãe criar uma peça nova.

> [!sim] Empurre o estado para a ponta
>
> Se só o botão muda, só o botão é `Stateful`. A tela em volta continua sem estado e não se redesenha a cada toque.

> [!nao] Copiar o parâmetro para o State
>
> `String titulo = widget.titulo;` guarda uma cópia que envelhece. Quando a mãe mandar outro título, a cópia continua com o velho. Leia `widget.titulo` direto no `build`.

> [!atencao] O editor escreve as duas classes
>
> Digite `stless` ou `stful`, e o modelo aparece pronto. Já tem um `StatelessWidget` e descobriu que precisa de estado? A mesma lâmpada de sugestões converte um no outro, com o `createState` no lugar.
