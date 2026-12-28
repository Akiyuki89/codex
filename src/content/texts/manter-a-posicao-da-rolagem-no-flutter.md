> [!definicao]
>
> A **posição da rolagem** é quantos pixels a lista já andou. Ela mora no estado da própria lista. Enquanto a lista existir, a posição existe. Quando ela é **descartada** e recriada, volta ao zero, a menos que alguém a tenha anotado.

> [!analogia] O marcador de página
>
> Livro aberto na mesa, virado para baixo: você atende a porta e volta à **mesma página**. Mas, se guardou o livro na estante sem marcador, vai folhear desde o começo. O **marcador** não guarda a história. Guarda só um número. E é o que separa “continuar” de “recomeçar”.

```animacao
marcador-de-pagina-fl
```

## Quando se perde

| Situação | A posição |
| --- | --- |
| Abriu o livro por cima e voltou | **Fica**: a lista continuou viva embaixo |
| Trocou de aba com `IndexedStack` | **Fica**: as abas continuam vivas |
| Trocou de aba com `if` ou `switch` | **Perde**: a lista foi descartada |
| Item de lista, com outra lista dentro, saiu da tela | **Perde** |
| O sistema encerrou o aplicativo parado | **Perde** |

## Um nome para o marcador

O caso das abas que somem se resolve com uma [key](/conceitos/keys-no-flutter) especial:

```dart abas.dart
import 'package:material_ui/material_ui.dart';

class Abas extends StatelessWidget {
  const Abas({super.key, required this.aba, required this.comMarcador});

  final int aba;
  final bool comMarcador;

  @override
  Widget build(BuildContext context) {
    return aba == 1
        ? const Center(child: Text('Perfil'))
        : ListView.builder(
            key: comMarcador ? const PageStorageKey('estante') : null,
            itemCount: 100,
            itemBuilder: (context, i) => ListTile(title: Text('Livro $i')),
          );
  }
}
```

```text Rolar, ir ao Perfil e voltar
Sem chave:          saiu em 900, voltou em 0
Com PageStorageKey: saiu em 900, voltou em 900
```

**`PageStorageKey`** dá um nome à lista. A posição vai para um guarda-volumes que cada tela tem, o `PageStorage`, e é buscada quando a lista com o mesmo nome reaparece. Fechou a tela, o guarda-volumes vai embora com ela.

## Comandar a posição

Um botão “voltar ao topo” precisa de um **`ScrollController`**:

```dart topo.dart
import 'package:material_ui/material_ui.dart';

class Estante extends StatefulWidget {
  const Estante({super.key});

  @override
  State<Estante> createState() => _EstanteState();
}

class _EstanteState extends State<Estante> {
  final _rolagem = ScrollController();

  @override
  void dispose() {
    _rolagem.dispose();
    super.dispose();
  }

  void _aoTopo() => _rolagem.animateTo(
    0,
    duration: const Duration(milliseconds: 300),
    curve: Curves.easeOut,
  );

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      floatingActionButton: FloatingActionButton.small(
        onPressed: _aoTopo,
        tooltip: 'Voltar ao topo',
        child: const Icon(Icons.arrow_upward),
      ),
      body: ListView.builder(
        controller: _rolagem,
        itemCount: 500,
        itemBuilder: (context, i) => ListTile(title: Text('Livro $i')),
      ),
    );
  }
}
```

- **`offset`** lê a posição. **`jumpTo`** pula. **`animateTo`** desliza.
- O controlador só funciona com a lista **na tela**. Antes disso, `offset` dá erro. Confira `hasClients`.
- Para começar já em um ponto: `ScrollController(initialScrollOffset: 800)`.

## Ir até um item

“Role até o livro 300” parece fácil, e não é: a posição é em **pixels**, e a lista ainda não mediu os 299 anteriores.

- **Altura fixa**: com `itemExtent: 72`, é `300 * 72`.
- **Item já montado**: `Scrollable.ensureVisible(contextoDoItem)`.
- **Alturas variadas e item distante**: o pacote `scrollable_positioned_list` trabalha com o **número** do item. Ele não recebe versão desde 2023: teste antes de adotar.

## Se o sistema encerrar o aplicativo

O celular pode fechar um aplicativo parado para liberar memória. A pessoa volta e espera encontrar tudo igual. Dê um **`restorationId`** à lista e um `restorationScopeId` ao `MaterialApp`, e a posição é entregue ao sistema para guardar. O assunto inteiro está em [guardar e restaurar a navegação](/conceitos/guardar-e-restaurar-a-navegacao-no-flutter).

## Quando chega algo em cima

Três avisos novos entram no topo, e o que a pessoa lia **desce**. O número de pixels é o mesmo, e o conteúdo não. Duas saídas:

- não inserir: mostre um botão “3 novos”, e só acrescente quando ela tocar;
- em conversas, use `reverse: true`. A lista cresce para cima, e o que é novo entra no ponto zero, embaixo.

> [!sim] Teste o caminho de volta
>
> Role até o meio, abra um item, volte. Troque de aba, volte. Gire a tela. É onde a pessoa mais percebe um aplicativo descuidado.

> [!nao] Um controlador para duas listas
>
> Cada lista precisa do seu. Com duas ligadas, `offset` cai com `ScrollController attached to multiple scroll views`.

> [!atencao] Saber a posição sem reconstruir tudo
>
> Pôr `setState` em um `addListener` do controlador redesenha a tela a cada pixel. Para mostrar um botão depois de certo ponto, guarde só um `bool` em um [`ValueNotifier`](/conceitos/setstate-e-valuenotifier-no-flutter). Ele avisa quando o valor **muda**, e não a cada movimento.
