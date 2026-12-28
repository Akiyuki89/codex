> [!definicao]
>
> Uma **reconstrução desnecessária** é um `build` que roda e devolve a mesma coisa de antes. Uma só não faz diferença. O problema é a mudança **pequena** que remonta a tela **inteira**, muitas vezes por segundo: a cada letra digitada, a cada passo de uma animação.

> [!analogia] O risco na parede
>
> Uma criança riscou um palmo da parede da sala. Você pode passar tinta **naquele palmo**. Ou pode chamar o pintor, cobrir os móveis e pintar a casa toda, inclusive o quarto que ninguém riscou. No fim, a casa fica **igual** nos dois casos. A diferença está no trabalho. E a criança ainda tem o lápis na mão.

```animacao
risco-na-parede-fl
```

## A tela, antes

O acervo do Sebinho tem um campo de busca, uma lista e um coração em cada livro. No alto, o total de favoritos. Este código funciona e se parece com o de muito projeto por aí:

```dart livros.dart
typedef Livro = ({int id, String titulo, String autor});

int filtragens = 0; // só para contar

List<Livro> filtrar(List<Livro> livros, String texto) {
  filtragens++;
  final alvo = texto.trim().toLowerCase();
  return [
    for (final l in livros)
      if (l.titulo.toLowerCase().contains(alvo) ||
          l.autor.toLowerCase().contains(alvo))
        l,
  ]..sort((a, b) => a.titulo.compareTo(b.titulo));
}
```

```dart acervo_antes.dart
import 'package:material_ui/material_ui.dart';

import 'livros.dart';

class AcervoAntes extends StatefulWidget {
  const AcervoAntes({super.key, required this.livros});

  final List<Livro> livros;

  @override
  State<AcervoAntes> createState() => _AcervoAntesState();
}

class _AcervoAntesState extends State<AcervoAntes> {
  final _favoritos = <int>{};
  String _busca = '';

  @override
  Widget build(BuildContext context) {
    final tela = MediaQuery.of(context);
    final achados = filtrar(widget.livros, _busca);
    return Scaffold(
      appBar: AppBar(
        title: const Text('Acervo'),
        actions: [
          Padding(
            padding: const EdgeInsets.all(16),
            child: Text('${_favoritos.length} favoritos'),
          ),
        ],
      ),
      body: Column(
        children: [
          TextField(
            decoration: const InputDecoration(labelText: 'Título ou autor'),
            onChanged: (t) => setState(() => _busca = t),
          ),
          Expanded(
            child: ListView.builder(
              padding: EdgeInsets.symmetric(
                horizontal: tela.size.width > 600 ? 80 : 8,
              ),
              itemCount: achados.length,
              itemBuilder: (context, i) => _linha(achados[i]),
            ),
          ),
        ],
      ),
    );
  }

  Widget _linha(Livro l) {
    final marcado = _favoritos.contains(l.id);
    return ListTile(
      title: Text(l.titulo),
      subtitle: Text(l.autor),
      trailing: IconButton(
        tooltip: marcado ? 'Tirar dos favoritos' : 'Favoritar',
        icon: Icon(marcado ? Icons.favorite : Icons.favorite_border),
        onPressed: () => setState(() {
          marcado ? _favoritos.remove(l.id) : _favoritos.add(l.id);
        }),
      ),
    );
  }
}
```

Tudo mora em um `State` só. Qualquer mudança passa por ele, e a [água desce](/conceitos/quando-o-flutter-reconstroi) até a última folha.

## Contar, em vez de achar

O Flutter chama uma função de sua escolha a cada peça montada, em modo debug: a **`debugOnRebuildDirtyWidget`**. Com ela, um contador serve para qualquer tela:

```dart contador.dart
import 'package:flutter/widgets.dart';

/// Quantas peças foram montadas durante a [acao].
Future<int> contarMontagens(Future<void> Function() acao) async {
  var total = 0;
  debugOnRebuildDirtyWidget = (elemento, jaMontado) => total++;
  await acao();
  debugOnRebuildDirtyWidget = null;
  return total;
}
```

