> [!definicao]
>
> Uma tela **sem regra de negócio** recebe tudo decidido: o texto, o tom, se o botão aparece. Ela só transforma isso em widgets. As decisões moram em uma função ou classe em Dart puro, que se testa sem tela.

> [!analogia] O manequim
>
> O manequim da vitrine não escolhe a roupa. Alguém decide a combinação, **veste** e vai embora. Se a roupa ficou ruim, ninguém conversa com o manequim: muda-se a escolha. E dá para discutir a combinação em uma folha de papel, sem ir à loja.

```animacao
manequim-da-vitrine-fl
```

## Dois tipos de `if`

Nem todo `if` no `build` é um problema:

| Fica na tela | Sai da tela |
| --- | --- |
| “Se a largura passa de 600, duas colunas” | “Se faltam menos de três dias, é urgente” |
| “Se está carregando, mostra o círculo” | “Se tem fila e já renovou, não pode” |
| “Se há aviso, mostra a faixa” | “Se é sócio e não deve nada, pode reservar” |

O teste é uma pergunta: **a pessoa do balcão teria opinião sobre isso?** Se tem, é regra. A largura da tela não interessa a ela.

## Antes

O cartão do empréstimo, como foi crescendo:

```dart cartao_antes.dart
import 'package:material_ui/material_ui.dart';

class CartaoDoEmprestimo extends StatelessWidget {
  const CartaoDoEmprestimo({
    super.key,
    required this.titulo,
    required this.devolverEm,
    required this.renovacoes,
    required this.fila,
    required this.aoRenovar,
  });

  final String titulo;
  final DateTime devolverEm;
  final int renovacoes;
  final int fila;
  final VoidCallback aoRenovar;

  @override
  Widget build(BuildContext context) {
    final dias = devolverEm.difference(DateTime.now()).inDays;
    return Card(
      color: dias < 0
          ? Colors.red.shade100
          : dias <= 3
          ? Colors.amber.shade100
          : null,
      child: Column(
        children: [
          Text(titulo),
          if (dias < 0)
            Text('Atrasado ${-dias} dias. Multa de R\$ ${(-dias * 0.5 > 10 ? 10 : -dias * 0.5).toStringAsFixed(2)}')
          else if (dias == 0)
            const Text('Devolver hoje')
          else
            Text('Faltam $dias dias'),
          if (dias >= 0 && renovacoes < 2 && fila == 0)
            TextButton(onPressed: aoRenovar, child: const Text('Renovar'))
          else if (fila > 0 && dias >= 0)
            Text('$fila esperando'),
        ],
      ),
    );
  }
}
```

Há pelo menos três defeitos aí, e eles passaram por revisão:

- “Atrasado **1 dias**” e “Faltam **1 dias**”.
- `inDays` conta períodos de 24 horas. Um livro que vence amanhã às 8h, visto hoje às 20h, “vence hoje”.
- O valor sai com ponto, `R$ 3.50`.

Para pegar cada um, o teste precisaria montar o cartão e **viajar no tempo**, porque o relógio está no meio do `build`.

## Depois: primeiro decidir

Uma função pega os fatos e devolve **o que a tela diz**. Nenhum widget, nenhuma cor do Flutter:

```dart resumo.dart
/// A tela traduz em cor e ícone.
enum Tom { calmo, atencao, urgente }

class ResumoDoEmprestimo {
  const ResumoDoEmprestimo({
    required this.titulo,
    required this.situacao,
    required this.tom,
    this.podeRenovar = false,
    this.motivo,
  });

  factory ResumoDoEmprestimo.de({
    required String titulo,
    required DateTime devolverEm,
    required int renovacoes,
    required int fila,
    required DateTime hoje,
  }) {
    final dias = _dia(devolverEm).difference(_dia(hoje)).inDays;
    final motivo = switch ((dias, renovacoes, fila)) {
      (< 0, _, _) => null, // a multa já explica
      (_, _, > 0) => fila == 1 ? 'Há uma pessoa esperando' : 'Há $fila pessoas esperando',
      (_, >= 2, _) => 'Você já renovou duas vezes',
      _ => null,
    };
    return ResumoDoEmprestimo(
      titulo: titulo,
      situacao: switch (dias) {
        -1 => 'Atrasado desde ontem. Multa de ${_reais(50)}',
        < 0 => 'Atrasado há ${-dias} dias. Multa de ${_reais((-dias * 50).clamp(0, 1000))}',
        0 => 'Devolver hoje',
        1 => 'Devolver amanhã',
        _ => 'Faltam $dias dias',
      },
      tom: switch (dias) {
        < 0 => Tom.urgente,
        <= 3 => Tom.atencao,
        _ => Tom.calmo,
      },
      podeRenovar: dias >= 0 && motivo == null,
      motivo: motivo,
    );
  }

  final String titulo;
  final String situacao;
  final Tom tom;
  final bool podeRenovar;
  final String? motivo;

  /// Só o dia do calendário, em UTC, para o horário de verão não atrapalhar.
  static DateTime _dia(DateTime d) => DateTime.utc(d.year, d.month, d.day);

  static String _reais(int centavos) =>
      'R\$ ${centavos ~/ 100},${'${centavos % 100}'.padLeft(2, '0')}';
}
```

Aqui a regra da multa ainda está junto com as palavras. Em um projeto com [entidades](/conceitos/entidades-e-casos-de-uso-no-flutter), `multa` e `podeRenovar` viriam prontos de lá, e o resumo ficaria só com a escolha do texto.

## Depois: testar como tabela

Cada linha é um caso. Acrescentar um custa uma linha:

