> [!definicao]
>
> Uma **animação implícita** é a que o próprio widget conduz. Você só informa o **valor novo** e **quanto tempo** a mudança leva. O widget lembra do valor antigo e desenha todos os intermediários. Os nomes começam, quase sempre, por **`Animated`**: `AnimatedContainer`, `AnimatedOpacity`, `AnimatedAlign`.

> [!analogia] A gaveta com amortecedor
>
> Em uma gaveta comum, você empurra, e ela bate. Na gaveta **com amortecedor**, o empurrão é o mesmo, e ela desliza até encostar. Você não controla a descida milímetro por milímetro. Só diz “feche”, e a peça dentro do trilho cuida do resto. Se mudar de ideia e puxar no meio do caminho, ela volta **de onde está**.

```animacao
gaveta-com-amortecedor-fl
```

## Antes e depois

O cartão do livro cresce quando a pessoa toca nele. Assim, ele **pula** de um tamanho para o outro:

```dart cartao_que_pula.dart
import 'package:material_ui/material_ui.dart';

class CartaoQuePula extends StatelessWidget {
  const CartaoQuePula({super.key, required this.aberto});

  final bool aberto;

  @override
  Widget build(BuildContext context) => Container(
    height: aberto ? 200 : 80,
    color: aberto ? Colors.amber.shade100 : Colors.white,
    child: const Text('Dom Casmurro'),
  );
}
```

Com um nome diferente e uma duração, ele **desliza**:

```dart cartao.dart
import 'package:material_ui/material_ui.dart';

class Cartao extends StatefulWidget {
  const Cartao({super.key});

  @override
  State<Cartao> createState() => _CartaoState();
}

class _CartaoState extends State<Cartao> {
  bool _aberto = false;

  @override
  Widget build(BuildContext context) => GestureDetector(
    onTap: () => setState(() => _aberto = !_aberto),
    child: AnimatedContainer(
      duration: const Duration(milliseconds: 300),
      curve: Curves.easeOut,
      height: _aberto ? 200 : 80,
      color: _aberto ? Colors.amber.shade100 : Colors.white,
      child: const Text('Dom Casmurro'),
    ),
  );
}
```

Altura e cor andam juntas. A **`curve`** diz o ritmo: `easeOut` começa rápido e freia no fim. O artigo de [curvas e tempos](/conceitos/curvas-e-tempos-no-flutter) mostra as outras.

Medimos a altura em alguns instantes, com o relógio parado pelo teste:

```text
antes do toque: 80
+0 ms: 80
+100 ms: 139
+100 ms: 181
+100 ms: 200
fechando, 100 ms: 141
mudou de ideia: 141
+100 ms: 170
```

Repare no final. A pessoa tocou de novo com o cartão a meio caminho, e ele **voltou de onde estava**. Conseguir isso à mão dá trabalho.

## As mais usadas

| Widget | Anima |
| --- | --- |
| `AnimatedContainer` | Tamanho, cor, margem, borda, sombra |
| `AnimatedOpacity` | Transparência |
| `AnimatedSlide`, `AnimatedScale`, `AnimatedRotation` | Posição, tamanho visual, giro |
| `AnimatedAlign`, `AnimatedPadding`, `AnimatedPositioned` | Lugar dentro do pai |
| `AnimatedDefaultTextStyle` | Estilo do texto |
| `AnimatedSize` | O próprio tamanho, quando o **filho** muda |
| `AnimatedSwitcher` | A troca de uma peça por outra |

`AnimatedSlide`, `AnimatedScale` e `AnimatedRotation` só mudam o **desenho**: o espaço reservado na tela continua igual, e os vizinhos não se mexem. Custam menos do que animar altura e largura, que obrigam a medir tudo de novo a cada quadro.

### Quando a altura depende do conteúdo

`AnimatedContainer` precisa de um número. De “sem altura” (`null`) para 200, ele não tem de onde partir, e **pula**. Se a altura é a que o texto pedir, use `AnimatedSize`:

```dart sinopse.dart
import 'package:material_ui/material_ui.dart';

class Sinopse extends StatelessWidget {
  const Sinopse({super.key, required this.texto, required this.aberta});

  final String texto;
  final bool aberta;

  @override
  Widget build(BuildContext context) => AnimatedSize(
    duration: const Duration(milliseconds: 250),
    curve: Curves.easeOut,
    alignment: Alignment.topCenter,
    child: Text(
      texto,
      maxLines: aberta ? null : 2,
      overflow: aberta ? TextOverflow.visible : TextOverflow.ellipsis,
    ),
  );
}
```

## Trocar uma peça por outra

O **`AnimatedSwitcher`** faz a peça nova aparecer enquanto a antiga some. Aqui, o número de exemplares livres:

```dart livres.dart
import 'package:material_ui/material_ui.dart';

class Livres extends StatelessWidget {
  const Livres({super.key, required this.quantos, this.comChave = true});

  final int quantos;
  final bool comChave;

  @override
  Widget build(BuildContext context) => AnimatedSwitcher(
    duration: const Duration(milliseconds: 200),
    child: Text(
      '$quantos',
      key: comChave ? ValueKey(quantos) : null,
    ),
  );
}
```

A **chave** é o ponto em que quase todos tropeçam. Para o Flutter, dois `Text` na mesma posição são o mesmo widget com outro texto: não houve troca, e nada se anima. Uma [chave](/conceitos/keys-no-flutter) diferente diz “esta é outra peça”. Contamos quantos textos havia na tela no meio da troca de 3 para 2:

```text
com chave: 2 na tela
sem chave: 1 na tela
```

Com chave há dois, um saindo e outro entrando. Sem chave há um só, que trocou de repente.

Por padrão, a troca é por transparência. O `transitionBuilder` aceita outra: `(filho, animacao) => ScaleTransition(scale: animacao, child: filho)`.

## Animar qualquer valor

E quando não existe um `Animated` para o que você quer? O **`TweenAnimationBuilder`** anima um valor e entrega cada passo a você:

```dart meta.dart
import 'package:material_ui/material_ui.dart';

class MetaDeLeitura extends StatelessWidget {
  const MetaDeLeitura({super.key, required this.lidos, required this.meta});

  final int lidos;
  final int meta;

  @override
  Widget build(BuildContext context) => TweenAnimationBuilder<double>(
    tween: Tween(end: lidos / meta),
    duration: const Duration(milliseconds: 600),
    curve: Curves.easeOut,
    builder: (context, parte, legenda) => Row(
      spacing: 12,
      children: [
        CircularProgressIndicator(value: parte),
        Text('${(parte * meta).round()}'),
        legenda!,
      ],
    ),
    child: const Text('livros este ano'),
  );
}
```

- Um **`Tween`** é um par “de, até”. Só com `end`, ele nasce no valor certo e se anima nas mudanças. Com `begin: 0`, ele também cresce na primeira vez.
- O **`child`** é a parte que não muda. Ela é montada uma vez e reaproveitada em todos os quadros.

## Quando ela não basta

A animação implícita responde a uma mudança de valor. Ela não repete, não pausa e não volta no meio por ordem sua. Para isso existem o [`AnimationController`](/conceitos/animationcontroller-no-flutter) e, para repetição pura, o `RepeatingAnimationBuilder`.

> [!sim] Comece sempre por aqui
>
> Procure o widget `Animated` do que você quer mudar. Eles resolvem a maior parte dos casos sem objeto para criar nem descartar.

> [!nao] Animar tudo
>
> Movimento serve para mostrar de onde algo veio ou para onde foi. Uma tela em que tudo desliza cansa e parece lenta.

> [!atencao] Saber quando terminou
>
> Todos aceitam `onEnd`. Serve para tirar da tela uma peça que acabou de ficar transparente. Uma peça com opacidade zero continua lá, e os toques ainda chegam a ela.