A contagem inclui as peças internas do Flutter: um `ListTile` sozinho tem dezenas. Por isso os números parecem altos. O que interessa é a comparação.

## A mesma tela, depois

São quatro mudanças. A primeira: o estado sai da tela, dividido em **dois** objetos, porque busca e favoritos mudam por motivos diferentes.

```dart estado.dart
import 'package:flutter/foundation.dart';

import 'livros.dart';

class Busca extends ChangeNotifier {
  Busca(this._todos) : achados = filtrar(_todos, '');

  final List<Livro> _todos;
  List<Livro> achados;

  void procurar(String texto) {
    final novos = filtrar(_todos, texto);
    if (listEquals(novos, achados)) return; // nada mudou, ninguém é chamado
    achados = novos;
    notifyListeners();
  }
}

class Favoritos extends ChangeNotifier {
  final _ids = <int>{};

  int get total => _ids.length;
  bool contem(int id) => _ids.contains(id);

  void alternar(int id) {
    if (!_ids.remove(id)) _ids.add(id);
    notifyListeners();
  }
}
```

A **filtragem saiu do `build`**. Ela roda quando o texto muda, e não quando a tela é remontada por outro motivo.

A segunda mudança: cada peça que lê estado vira uma classe pequena, e lê **só o que mostra**, com o `select` do [`provider`](/conceitos/provider-no-flutter):

```dart acervo_depois.dart
import 'package:material_ui/material_ui.dart';
import 'package:provider/provider.dart';

import 'estado.dart';
import 'livros.dart';

class AcervoDepois extends StatelessWidget {
  const AcervoDepois({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Acervo'),
        actions: const [TotalDeFavoritos()],
      ),
      body: Column(
        children: [
          TextField(
            decoration: const InputDecoration(labelText: 'Título ou autor'),
            onChanged: context.read<Busca>().procurar,
          ),
          const Expanded(child: ListaDeAchados()),
        ],
      ),
    );
  }
}

class TotalDeFavoritos extends StatelessWidget {
  const TotalDeFavoritos({super.key});

  @override
  Widget build(BuildContext context) {
    final total = context.select((Favoritos f) => f.total);
    return Padding(
      padding: const EdgeInsets.all(16),
      child: Text('$total favoritos'),
    );
  }
}

class ListaDeAchados extends StatelessWidget {
  const ListaDeAchados({super.key});

  @override
  Widget build(BuildContext context) {
    final achados = context.select((Busca b) => b.achados);
    final larga = MediaQuery.sizeOf(context).width > 600;
    return ListView.builder(
      padding: EdgeInsets.symmetric(horizontal: larga ? 80 : 8),
      itemCount: achados.length,
      itemBuilder: (context, i) =>
          LinhaDoLivro(key: ValueKey(achados[i].id), livro: achados[i]),
    );
  }
}

class LinhaDoLivro extends StatelessWidget {
  const LinhaDoLivro({super.key, required this.livro});

  final Livro livro;

  @override
  Widget build(BuildContext context) => ListTile(
    title: Text(livro.titulo),
    subtitle: Text(livro.autor),
    trailing: Coracao(id: livro.id),
  );
}

class Coracao extends StatelessWidget {
  const Coracao({super.key, required this.id});

  final int id;

  @override
  Widget build(BuildContext context) {
    final marcado = context.select((Favoritos f) => f.contem(id));
    return IconButton(
      tooltip: marcado ? 'Tirar dos favoritos' : 'Favoritar',
      icon: Icon(marcado ? Icons.favorite : Icons.favorite_border),
      onPressed: () => context.read<Favoritos>().alternar(id),
    );
  }
}
```

- **`select`** olha para um pedaço do estado, e a peça só remonta se **aquele pedaço** mudar. Os outros corações perguntam “sou eu?”, ouvem “não” e ficam quietos.
- **`read`** pega o objeto sem se inscrever. É o certo dentro de um `onPressed`, que não mostra nada.
- **`sizeOf`** avisa só quando o **tamanho** muda. O `MediaQuery.of` avisava de tudo, inclusive do teclado abrindo, quadro a quadro.

