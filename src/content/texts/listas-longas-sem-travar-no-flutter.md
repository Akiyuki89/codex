> [!definicao]
>
> Uma **lista preguiçosa** (_lazy_) só monta as linhas que estão na tela, com uma pequena sobra antes e depois. Duas mil linhas custam quase o mesmo que vinte. A lista trava quando alguma coisa no código, muitas vezes sem querer, obriga o Flutter a montar ou medir **todas**.

> [!analogia] A luz do corredor
>
> Um prédio antigo deixa acesas as lâmpadas dos vinte andares, a noite toda, para ninguém. O prédio vizinho tem **sensor**: acende o andar onde você está e o próximo, para você não entrar no escuro. Quem passa vê o corredor sempre iluminado e nunca percebe a economia. Agora imagine um morador que calça a **porta de todos os sensores** com um tijolo. O prédio volta a gastar como o antigo, com sensor e tudo.

```animacao
sensor-no-corredor-fl
```

## O tijolo no sensor

A tela de histórico mostra um resumo no alto e, embaixo, os 2.000 empréstimos da pessoa. Lista dentro de uma tela que rola costuma sair assim:

```dart historico_antes.dart
import 'package:material_ui/material_ui.dart';

int linhasMontadas = 0; // só para contar

class LinhaDeEmprestimo extends StatelessWidget {
  const LinhaDeEmprestimo(this.numero, {super.key});

  final int numero;

  @override
  Widget build(BuildContext context) {
    linhasMontadas++;
    return SizedBox(
      height: 72,
      child: ListTile(
        title: Text('Empréstimo $numero'),
        subtitle: const Text('Devolvido no prazo'),
      ),
    );
  }
}

class HistoricoAntes extends StatelessWidget {
  const HistoricoAntes({super.key, required this.total});

  final int total;

  @override
  Widget build(BuildContext context) => SingleChildScrollView(
    child: Column(
      children: [
        const SizedBox(height: 160, child: Card(child: Text('Resumo do ano'))),
        ListView.builder(
          shrinkWrap: true, // “resolveu” o erro de altura infinita
          physics: const NeverScrollableScrollPhysics(),
          itemCount: total,
          itemBuilder: (context, i) => LinhaDeEmprestimo(i + 1),
        ),
      ],
    ),
  );
}
```

O código usa `ListView.builder`, e parece preguiçoso. O **`shrinkWrap`** pede à lista que tenha a altura exata do conteúdo. Para saber a altura, ela monta e mede **as duas mil linhas**, antes do primeiro quadro.

## A mesma tela, com slivers

Os [slivers](/conceitos/slivers-no-flutter) juntam partes diferentes em **uma** rolagem:

```dart historico_depois.dart
import 'package:material_ui/material_ui.dart';

import 'historico_antes.dart' show LinhaDeEmprestimo;

class HistoricoDepois extends StatelessWidget {
  const HistoricoDepois({super.key, required this.total, this.controle});

  final int total;
  final ScrollController? controle;

  @override
  Widget build(BuildContext context) => CustomScrollView(
    controller: controle,
    slivers: [
      const SliverToBoxAdapter(
        child: SizedBox(height: 160, child: Card(child: Text('Resumo do ano'))),
      ),
      SliverFixedExtentList.builder(
        itemExtent: 72,
        itemCount: total,
        itemBuilder: (context, i) => LinhaDeEmprestimo(i + 1),
      ),
    ],
  );
}
```

E a contagem, em uma tela de 800 pontos de altura:

```text
abrir, com shrinkWrap      2000 linhas montadas
abrir, com slivers           13 linhas montadas
pular à 1.500, sem dica    1500 linhas montadas
pular à 1.500, altura dita   19 linhas montadas
```

As duas telas são iguais para quem olha. A primeira fez, na abertura, cento e cinquenta vezes mais trabalho.

As duas últimas linhas mostram outra armadilha: ir direto ao empréstimo 1.500. Sem saber a altura das linhas, a lista precisa montar todas as do caminho para descobrir onde a 1.500 fica. Com `itemExtent: 72`, é uma multiplicação.

## Quem mais segura o sensor

| No código | O que acontece | Troque por |
| --- | --- | --- |
| `shrinkWrap: true` em lista grande | Mede tudo | `CustomScrollView` com slivers |
| `Column` ou `Wrap` dentro de `SingleChildScrollView` | Monta tudo | `ListView.builder` |
| `ListView(children: [for ...])` | Cria a descrição de todas as linhas, mesmo sem montar | `ListView.builder` |
| `itemBuilder` que chama `.where(...).toList()` | A conta inteira, uma vez **por linha** | Prepare a lista antes |
| `scrollCacheExtent` enorme | A sobra vira a lista toda | O padrão |

