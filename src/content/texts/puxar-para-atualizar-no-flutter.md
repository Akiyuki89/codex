> [!definicao]
>
> **Puxar para atualizar** é arrastar a lista para baixo quando ela já está no começo, para **buscar de novo**. No Flutter, você envolve a lista em um **`RefreshIndicator`** e entrega a ele a função que busca.

> [!analogia] O balde no poço
>
> Para ter água fresca, você **puxa a corda**. O balde demora um pouco: você ouve a roldana girando e sabe que está vindo. Enquanto isso, a água de ontem **continua no jarro**, e quem tem sede bebe dela. Ninguém esvazia o jarro antes de o balde chegar. E, se a corda voltar com o balde seco, alguém precisa avisar.

```animacao
balde-no-poco-fl
```

## O gesto

```dart fila.dart
import 'package:material_ui/material_ui.dart';

class ListaDeReservas extends StatefulWidget {
  const ListaDeReservas({super.key, required this.buscar});

  final Future<List<String>> Function() buscar;

  @override
  State<ListaDeReservas> createState() => _ListaDeReservasState();
}

class _ListaDeReservasState extends State<ListaDeReservas> {
  List<String> _titulos = ['Iracema'];

  Future<void> _atualizar() async {
    final avisos = ScaffoldMessenger.of(context);
    try {
      final novos = await widget.buscar();
      if (mounted) setState(() => _titulos = novos);
    } on Exception {
      avisos.showSnackBar(
        const SnackBar(content: Text('Sem conexão. A lista é a de antes.')),
      );
    }
  }

  @override
  Widget build(BuildContext context) {
    return RefreshIndicator(
      onRefresh: _atualizar,
      child: ListView.builder(
        physics: const AlwaysScrollableScrollPhysics(),
        itemCount: _titulos.length,
        itemBuilder: (context, i) => ListTile(title: Text(_titulos[i])),
      ),
    );
  }
}
```

A função devolve um [`Future`](/conceitos/future-async-e-await-em-dart), e a rodinha gira **até ele terminar**. Esqueceu o `await` lá dentro? O `Future` acaba na hora, a rodinha some, e a lista troca sozinha um segundo depois.

```text
Antes:            Iracema
Puxou:            Iracema  (rodinha)
Chegou:           Iracema, Helena
Puxou e falhou:   Iracema, Helena  (aviso: sem conexão)
```

Em nenhum momento a tela ficou sem nada. Essa é a diferença para o primeiro carregamento, em que não há o que mostrar.

## O gesto que não responde

Três causas cobrem quase tudo:

1. **A lista não rola.** Com dois itens, sobra tela, e não há o que puxar. A linha `physics: const AlwaysScrollableScrollPhysics()` permite o gesto assim mesmo.
2. **O que está dentro não é uma lista.** O `RefreshIndicator` escuta a **rolagem**. Um texto de “nada por aqui” precisa estar dentro de uma `ListView` ou de um `SingleChildScrollView` com a mesma `physics`.
3. **A lista está fundo demais.** Ele escuta só a rolagem mais próxima. Com uma lista dentro de outra, ajuste `notificationPredicate`.

## No jeito do iPhone

**`RefreshIndicator.adaptive`** troca a rodinha conforme o sistema. Para o efeito completo, em que o conteúdo **desce** e abre espaço, há o `CupertinoSliverRefreshControl`, que vai no começo de um [`CustomScrollView`](/conceitos/slivers-no-flutter).

## Quem usa mouse

O `RefreshIndicator` não responde ao mouse. Na web e no computador, ponha um botão de atualizar na barra do alto. Ele ajuda também quem usa leitor de tela ou tem dificuldade com o gesto.

Para o botão mostrar a mesma rodinha, use a chave do indicador:

```dart
import 'package:material_ui/material_ui.dart';

final _indicador = GlobalKey<RefreshIndicatorState>();

final botao = IconButton(
  onPressed: () => _indicador.currentState?.show(),
  icon: const Icon(Icons.refresh),
  tooltip: 'Atualizar',
);
```

O `show()` mostra a rodinha **e** chama o `onRefresh`.

## Quando não usar

| Tela | Melhor |
| --- | --- |
| A lista chega em ordem de tempo e muda sempre | Puxar para atualizar |
| Conversa, placar, fila ao vivo | [Stream](/conceitos/streams-em-dart): atualiza sozinha |
| Dados que mudam uma vez por mês | Nada: busque ao abrir |
| Formulário ou mapa | Nada: o gesto atrapalha |

> [!sim] Diga de quando é a lista
>
> “Atualizado às 14h32”, no alto, em letra pequena. Sem conexão, é o que permite confiar, ou não, no que está ali.

> [!nao] Limpar a lista antes de buscar
>
> Zerar os itens no começo do `onRefresh` faz a tela piscar em branco. Se a rede cair, a pessoa perdeu até o que tinha.

> [!atencao] Puxar e rolar ao mesmo tempo
>
> A pessoa puxa, a busca começa, e ela rola até o fim, onde [mais itens são pedidos](/conceitos/rolagem-infinita-no-flutter). Se a resposta antiga da página 5 chegar **depois** da lista nova, ela se junta ao lugar errado. Guarde um número da busca atual e ignore respostas de buscas anteriores.