E os objetos entram acima da tela:

```dart main.dart
import 'package:material_ui/material_ui.dart';
import 'package:provider/provider.dart';

import 'acervo_depois.dart';
import 'estado.dart';
import 'livros.dart';

Widget montar(List<Livro> livros) => MultiProvider(
  providers: [
    ChangeNotifierProvider(create: (_) => Busca(livros)),
    ChangeNotifierProvider(create: (_) => Favoritos()),
  ],
  child: const MaterialApp(home: AcervoDepois()),
);
```

## O placar

As mesmas ações nas duas telas, com 300 livros, em um teste de widget:

```text
Digitar uma letra que não muda a lista
  antes:  1001 montagens, 1 filtragens
  depois: 42 montagens, 1 filtragens
Marcar um coração
  antes:  983 montagens, 1 filtragens
  depois: 36 montagens, 0 filtragens
Teclado subindo, em 10 quadros
  antes:  8540 montagens, 10 filtragens
  depois: 482 montagens, 0 filtragens
```

Leia linha por linha:

- **Digitar.** A lista ficou igual, e a tela antiga remontou mais de mil peças mesmo assim. Na nova, sobram as peças internas do próprio campo de texto.
- **Marcar um coração.** Na antiga, cada toque **filtrava e ordenava** os 300 livros. Na nova, mudam o coração tocado e o total.
- **O teclado.** Ninguém escreveu uma linha sobre ele. O `MediaQuery.of` no alto da tela fez a lista ser filtrada dez vezes, uma por quadro, enquanto o teclado subia. É um dos engasgos mais comuns, e o mais difícil de ver no código.

A quantidade de peças não depende da velocidade do computador. O tempo depende: num celular fraco, é ele que passa do [prazo do quadro](/conceitos/os-16-milissegundos-de-cada-quadro-no-flutter).

## Achar na sua tela

1. Ponha o contador em um teste, como acima, ou ligue **Track widget builds** na [linha do tempo](/conceitos/linha-do-tempo-e-quadros-perdidos-no-flutter).
2. Faça **uma** ação pequena.
3. Pergunte: quantas dessas peças mostraram algo diferente?
4. Suba até a primeira peça que não precisava ter rodado. O estado está sendo lido ali.

| Sintoma | Causa provável | Conserto |
| --- | --- | --- |
| Tudo remonta a cada tecla | `setState` na tela | Desça o estado para quem o mostra |
| Tudo remonta quando o teclado abre | `MediaQuery.of` | `sizeOf`, `paddingOf`, `viewInsetsOf` na peça certa |
| Um item muda e a lista toda remonta | Leitura do estado inteiro | `select` por item |
| Remonta mesmo sem mudança | Objeto novo e igual a cada vez | Compare antes de avisar, ou use [igualdade de valor](/conceitos/igualdade-e-hashcode-em-dart) |
| Remonta a cada quadro de animação | Tudo dentro do `builder` | [Passe a parte parada em `child`](/conceitos/const-divisao-de-widgets-e-repaintboundary-no-flutter) |

No Riverpod, o papel do `select` é o mesmo: `ref.watch(p.select((e) => e.total))`. No Bloc, `BlocSelector` ou `buildWhen`.

> [!sim] Trave o ganho com um teste
>
> `expect(montagens, lessThan(60))` impede que, daqui a três meses, alguém ponha um `MediaQuery.of` no alto e desfaça tudo. Está em [testes de performance](/conceitos/testes-de-performance-no-flutter).

> [!nao] Sair caçando todo build
>
> Uma tela de ajustes que remonta inteira ao trocar uma chave não incomoda ninguém. Olhe o que acontece **muitas vezes**: digitar, rolar, animar.

> [!atencao] Não sobrescreva o == dos widgets
>
> Parece um atalho para o Flutter pular o que é igual, e a documentação desaconselha: a comparação passa a descer pela árvore em cada nível, e o custo cresce depressa. Para pular uma peça, use o mesmo objeto, com `const` ou guardado em um campo.
