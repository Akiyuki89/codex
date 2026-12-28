> [!definicao]
>
> Um **botão** é uma peça que responde ao toque e **mostra** que respondeu. No Flutter, você entrega a ele uma **função** em `onPressed`. Há vários tipos, e a diferença entre eles é o **peso** que dão à ação.

> [!analogia] O botão do elevador
>
> Você aperta, e ele **acende**. Sem a luz, você apertaria de novo, e de novo. Quando o andar está fechado, o botão fica **apagado**, e nem adianta insistir. E o botão de emergência é vermelho e grande, porque não pode ser confundido com os outros. Um bom botão diz três coisas sem palavras: posso ser tocado, senti o seu toque, sou mais ou menos importante.

```animacao
botao-do-elevador-fl
```

## Do mais forte ao mais fraco

```dart botoes.dart
import 'package:material_ui/material_ui.dart';

class Acoes extends StatelessWidget {
  const Acoes({super.key, required this.reservar, required this.compartilhar});

  final VoidCallback reservar;
  final VoidCallback compartilhar;

  @override
  Widget build(BuildContext context) {
    return Column(
      children: [
        FilledButton(onPressed: reservar, child: const Text('Reservar')),
        FilledButton.tonal(onPressed: reservar, child: const Text('Entrar na fila')),
        OutlinedButton(onPressed: compartilhar, child: const Text('Compartilhar')),
        TextButton(onPressed: compartilhar, child: const Text('Ver detalhes')),
        IconButton(
          onPressed: compartilhar,
          icon: const Icon(Icons.share),
          tooltip: 'Compartilhar',
        ),
      ],
    );
  }
}
```

| Botão | Aparência | Use para |
| --- | --- | --- |
| `FilledButton` | Cheio, cor forte | **A** ação da tela. Uma só |
| `FilledButton.tonal` | Cheio, cor suave | Ação boa, sem ser a principal |
| `OutlinedButton` | Só o contorno | Alternativa: “Cancelar”, “Compartilhar” |
| `TextButton` | Só o texto | O menos importante, e botões de diálogo |
| `ElevatedButton` | Com sombra | Quando o botão está sobre uma foto ou fundo cheio |
| `IconButton` | Só o símbolo | Barras e listas. Sempre com `tooltip` |
| `FloatingActionButton` | Quadrado de cantos redondos, flutuando | Criar algo novo, no canto da tela |

Quase todos têm a versão com símbolo: `FilledButton.icon(icon: ..., label: ..., onPressed: ...)`. O `tooltip` aparece ao segurar o dedo e é o nome que o leitor de tela fala.

## Função, e não o resultado dela

`onPressed: reservar` entrega a função. `onPressed: reservar()` **chama** a função na hora de desenhar. Se precisar passar um valor, embrulhe: `onPressed: () => reservar(livro)`.

## Desligado é null

```dart
FilledButton(
  onPressed: livro.disponivel ? reservar : null,
  child: const Text('Reservar'),
)
```

Com `null`, o botão fica cinza, não responde e avisa o leitor de tela que está desligado. Prefira **explicar** ao lado por que ele está assim: um botão cinza sem motivo é um beco sem saída.

## O toque duplo

O pedido demora um segundo. A pessoa, ansiosa, toca de novo, e lá se vão duas reservas. O remédio é o do elevador: **acender e travar**.

```dart botao_reservar.dart
import 'package:material_ui/material_ui.dart';

class BotaoReservar extends StatefulWidget {
  const BotaoReservar({super.key, required this.enviar});

  final Future<void> Function() enviar;

  @override
  State<BotaoReservar> createState() => _BotaoReservarState();
}

class _BotaoReservarState extends State<BotaoReservar> {
  bool _enviando = false;

  Future<void> _tocar() async {
    setState(() => _enviando = true);
    try {
      await widget.enviar();
    } finally {
      if (mounted) setState(() => _enviando = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    return FilledButton(
      onPressed: _enviando ? null : _tocar,
      child: Text(_enviando ? 'Reservando...' : 'Reservar'),
    );
  }
}
```

Três toques seguidos, primeiro em um botão comum e depois neste:

```text
Botão comum:      3 reservas
Botão com trava:  1 reserva, texto "Reservando..."
Depois da espera: "Reservar"
```

O `finally` destrava **mesmo se o pedido falhar**. Sem ele, uma queda de internet deixaria o botão cinza para sempre. No servidor, trate a repetição também: rede ruim reenvia pedidos sem ninguém tocar.

## Tornar qualquer peça tocável

Um cartão inteiro, por exemplo. **`InkWell`** acrescenta o toque e a onda que se espalha a partir do dedo:

```dart
import 'package:material_ui/material_ui.dart';

final cartao = Card(
  clipBehavior: Clip.antiAlias,
  child: InkWell(
    onTap: () {},
    child: const Padding(padding: EdgeInsets.all(16), child: Text('Iracema')),
  ),
);
```

A onda é pintada no **`Material`** mais próximo, acima dele. Aqui é o `Card`. Se houver um `Container` com cor no meio do caminho, ele **tampa** a onda, e parece que o efeito não funciona. Dê a cor ao `Card` ou ao `Material`.

Para arrastar, segurar e outros movimentos, há o [`GestureDetector`](/conceitos/gestos-com-gesturedetector-no-flutter), que não desenha nada.

## O tamanho do dedo

```text Medido com o tema de Android
Símbolo desenhado:           24 x 24
Área de toque do IconButton: 48 x 48
Área de toque do TextButton: 64 x 48
```

O desenho tem 24, e a área que aceita o dedo, 48. É o mínimo recomendado para Android. Os botões prontos já cuidam disso. Nos seus, com `InkWell`, a conta é sua.

> [!sim] Texto com verbo
>
> “Reservar livro” diz o que vai acontecer. “OK” e “Sim” obrigam a pessoa a reler a pergunta.

> [!nao] Trocar a cor de cada botão na mão
>
> O estilo de todos mora no [tema](/conceitos/material-3-e-themedata-no-flutter), em `filledButtonTheme`. Na peça, só a exceção, com `style: FilledButton.styleFrom(...)`.

> [!atencao] Função vazia não desliga
>
> `onPressed: () {}` deixa o botão com cara de ativo, a onda aparece e nada acontece. Para a pessoa, é um defeito. Se ainda não está pronto, use `null`.