A sobra antes e depois da tela chama-se *cache extent*, e o padrão é de 250 pontos para cada lado. Desde o Flutter 3.44, muda-se com `scrollCacheExtent: ScrollCacheExtent.pixels(500)`. O nome antigo, `cacheExtent`, está obsoleto. Aumentar ajuda quando cada linha é leve e a rolagem mostra buracos. Se a linha é pesada, só antecipa o peso.

## Alturas diferentes, mas conhecidas

O histórico separado por mês tem dois tipos de linha: o título do mês, com 40 pontos, e o empréstimo, com 72. Dá para dizer isso também:

```dart por_mes.dart
import 'package:material_ui/material_ui.dart';

sealed class Item {}

class Mes(final String nome) extends Item;

class Emprestimo(final String titulo) extends Item;

class HistoricoPorMes extends StatelessWidget {
  const HistoricoPorMes({super.key, required this.itens});

  final List<Item> itens;

  @override
  Widget build(BuildContext context) {
    final letra = MediaQuery.textScalerOf(context);
    return ListView.builder(
      itemCount: itens.length,
      itemExtentBuilder: (i, _) {
        if (i >= itens.length) return null;
        return switch (itens[i]) {
          Mes() => letra.scale(20) + 20,
          Emprestimo() => letra.scale(20) + 52,
        };
      },
      itemBuilder: (context, i) => switch (itens[i]) {
        Mes(:final nome) => Padding(
          padding: const EdgeInsets.fromLTRB(16, 10, 16, 0),
          child: Text(nome, maxLines: 1, style: const TextStyle(height: 1)),
        ),
        Emprestimo(:final titulo) => ListTile(
          title: Text(titulo, maxLines: 1, overflow: TextOverflow.ellipsis),
        ),
      },
    );
  }
}
```


A conta usa o **`textScaler`**, a ampliação de letra que a pessoa escolheu no celular. Uma altura fixa de verdade cortaria o texto de quem usa [letra grande](/conceitos/tamanho-de-fonte-e-contraste-no-flutter). A lista com separadores ganhou a mesma opção no Flutter 3.50.

## A linha também pesa

Com a preguiça garantida, o que sobra é o custo de **cada** linha, pago toda vez que uma entra na tela. O mais traiçoeiro é o `IntrinsicHeight`. Queremos uma faixa colorida à esquerda, da altura do texto:

```dart faixa.dart
import 'package:flutter/widgets.dart';

const verde = Color(0xFF2E7D32);

/// Pergunta a altura a todos os filhos, e depois mede todos outra vez.
Widget faixaAntes(Widget texto) => IntrinsicHeight(
  child: Row(
    crossAxisAlignment: CrossAxisAlignment.stretch,
    children: [
      const SizedBox(width: 4, child: ColoredBox(color: verde)),
      Expanded(child: texto),
    ],
  ),
);

/// Uma borda acompanha a altura sem perguntar nada.
Widget faixaDepois(Widget texto) => DecoratedBox(
  decoration: const BoxDecoration(
    border: Border(left: BorderSide(color: verde, width: 4)),
  ),
  child: Padding(padding: const EdgeInsets.only(left: 4), child: texto),
);
```

```text
IntrinsicHeight  10 linhas: 10 perguntas de altura e 10 medidas
borda            10 linhas: 0 perguntas de altura e 10 medidas
```

Com texto, cada pergunta custa quase uma medida inteira. E quando há um `IntrinsicHeight` **dentro** de outro, as perguntas se multiplicam a cada nível. A documentação do Flutter chama essa passagem extra de *intrinsic pass* e mostra como vê-la na linha do tempo, com a opção *Track layouts*.

O resto da faxina da linha:

- [ ] Capa aberta [no tamanho em que aparece](/conceitos/imagens-no-tamanho-certo-no-flutter).
- [ ] Nada de `Opacity`, desfoque ou sombra larga [em cada linha](/conceitos/opacidade-recortes-e-camadas-caras-no-flutter).
- [ ] Data e preço formatados antes, junto com os dados, e não a cada `build`.
- [ ] A linha lê [só o seu pedaço do estado](/conceitos/reconstrucoes-desnecessarias-no-flutter).

> [!sim] Teste com a lista do pior cliente
>
> Vinte livros de exemplo nunca travam. Gere 5.000 no ambiente de testes, com títulos compridos e capas de verdade, e role rápido no aparelho fraco.

> [!nao] Carregar os 5.000 do servidor porque a lista aguenta
>
> Montar é uma conta, e **baixar** é outra. A lista preguiçosa não economiza rede nem memória dos dados. Peça [em páginas](/conceitos/rolagem-infinita-no-flutter).

> [!atencao] Chaves quando a ordem muda
>
> Entrou um livro no começo da lista? Sem uma `key`, cada linha recebe os dados da vizinha, e o estado interno troca de dono. Com `ValueKey(livro.id)` e o `findItemIndexCallback`, que diz em que posição aquela chave está agora, a lista reaproveita as linhas certas. O porquê está em [keys](/conceitos/keys-no-flutter).
