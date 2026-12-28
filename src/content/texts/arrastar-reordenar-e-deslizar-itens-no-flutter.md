> [!definicao]
>
> São três gestos. **Reordenar**: segurar um item e soltá-lo em outra posição. **Deslizar**: empurrar o item para o lado, para apagar ou arquivar. **Arrastar e soltar**: levar algo de um lugar da tela para outro.

> [!analogia] Os bilhetes no mural
>
> No mural da cozinha, cada bilhete está preso com um **alfinete** e tem o próprio assunto. Você muda a **ordem**: tira um, os outros se ajeitam, e ele entra no novo lugar. Resolveu um? **Arranca** e joga fora. E, se arrancou o errado, ele ainda está no cesto: dá para pegar de volta. Repare que você reconhece cada um pelo que está **escrito**, e não por ser “o terceiro”.

```animacao
bilhetes-no-mural-fl
```

## Trocar a ordem

```dart fila.dart
import 'package:material_ui/material_ui.dart';

class ParaLer extends StatefulWidget {
  const ParaLer({super.key, required this.titulos});

  final List<String> titulos;

  @override
  State<ParaLer> createState() => _ParaLerState();
}

class _ParaLerState extends State<ParaLer> {
  late final _titulos = [...widget.titulos];

  void _mover(int de, int para) {
    setState(() => _titulos.insert(para, _titulos.removeAt(de)));
  }

  @override
  Widget build(BuildContext context) {
    return ReorderableListView.builder(
      itemCount: _titulos.length,
      onReorderItem: _mover,
      itemBuilder: (context, i) => ListTile(
        key: ValueKey(_titulos[i]),
        title: Text(_titulos[i]),
      ),
    );
  }
}
```

```text Seguramos Iracema e a levamos ao fim
Antes:  Iracema, Helena, Vidas Secas
Depois: Helena, Vidas Secas, Iracema
```

- **`key`** é obrigatória. Sem ela, a lista nem é montada. É por ela que o Flutter sabe [quem é quem](/conceitos/keys-no-flutter) no meio da mudança.
- **`onReorderItem`** entrega a posição de saída e a de chegada, já corrigida. Em código antigo você verá `onReorder`, que pedia um `if (para > de) para--;`. Ele está marcado como obsoleto. Ao trocar um pelo outro, **apague** essa linha.
- No celular, segura-se o item. No computador, aparece uma alça ao lado. Para pôr a sua, use `buildDefaultDragHandles: false` e `ReorderableDragStartListener`.

A nova ordem precisa ser **guardada**. Se o servidor não souber, ela volta ao que era na próxima abertura.

## Deslizar para tirar

```dart arquivar.dart
import 'package:material_ui/material_ui.dart';

class Avisos extends StatefulWidget {
  const Avisos({super.key, required this.textos});

  final List<String> textos;

  @override
  State<Avisos> createState() => _AvisosState();
}

class _AvisosState extends State<Avisos> {
  late final _textos = [...widget.textos];

  void _tirar(int i) {
    final texto = _textos[i];
    setState(() => _textos.removeAt(i));
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(
        content: const Text('Aviso apagado'),
        persist: false,
        action: SnackBarAction(
          label: 'Desfazer',
          onPressed: () => setState(() => _textos.insert(i, texto)),
        ),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    return ListView.builder(
      itemCount: _textos.length,
      itemBuilder: (context, i) => Dismissible(
        key: ValueKey(_textos[i]),
        direction: DismissDirection.endToStart,
        background: Container(
          color: Theme.of(context).colorScheme.errorContainer,
          alignment: AlignmentDirectional.centerEnd,
          padding: const EdgeInsets.only(right: 16),
          child: const Icon(Icons.delete),
        ),
        onDismissed: (_) => _tirar(i),
        child: ListTile(title: Text(_textos[i])),
      ),
    );
  }
}
```

O `background` é o que aparece **por baixo** enquanto o item desliza. Ele diz o que vai acontecer antes de acontecer.

```text
Antes:     [Iracema chegou, Devolva Helena]
Um pouco:  [Iracema chegou, Devolva Helena]
Até o fim: [Devolva Helena]
Desfazer:  [Iracema chegou, Devolva Helena]
```

Um empurrão curto volta ao lugar: é preciso passar de 40% da largura, ou lançar com velocidade. O limite muda em `dismissThresholds`.

O erro da casa é `A dismissed Dismissible widget is still part of the tree`. Quer dizer que o item saiu da tela, e **não** saiu da lista de dados. O `setState` tem de vir logo, e não depois da resposta do servidor. Mande o pedido em seguida e, se falhar, ponha o item de volta.

Para perguntar antes, `confirmDismiss` recebe uma função que devolve um `Future<bool?>`. Com `false`, o item retorna ao lugar.

## Botões atrás do item

Em aplicativos de e-mail, deslizar **revela** botões em vez de apagar. O Flutter não traz isso pronto. O pacote **`flutter_slidable`** traz: você envolve a linha em um `Slidable` e lista as ações em um `ActionPane`.

## Levar de um lugar a outro

`Draggable<Livro>` é o que se arrasta. `DragTarget<Livro>` é onde se solta, e ele decide se aceita. Serve para um quadro de tarefas ou um jogo. Em uma lista que rola, use `LongPressDraggable`: com o comum, arrastar e rolar disputam o mesmo dedo.

> [!sim] Desfazer, e não confirmar
>
> Um gesto rápido seguido de uma pergunta deixa de ser rápido. Tire na hora e deixe a volta à mão, como no exemplo.

> [!nao] O gesto como único caminho
>
> Deslizar não aparece na tela, e nem todo mundo consegue fazer. A mesma ação precisa estar em um menu do item, que o leitor de tela alcança.

> [!atencao] Dois itens com a mesma key
>
> Se o título serve de key e há dois exemplares de Iracema, a lista quebra com `Duplicate keys found`. Use o código do exemplar.
