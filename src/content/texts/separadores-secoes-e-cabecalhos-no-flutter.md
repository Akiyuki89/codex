> [!definicao]
>
> **Separador** é o que fica **entre** dois itens: um risco, um espaço. **Seção** é um grupo de itens com um **cabeçalho**: “A”, “B”, “Hoje”, “Esta semana”. Um cabeçalho pode rolar junto ou **grudar no alto** enquanto a seção dele estiver passando.

> [!analogia] A agenda de telefones
>
> A velha agenda de papel tem **abas com letras**. Você abre no M, e a letra continua à vista enquanto procura Marina. Entre um nome e outro há uma **linha fina**. Sem as abas, seriam quatrocentos nomes seguidos. Sem as linhas, você ligaria para o número da pessoa de baixo.

```animacao
agenda-com-abas-fl
```

## Entre um item e outro

```dart separada.dart
import 'package:material_ui/material_ui.dart';

class Reservas extends StatelessWidget {
  const Reservas({super.key, required this.titulos});

  final List<String> titulos;

  @override
  Widget build(BuildContext context) {
    return ListView.separated(
      itemCount: titulos.length,
      itemBuilder: (context, i) => ListTile(title: Text(titulos[i])),
      separatorBuilder: (context, i) => const Divider(height: 1),
    );
  }
}
```

```text
3 livros, 2 riscos
```

Três itens, **dois** riscos: ele não sobra no fim. Com um risco dentro de cada linha, você teria de tratar o último à parte.

O separador pode ser qualquer peça: `SizedBox(height: 8)`, um anúncio a cada dez, usando o `i`.

## Seções: uma lista com dois tipos de linha

O engano comum é pôr uma lista dentro de cada seção de outra lista. Funciona mal: são duas rolagens. O caminho é **achatar**: transformar os grupos em uma fila só, em que cada posição é um título **ou** um livro.

```dart linhas.dart
import 'package:collection/collection.dart';

sealed class Linha {}

class Titulo extends Linha {
  Titulo(this.letra);
  final String letra;
}

class Livro extends Linha {
  Livro(this.nome);
  final String nome;
}

List<Linha> emSecoes(List<String> nomes) {
  final grupos = groupBy(nomes.sorted(), (nome) => nome[0]);
  return [
    for (final MapEntry(key: letra, value: livros) in grupos.entries) ...[
      Titulo(letra),
      for (final nome in livros) Livro(nome),
    ],
  ];
}
```

```dart
for (final linha in emSecoes(['Iracema', 'Helena', 'Inocência', 'Vidas Secas'])) {
  print(switch (linha) {
    Titulo(:final letra) => '[$letra]',
    Livro(:final nome) => '    $nome',
  });
}
```

```text
[H]
    Helena
[I]
    Inocência
    Iracema
[V]
    Vidas Secas
```

`groupBy` e `sorted` vêm do pacote `collection`, visto em [ordenar, agrupar e juntar](/conceitos/ordenar-agrupar-e-juntar-em-dart).

Na tela, o mesmo `switch` escolhe a peça:

```dart
ListView.builder(
  itemCount: linhas.length,
  itemBuilder: (context, i) => switch (linhas[i]) {
    Titulo(:final letra) => CabecalhoDeSecao(letra),
    Livro(:final nome) => ListTile(title: Text(nome)),
  },
)
```

A classe é [`sealed`](/conceitos/classes-sealed-em-dart). Se um dia nascer um terceiro tipo de linha, o compilador aponta este `switch`. E calcule `linhas` **fora** do `build`, quando os dados chegam, e não a cada desenho.

## O cabeçalho que gruda

Aqui a lista vira um conjunto de [slivers](/conceitos/slivers-no-flutter), pedaços de uma mesma rolagem:

```dart agenda.dart
import 'package:material_ui/material_ui.dart';

class Agenda extends StatelessWidget {
  const Agenda({super.key, required this.secoes});

  final Map<String, List<String>> secoes;

  @override
  Widget build(BuildContext context) {
    final cores = Theme.of(context).colorScheme;
    return CustomScrollView(
      slivers: [
        for (final MapEntry(key: letra, value: livros) in secoes.entries)
          SliverMainAxisGroup(
            slivers: [
              PinnedHeaderSliver(
                child: Container(
                  color: cores.surfaceContainerHigh,
                  padding: const EdgeInsets.all(12),
                  child: Text(letra),
                ),
              ),
              SliverList.builder(
                itemCount: livros.length,
                itemBuilder: (context, i) => ListTile(title: Text(livros[i])),
              ),
            ],
          ),
      ],
    );
  }
}
```

- **`PinnedHeaderSliver`** gruda no alto.
- **`SliverMainAxisGroup`** limita: o cabeçalho só gruda enquanto o **grupo** dele estiver na tela. Quando o próximo chega, empurra o anterior para fora.

```text Distância do cabeçalho até o alto da tela
Rolou 0:    H em 0     I em fora
Rolou 200:  H em 0     I em 292
Rolou 460:  H em -12   I em 32
Rolou 600:  H em fora  I em 0
```

Em 200, o H continua no zero, grudado. Em 460, o I está chegando e já o empurra. Em 600, o I tomou o lugar.

## Que separador usar?

| Situação | Separador |
| --- | --- |
| Linhas de texto parecidas | Risco fino |
| Itens com capa e folga | Só espaço |
| Cartões | Espaço: a borda já separa |
| Grupos com nome | Cabeçalho |

> [!sim] Título útil no cabeçalho
>
> “Atrasados (3)” diz mais do que “Seção 2”. Quem usa leitor de tela pula de título em título: envolva o texto em `Semantics(header: true, child: ...)`.

> [!nao] Risco em tudo
>
> Risco entre os itens, borda nos cartões e fundo cinza no cabeçalho, tudo junto, vira grade de prisão. Escolha um.

> [!atencao] Cor de fundo atrás de um ListTile
>
> Desde o Flutter 3.44, pôr um `ListTile` dentro de um `Container` colorido dá erro em desenvolvimento. Ele pinta o toque no `Material` de baixo, e o fundo cobriria o efeito. Use `tileColor` no próprio `ListTile`, ou envolva-o em um `Material` com a cor.
