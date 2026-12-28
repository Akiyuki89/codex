> [!definicao]
>
> **Cupertino** é a coleção de widgets que segue o estilo da Apple: a chave verde, o diálogo com botões separados por um fio, o seletor de data que gira. Fica no pacote **`cupertino_ui`**. O nome é o da cidade onde a Apple tem sede.

> [!analogia] O sotaque da cidade
>
> Você se muda para outro estado. A língua é a mesma, e ninguém deixa de entender. Mas ali se diz “mandioca” de outro jeito, e o pão tem outro nome. Falar com o **sotaque local** deixa a conversa macia. Imitar mal, meio lá e meio cá, soa pior do que manter o próprio. O aplicativo é o mesmo. O sotaque é a chave, o diálogo e o gesto de voltar.

```animacao
sotaque-da-cidade-fl
```

## Uma tela com sotaque

```bash
flutter pub add cupertino_ui
```

```dart tela.dart
import 'package:cupertino_ui/cupertino_ui.dart';

class Reservas extends StatelessWidget {
  const Reservas({super.key});

  @override
  Widget build(BuildContext context) {
    return CupertinoPageScaffold(
      navigationBar: const CupertinoNavigationBar(middle: Text('Reservas')),
      child: SafeArea(
        child: CupertinoListSection.insetGrouped(
          header: const Text('Esta semana'),
          children: [
            CupertinoListTile(
              title: const Text('Iracema'),
              subtitle: const Text('Retirar até sexta'),
              trailing: const CupertinoListTileChevron(),
              onTap: () {},
            ),
          ],
        ),
      ),
    );
  }
}
```

| Material | Cupertino |
| --- | --- |
| `MaterialApp` | `CupertinoApp` |
| `Scaffold` | `CupertinoPageScaffold` |
| `AppBar` | `CupertinoNavigationBar` |
| `FilledButton` | `CupertinoButton.filled` |
| `Switch` | `CupertinoSwitch` |
| `showDialog` com `AlertDialog` | `showCupertinoDialog` com `CupertinoAlertDialog` |
| `showDatePicker` | `CupertinoDatePicker` |
| `Icons` | `CupertinoIcons`, do pacote `cupertino_icons` |

Os dois convivem na mesma tela. As peças do Material, porém, continuam pedindo um `Material` ou `Scaffold` acima delas.

## O meio-termo: adaptive

Algumas peças do Material têm o construtor **`.adaptive`**, que escolhe a cara conforme o sistema:

```dart chave.dart
import 'package:material_ui/material_ui.dart';

class AvisarPorEmail extends StatelessWidget {
  const AvisarPorEmail({super.key, required this.ligado, required this.aoMudar});

  final bool ligado;
  final ValueChanged<bool> aoMudar;

  @override
  Widget build(BuildContext context) {
    return Switch.adaptive(value: ligado, onChanged: aoMudar);
  }
}
```

Um teste pode **fingir** cada sistema. Montamos uma tela com a chave, um `CircularProgressIndicator.adaptive()`, uma barra e uma lista:

```text
android
  espera: anel do Material
  título da barra: à esquerda
  fim da lista: para na borda
iOS
  espera: pétalas do iPhone
  título da barra: no centro
  fim da lista: passa e volta
```

A espera mudou por causa do `.adaptive`, e a chave muda junto. O título e a lista mudam **sempre**, sem você pedir. O mesmo vale para a transição de tela, para o gesto de voltar pela borda e para o menu de copiar e colar.

Há `.adaptive` para `Switch`, `Slider`, `Checkbox`, `Radio`, `CircularProgressIndicator`, `AlertDialog` e mais alguns.

## Escolher na mão

Quando não existe uma versão pronta, pergunte ao tema:

```dart
final apple = switch (Theme.of(context).platform) {
  TargetPlatform.iOS || TargetPlatform.macOS => true,
  _ => false,
};
```

Prefira isso a `Platform.isIOS`. Ele funciona na web, onde o outro dá erro, e pode ser trocado em um teste, como fizemos acima.

Faça a escolha **dentro de uma peça sua**, `SeletorDeData`, e não em cada tela. A tela diz o que quer. A peça sabe o sotaque.

## Que caminho seguir?

| Caminho | Quando |
| --- | --- |
| Só Material, com a sua cor | Marca própria, igual nos dois. É o mais comum |
| Material com `.adaptive` nos detalhes | Marca própria, sem estranheza no iPhone |
| Só Cupertino | Aplicativo apenas para aparelhos da Apple |
| Duas árvores completas | Quase nunca: é trabalho dobrado para sempre |

> [!sim] Comece pelos gestos, e não pelas cores
>
> Quem usa iPhone perdoa um botão redondo. Não perdoa arrastar da borda e não voltar, ou uma lista dura no fim. Isso o Flutter já dá de graça: só não atrapalhe.

> [!nao] Prometer o visual do último iOS
>
> As peças são **desenhadas** pelo Flutter para se parecer. Quando a Apple muda o estilo, alguém precisa redesenhá-las, e isso leva tempo. Se o visual do dia é essencial, esse é um motivo para o [nativo](/conceitos/quando-nao-usar-flutter).

> [!atencao] Diálogo destrutivo tem cor própria
>
> No iPhone, a ação que apaga aparece em vermelho, com `CupertinoDialogAction(isDestructiveAction: true)`. A escolha segura vem em negrito, com `isDefaultAction: true`. É uma convenção que as pessoas leem sem perceber, e inverter as duas causa enganos.