```dart
import 'package:flutter_test/flutter_test.dart';

import 'resumo.dart';

void main() {
  test('o que o cartão diz', () {
    final hoje = DateTime(2027, 3, 10, 20); // oito da noite
    final casos = [
      (DateTime(2027, 3, 20), 0, 0),
      (DateTime(2027, 3, 12), 0, 0),
      (DateTime(2027, 3, 11, 8), 0, 0), // amanhã cedo
      (DateTime(2027, 3, 10), 0, 0),
      (DateTime(2027, 3, 9), 0, 0),
      (DateTime(2027, 2, 1), 0, 0),
      (DateTime(2027, 3, 20), 2, 0),
      (DateTime(2027, 3, 20), 0, 3),
    ];
    for (final (prazo, renovacoes, fila) in casos) {
      final r = ResumoDoEmprestimo.de(
        titulo: 'Iracema',
        devolverEm: prazo,
        renovacoes: renovacoes,
        fila: fila,
        hoje: hoje,
      );
      print('${r.tom.name.padRight(8)}${r.situacao}${r.podeRenovar ? ' [Renovar]' : ''} ${r.motivo ?? ''}'.trimRight());
    }
  });
}
```

```text
calmo   Faltam 10 dias [Renovar]
atencao Faltam 2 dias [Renovar]
atencao Devolver amanhã [Renovar]
atencao Devolver hoje [Renovar]
urgente Atrasado desde ontem. Multa de R$ 0,50
urgente Atrasado há 37 dias. Multa de R$ 10,00
calmo   Faltam 10 dias Você já renovou duas vezes
calmo   Faltam 10 dias Há 3 pessoas esperando
```

Leia a saída em voz alta. É uma conversa que se pode ter com a bibliotecária, sem abrir o aplicativo. O caso do “amanhã cedo” está certo.

## Depois: vestir o manequim

```dart cartao.dart
import 'package:material_ui/material_ui.dart';

import 'resumo.dart';

class CartaoDoEmprestimo extends StatelessWidget {
  const CartaoDoEmprestimo({super.key, required this.resumo, required this.aoRenovar});

  final ResumoDoEmprestimo resumo;
  final VoidCallback aoRenovar;

  @override
  Widget build(BuildContext context) {
    final cores = Theme.of(context).colorScheme;
    final (fundo, icone) = switch (resumo.tom) {
      Tom.calmo => (null, Icons.menu_book),
      Tom.atencao => (cores.tertiaryContainer, Icons.schedule),
      Tom.urgente => (cores.errorContainer, Icons.warning_amber),
    };
    return Card(
      color: fundo,
      child: ListTile(
        leading: Icon(icone),
        title: Text(resumo.titulo),
        subtitle: Text([resumo.situacao, ?resumo.motivo].join('\n')),
        trailing: resumo.podeRenovar
            ? TextButton(onPressed: aoRenovar, child: const Text('Renovar'))
            : null,
      ),
    );
  }
}
```

O `switch` que sobrou escolhe **cor e ícone**. É assunto de tela, e usa o tema, então funciona no modo escuro.

E ganhamos algo que antes não dava: ver o cartão em qualquer estado, sem servidor, sem data combinada. Uma prévia ou um [teste de imagem](/conceitos/golden-tests-no-flutter) recebe `ResumoDoEmprestimo(...)` à mão. O teste de widget que sobra é curto, porque só há uma coisa a provar: que o botão chama a função.

```dart
import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';

import 'cartao.dart';
import 'resumo.dart';

void main() {
  testWidgets('o botão aparece quando pode, e avisa', (tester) async {
    var toques = 0;
    Future<void> mostrar({required bool pode}) => tester.pumpWidget(
      MaterialApp(
        home: CartaoDoEmprestimo(
          resumo: ResumoDoEmprestimo(titulo: 'Iracema', situacao: 'Faltam 5 dias', tom: Tom.calmo, podeRenovar: pode),
          aoRenovar: () => toques++,
        ),
      ),
    );

    await mostrar(pode: true);
    await tester.tap(find.text('Renovar'));
    await mostrar(pode: false);
    print('toques: $toques, botão agora: ${find.text('Renovar').evaluate().length}');
  });
}
```

```text
toques: 1, botão agora: 0
```

## E os textos traduzidos?

Frases dentro do resumo não servem para um aplicativo em três idiomas. Duas saídas, escolha uma:

- passar o objeto de textos para a função: `ResumoDoEmprestimo.de(..., textos: AppLocalizations.of(context))`;
- devolver o **caso**, e não a frase. Uma `sealed` com `Atrasado(dias)`, `VenceHoje`, `Faltam(dias)`, que a tela traduz.

A segunda é mais limpa. A primeira dá menos trabalho e também se testa.

## Sinais no código

Procure estes trechos dentro de `build`, ou em qualquer arquivo de widget:

- `DateTime.now()`;
- `> 0`, `>= 2`, `== 'socio'`, comparando dados e não tamanhos;
- conta com dinheiro;
- `list.where(...).toList()..sort(...)`, refeito a cada quadro;
- a mesma condição em dois widgets.

> [!sim] Bonito por fora, simples por dentro
>
> O widget tem parâmetros prontos e nenhum cálculo. Quem desenha mexe à vontade, sem risco de mudar a multa.

> [!nao] Mover o `if` para um método do widget
>
> `bool _podeRenovar()` dentro do `State`. O `build` ficou curto, e a regra continua presa à tela, com o mesmo teste difícil.

> [!atencao] O campo também fala
>
> Uma validação de formulário tem a mesma divisão. “Precisa de 11 números” é uma função. Quando mostrar, se ao sair do campo ou ao enviar, é da tela.
