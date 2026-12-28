> [!definicao]
>
> **Rolagem infinita** é mostrar uma lista enorme **em páginas**: busca-se um punhado, e, quando a pessoa se aproxima do fim, vem o próximo. Ela tem a impressão de uma lista só. O servidor nunca precisa mandar os dez mil livros.

> [!analogia] O garçom do rodízio
>
> No rodízio, ninguém põe a churrasqueira inteira na sua mesa. O garçom olha de longe e, quando o seu prato está **quase** no fim, já vem com o próximo espeto. Se esperasse você acabar, haveria uma pausa. Se viesse a cada garfada, seria um tumulto. E dois garçons não podem trazer o mesmo espeto. No fim, um deles avisa: “acabou a picanha”.

```animacao
garcom-do-rodizio-fl
```

## As quatro informações

Além dos livros já recebidos, a tela precisa saber:

| Informação | Para quê |
| --- | --- |
| `proxima` | Que página pedir |
| `buscando` | **Não pedir de novo** enquanto uma está a caminho |
| `acabou` | Parar de pedir |
| `falhou` | Mostrar “tentar de novo” no fim da lista |

```dart paginas.dart
import 'package:flutter/foundation.dart';

typedef BuscaDePagina = Future<List<String>> Function(int pagina);

class ListaPaginada extends ChangeNotifier {
  ListaPaginada(this._buscar);

  final BuscaDePagina _buscar;
  final itens = <String>[];
  int _proxima = 1;
  bool buscando = false;
  bool acabou = false;
  bool falhou = false;

  Future<void> buscarMais() async {
    if (buscando || acabou) return;
    buscando = true;
    falhou = false;
    notifyListeners();
    try {
      final pagina = await _buscar(_proxima);
      itens.addAll(pagina);
      _proxima++;
      acabou = pagina.isEmpty;
    } on Exception {
      falhou = true;
    } finally {
      buscando = false;
      notifyListeners();
    }
  }
}
```

A primeira linha do método é a **trava**. O `ChangeNotifier` é uma classe que [avisa a tela](/conceitos/changenotifier-e-listenablebuilder-no-flutter) quando muda.

## A lista com uma linha a mais

A última posição não é um livro. É o rodapé, que diz em que situação estamos:

```dart catalogo.dart
import 'package:material_ui/material_ui.dart';

import 'paginas.dart';

class Catalogo extends StatelessWidget {
  const Catalogo({super.key, required this.lista});

  final ListaPaginada lista;

  @override
  Widget build(BuildContext context) {
    return NotificationListener<ScrollUpdateNotification>(
      onNotification: (aviso) {
        final perto = aviso.metrics.extentAfter < 400;
        if (perto && !lista.falhou) lista.buscarMais();
        return false;
      },
      child: ListenableBuilder(
        listenable: lista,
        builder: (context, _) => ListView.builder(
          itemCount: lista.itens.length + 1,
          itemBuilder: (context, i) => i < lista.itens.length
              ? ListTile(title: Text(lista.itens[i]))
              : Rodape(lista: lista),
        ),
      ),
    );
  }
}

class Rodape extends StatelessWidget {
  const Rodape({super.key, required this.lista});

  final ListaPaginada lista;

  @override
  Widget build(BuildContext context) {
    if (lista.falhou) {
      return TextButton(
        onPressed: lista.buscarMais,
        child: const Text('Não carregou. Tentar de novo'),
      );
    }
    if (lista.acabou) return const Center(child: Text('Você chegou ao fim'));
    return const Center(child: CircularProgressIndicator());
  }
}
```

**`extentAfter`** é quanto ainda falta rolar. Com menos de 400 pixels, o garçom sai da cozinha. A primeira página é pedida por quem cria a `ListaPaginada`, no [`initState`](/conceitos/ciclo-de-vida-do-state-no-flutter) da tela.

Rolamos a lista com um servidor de mentira que tem três páginas de vinte livros. Durante a rolagem, o aviso chega dezenas de vezes:

```text
Rede caiu:   20 livros, pedidos [1, 2], rodapé: Não carregou. Tentar de novo
Rede voltou: 60 livros, pedidos [2, 3, 4], rodapé: Você chegou ao fim
Avisos perto do fim: mais de 20
```

Sem a trava, seriam dezenas de pedidos iguais. A página 2 só foi pedida de novo porque a pessoa **tocou** em “tentar de novo”: depois de uma falha, a rolagem para de pedir, ou o aplicativo ficaria martelando um servidor fora do ar. A página 4 veio sem livros, e foi assim que soubemos do fim.

## Página ou cursor?

Há dois modos de pedir a continuação:

- **Por número**: “me dê a página 2”. Simples, e falha quando a lista muda. Alguém cadastra um livro novo no topo, tudo desce uma casa, e o último da página 1 **aparece de novo** como primeiro da 2.
- **Por cursor**: “me dê vinte **depois do livro 4137**”. O ponto de partida é um item, e não uma conta. Não repete nem pula.

A escolha é do servidor. Se ela puder ser sua, prefira o cursor em listas que mudam muito.

## Pronto, em pacote

```bash
flutter pub add infinite_scroll_pagination
```

```dart
import 'package:infinite_scroll_pagination/infinite_scroll_pagination.dart';

final controlador = PagingController<int, String>(
  getNextPageKey: (estado) =>
      estado.lastPageIsEmpty ? null : estado.nextIntPageKey,
  fetchPage: (pagina) => servidor(pagina),
);

Future<List<String>> servidor(int pagina) async => [];
```

O pacote cuida da trava, do rodapé e do erro, em lista ou grade. Na tela, um `PagingListener` liga o controlador a um `PagedListView`. Tutoriais antigos usam `addPageRequestListener`, que não existe mais.

## Quando não usar

- **A pessoa procura algo específico**: ofereça busca e filtros.
- **Há algo no fim da tela**: o rodapé nunca chega. Um botão “ver mais” devolve o controle.
- **São cem itens**: traga todos.

> [!sim] Peça antes da hora
>
> Uns 400 pixels, ou meia tela, costumam bastar para a pessoa nunca ver a rodinha. Em rede lenta, ela aparece, e tudo bem.

> [!nao] Disparar a busca dentro do itemBuilder
>
> Parece prático pedir mais quando `i` é o último. Só que o builder roda durante o desenho, e mudar o estado ali causa o erro `setState() or markNeedsBuild() called during build`.

> [!atencao] Lista curta em tela alta
>
> Num tablet, a primeira página pode não encher a tela. Sem rolagem, não há aviso, e a segunda nunca é pedida. Depois de cada resposta, confira se `extentAfter` ainda é menor que o limite, e peça mais. O pacote já faz isso.
