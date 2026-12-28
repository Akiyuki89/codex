> [!definicao]
>
> **Reconstruir** é rodar o `build` de uma peça outra vez, para obter a descrição atual. Isso acontece por **três motivos**, e a partir daquela peça a reconstrução **desce** para as filhas.

> [!analogia] A fonte de três pratos
>
> Na praça há uma fonte com três pratos, um acima do outro. Se a água cai **no de cima**, transborda e molha os três. Se você despeja água **no do meio**, molham-se o do meio e o de baixo. O de cima continua seco: água não sobe. E se um prato estiver **tampado**, ele não molha, nem os que estão sob ele.

```animacao
fonte-de-tres-pratos-fl
```

## Os três motivos

1. **A própria peça pediu**, com `setState`.
2. **A mãe foi reconstruída** e criou uma descrição nova para ela.
3. **Mudou algo que ela consulta** com `of(context)`: tema, idioma, tamanho da janela.

O teclado abriu, e a tela inteira rodou o `build` de novo? É o motivo 3. O `build` da tela, logo no alto, pediu `MediaQuery.of(context)`, que avisa de tudo na janela, inclusive do espaço que o teclado ocupou.

## Vendo a água descer

Três peças, uma dentro da outra. A do meio e a de cima têm um botão de `setState`:

```dart fonte.dart
import 'package:flutter/widgets.dart';

class Estante extends StatefulWidget {
  const Estante({super.key});

  @override
  State<Estante> createState() => EstanteState();
}

class EstanteState extends State<Estante> {
  void pedir() => setState(() {});

  @override
  Widget build(BuildContext context) {
    print('  Estante');
    return Prateleira(nome: 'Romances');
  }
}

class Prateleira extends StatefulWidget {
  const Prateleira({super.key, required this.nome});

  final String nome;

  @override
  State<Prateleira> createState() => PrateleiraState();
}

class PrateleiraState extends State<Prateleira> {
  void pedir() => setState(() {});

  @override
  Widget build(BuildContext context) {
    print('  Prateleira');
    return Column(
      children: [
        Livro(titulo: widget.nome),
        const Enfeite(),
      ],
    );
  }
}

class Livro extends StatelessWidget {
  const Livro({super.key, required this.titulo});

  final String titulo;

  @override
  Widget build(BuildContext context) {
    print('  Livro');
    return const SizedBox();
  }
}

class Enfeite extends StatelessWidget {
  const Enfeite({super.key});

  @override
  Widget build(BuildContext context) {
    print('  Enfeite');
    return const SizedBox();
  }
}
```

```text
Abriu:
  Estante
  Prateleira
  Livro
  Enfeite
setState na Estante:
  Estante
  Prateleira
  Livro
setState na Prateleira:
  Prateleira
  Livro
Três setState seguidos na Prateleira:
  Prateleira
  Livro
```

- Na `Estante`, a água desceu até o `Livro`. Na `Prateleira`, a `Estante` ficou seca.
- O **`Enfeite`** só apareceu na abertura. Ele é [`const`](/conceitos/const-e-widgets-que-nao-mudam-no-flutter), o prato tampado.
- Três `setState` seguidos deram **um** desenho. O pedido só marca a peça como “suja”. O trabalho acontece no próximo quadro, uma vez.

## Reconstruir não é repintar

O `build` devolve descrições. Depois dele, o Flutter compara e só mexe no que mudou:

**Do pedido à tela**

```fluxo
setState marca a peça como suja
No próximo quadro, o build roda e devolve descrições
O element compara cada uma com a anterior
Mudou o tamanho? Mede de novo
Mudou a aparência? Pinta de novo
Nada mudou? Acaba aqui
```

Um `build` que devolve o mesmo resultado custa pouco. Muitos `build` por segundo não são, sozinhos, um problema.

O problema aparece em duas situações: quando há trabalho pesado **dentro** do `build`, e quando uma mudança pequena, a cada quadro de uma animação, reconstrói uma tela enorme.

## Diminuir a área molhada

| Situação | Mudança |
| --- | --- |
| `setState` na tela toda por causa de um ícone | Passe o estado para uma peça só do ícone |
| Metade da peça nunca muda | Extraia em uma classe `const` |
| Peça grande dentro de outra que anima | Receba-a como `child`, já pronta |
| Só um número muda | [`ValueListenableBuilder`](/conceitos/setstate-e-valuenotifier-no-flutter) em volta do número |
| Lê só a largura da tela | `MediaQuery.sizeOf`, no lugar de `MediaQuery.of` |

> [!sim] Suponha que o build pode rodar a qualquer hora
>
> Ele deve dar o mesmo resultado se rodar uma ou cem vezes. Nada de somar contador, gravar arquivo ou chamar o servidor ali.

> [!nao] Contar com o número exato de vezes
>
> “O build roda duas vezes na abertura” pode mudar na próxima versão do Flutter, ou em um celular com fonte maior. Código que depende disso quebra em silêncio.

> [!atencao] Veja quem está se molhando
>
> No DevTools, a opção de contar reconstruções mostra o número ao lado de cada peça. Sem ele, ponha `debugPrintRebuildDirtyWidgets = true;` no começo da `main`, e o terminal passa a listar cada peça suja. Tire antes de publicar.
