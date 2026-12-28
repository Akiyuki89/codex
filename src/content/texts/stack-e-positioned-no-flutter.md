> [!definicao]
>
> **`Stack`** (pilha) desenha as peças **umas sobre as outras**, na ordem da lista: a primeira no fundo, a última em cima. **`Positioned`** prende uma delas a uma distância das bordas.

> [!analogia] Os adesivos na capa do caderno
>
> A capa do caderno é o fundo. Sobre ela, você cola um adesivo **no canto de cima**, outro **embaixo, à direita**. O último colado cobre os anteriores. O tamanho do caderno não muda por causa dos adesivos. E se um ficar metade para fora, a metade que sobra dobra e não cola em nada.

```animacao
adesivos-no-caderno-fl
```

## Uma capa com selo

```dart capa.dart
import 'package:material_ui/material_ui.dart';

class CapaComSelo extends StatelessWidget {
  const CapaComSelo({super.key, required this.livres});

  final int livres;

  @override
  Widget build(BuildContext context) {
    return Stack(
      children: [
        const SizedBox(width: 120, height: 180, child: ColoredBox(color: Colors.teal)),
        Positioned(
          left: 0,
          right: 0,
          bottom: 0,
          child: Container(
            color: Colors.black54,
            padding: const EdgeInsets.all(8),
            child: const Text('Iracema', style: TextStyle(color: Colors.white)),
          ),
        ),
        Positioned(
          top: 8,
          right: 8,
          child: CircleAvatar(radius: 14, child: Text('$livres')),
        ),
      ],
    );
  }
}
```

- A capa vem primeiro: é o fundo.
- **`left: 0, right: 0`** prende os **dois** lados. A tira fica da largura da capa, seja qual for.
- **`top: 8, right: 8`** prende um canto, e o selo fica do seu tamanho.

```text
pilha: esquerda 0, topo 0, 120 x 180
tira:  esquerda 0, topo 144, 120 x 36
selo:  esquerda 84, topo 8, 28 x 28
```

## De onde vem o tamanho

A pilha mede primeiro as peças **sem** `Positioned` e fica do tamanho da **maior**. As posicionadas só se encaixam depois.

Daí o susto: uma pilha em que **todas** as peças são `Positioned` não tem em quem se basear. Ela toma todo o espaço disponível. Em uma lista, onde a altura disponível é infinita, dá erro: `A Stack requires bounded constraints from its parent`. Deixe uma peça comum no fundo, com o tamanho.

| Quero | Escreva |
| --- | --- |
| Prender em um canto | `Positioned(top: 8, right: 8, ...)` |
| Cobrir tudo | `Positioned.fill(child: ...)` |
| Centralizar, ou “um pouco acima do meio” | `Align(alignment: Alignment(0, -0.3), ...)` |
| Todas as comuns no mesmo ponto | `Stack(alignment: Alignment.center, ...)` |
| As comuns esticadas até a borda | `Stack(fit: StackFit.expand, ...)` |

`Alignment` vai de -1 a 1 nos dois sentidos, com o zero no centro.

## A metade que não responde

Um botão de fechar meio para fora do canto é bonito. Com `clipBehavior: Clip.none`, ele até aparece inteiro. Tocamos nas duas metades:

```text
Metade de dentro: fechou
Metade de fora:   nada
```

O toque só entra em uma peça se cair **dentro** da área dela, e a pilha termina na borda. Aumente a pilha, com uma folga no fundo, em vez de deixar o botão sair.

## IndexedStack: uma de cada vez

```dart
import 'package:material_ui/material_ui.dart';

Widget conteudo(int aba) => IndexedStack(
  index: aba,
  children: const [Text('Estante'), Text('Reservas'), Text('Perfil')],
);
```

Só a escolhida aparece. As outras continuam **vivas**, com a rolagem e o texto digitado no lugar. Em troca, todas são montadas logo na abertura. É a base das [abas que lembram onde você estava](/conceitos/abas-e-rotas-aninhadas-no-flutter).

## Antes de empilhar

- Contador vermelho sobre um ícone? O Material já tem: `Badge(label: Text('3'), child: Icon(...))`.
- Fundo com imagem e conteúdo por cima? Um `DecoratedBox` com `DecorationImage` cresce junto com o conteúdo.
- Botão flutuante? O lugar dele é no [`Scaffold`](/conceitos/scaffold-e-appbar-no-flutter).

> [!sim] Garanta a leitura sobre fotos
>
> Texto branco sobre uma capa clara some. Uma tira escura meio transparente, como a do exemplo, resolve com qualquer figura.

> [!nao] Montar a tela inteira com Positioned
>
> Distâncias fixas de cada borda acertam em um aparelho. No próximo, as peças se cobrem. A estrutura é com `Row` e `Column`, e a pilha fica para o que de fato se sobrepõe.

> [!atencao] A de cima pode roubar o toque
>
> Um efeito de brilho cobrindo a capa com `Positioned.fill` recebe o dedo no lugar do botão embaixo. Envolva o enfeite em um `IgnorePointer`, e o toque passa direto. É o primeiro lugar a olhar quando um botão “morre” depois de um ajuste visual.
