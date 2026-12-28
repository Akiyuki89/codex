> [!definicao]
>
> **Composição** é formar uma peça **juntando outras**. No Flutter, você não cria um botão especial herdando do botão comum. Você cria uma peça sua, e **dentro** dela põe o botão, o ícone e o espaço que quiser.

> [!analogia] O trem
>
> O trem não é uma máquina única de duzentos metros. É uma **locomotiva**, um vagão de carga, dois de passageiros. O engate é igual em todos, e por isso a ordem pode mudar na estação. Quebrou a porta do segundo vagão? Troca-se **o vagão**. Ninguém desmonta o trem.

```animacao
trem-de-vagoes-fl
```

## O bloco único

Funciona, e ninguém quer mexer:

```dart antes.dart
import 'package:material_ui/material_ui.dart';

class CartaoDoLivro extends StatelessWidget {
  const CartaoDoLivro({super.key, required this.titulo, required this.autor, required this.livres});

  final String titulo;
  final String autor;
  final int livres;

  @override
  Widget build(BuildContext context) {
    return Card(
      child: Padding(
        padding: const EdgeInsets.all(12),
        child: Row(
          children: [
            Container(width: 48, height: 72, color: Colors.teal, child: Center(child: Text(titulo[0]))),
            const SizedBox(width: 12),
            Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(titulo, style: Theme.of(context).textTheme.titleMedium),
                Text(autor),
                Row(
                  children: [
                    Icon(livres > 0 ? Icons.check : Icons.schedule, size: 16),
                    Text(livres > 0 ? '$livres na estante' : 'todos emprestados'),
                  ],
                ),
              ],
            ),
          ],
        ),
      ),
    );
  }
}
```

Para achar onde se decide o ícone, você atravessa sete níveis de parênteses.

## Os vagões

O mesmo cartão, com três nomes. Primeiro, as peças pequenas:

```dart pecas.dart
import 'package:material_ui/material_ui.dart';

class Capa extends StatelessWidget {
  const Capa({super.key, required this.titulo});

  final String titulo;

  @override
  Widget build(BuildContext context) {
    return Container(
      width: 48,
      height: 72,
      color: Colors.teal,
      child: Center(child: Text(titulo[0])),
    );
  }
}

class Disponibilidade extends StatelessWidget {
  const Disponibilidade({super.key, required this.livres});

  final int livres;

  @override
  Widget build(BuildContext context) {
    final temLivro = livres > 0;
    return Row(
      children: [
        Icon(temLivro ? Icons.check : Icons.schedule, size: 16),
        Text(temLivro ? '$livres na estante' : 'todos emprestados'),
      ],
    );
  }
}
```

E o cartão, que agora se lê como uma frase:

```dart cartao.dart
import 'package:material_ui/material_ui.dart';

class CartaoDoLivro extends StatelessWidget {
  const CartaoDoLivro({super.key, required this.titulo, required this.autor, required this.livres});

  final String titulo;
  final String autor;
  final int livres;

  @override
  Widget build(BuildContext context) {
    return Card(
      child: ListTile(
        leading: Capa(titulo: titulo),
        title: Text(titulo),
        subtitle: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [Text(autor), Disponibilidade(livres: livres)],
        ),
      ),
    );
  }
}
```

A `Capa` serve na tela de detalhes. A `Disponibilidade` pode ser testada sozinha. E o `ListTile`, uma linha de lista pronta do Material, cuidou dos espaços.

## O engate: receber uma peça

`leading`, `title` e `subtitle` são **lugares vagos** (*slots*): o `ListTile` não sabe o que virá, só onde pôr. As suas peças podem fazer o mesmo:

```dart moldura.dart
import 'package:material_ui/material_ui.dart';

class Secao extends StatelessWidget {
  const Secao({super.key, required this.titulo, required this.child, this.acao});

  final String titulo;
  final Widget child;
  final Widget? acao;

  @override
  Widget build(BuildContext context) {
    return Column(
      children: [
        Row(children: [Expanded(child: Text(titulo)), ?acao]),
        child,
      ],
    );
  }
}
```

`Secao` serve para “Novidades”, “Mais lidos” e o que vier. O `?acao` põe a peça na lista só se ela não for `null`.

Sem lugares vagos, a peça ganha um parâmetro para cada caso: `mostrarBotao`, `textoDoBotao`, `iconeDoBotao`. Quando a lista de `if` cresce, é sinal de que falta um lugar vago.

## Classe ou método?

Muita gente divide com um método: `Widget _capa() => Container(...)`. O texto fica mais curto. Para o Flutter, porém, **nada foi dividido**: o pedaço continua dentro da peça grande e é refeito junto com ela.

```text A tela foi desenhada dez vezes
Método _capa(): montado 10 vezes
Classe Capa:    montada 1 vez
```

A classe escapou por ser [`const`](/conceitos/const-e-widgets-que-nao-mudam-no-flutter). Ela também ganha nome nas ferramentas de inspeção e pode ter estado próprio. O método não.

> [!sim] Divida por nome
>
> Se você consegue dizer o que o pedaço **é** (“capa”, “disponibilidade”), ele merece uma classe. Se só consegue dizer onde fica (“parte de baixo”), talvez não.

> [!nao] Uma classe para cada Text
>
> Dividir tem custo: mais arquivos para abrir. Três linhas usadas uma vez podem ficar onde estão.

> [!atencao] Não herde de widget pronto
>
> `class BotaoVerde extends FilledButton` compila, e você fica preso a cada parâmetro dele. O costume é o contrário: um `StatelessWidget` que **contém** um `FilledButton` e só mostra ao mundo o que faz sentido no seu aplicativo. A mesma ideia, fora das telas, está em [composição no lugar de herança](/conceitos/composicao-no-lugar-de-heranca-em-dart).
