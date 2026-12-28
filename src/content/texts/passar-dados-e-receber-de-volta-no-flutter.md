> [!definicao]
>
> A tela nova é um widget, e widget recebe dados pelo **construtor**. Na volta, o **`pop`** pode levar um valor, e o **`push`** de quem abriu devolve um [`Future`](/conceitos/future-async-e-await-em-dart) que termina com esse valor.

> [!analogia] O bilhete e o troco
>
> A mãe manda o filho à padaria com um **bilhete**: “seis pães”. Ele vai com tudo de que precisa. Ela continua em casa, **esperando**. Ele volta com o pão e o **troco**. Mas às vezes a padaria está fechada, e ele volta de **mãos vazias**. A mãe precisa saber o que fazer nos dois casos.

```animacao
bilhete-e-troco-fl
```

## Levar: o construtor

```dart
Navigator.of(context).push(
  MaterialPageRoute<void>(builder: (_) => Detalhe(livro: livro)),
);
```

Sem mapa de argumentos nem conversão. Se faltar o livro, não compila.

## Trazer: o valor do pop

A tela de reserva abre outra para escolher o dia:

```dart escolher_dia.dart
import 'package:material_ui/material_ui.dart';

class EscolherDia extends StatelessWidget {
  const EscolherDia({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Que dia?')),
      body: ListView(
        children: [
          for (final dia in ['quinta', 'sexta'])
            ListTile(
              title: Text(dia),
              onTap: () => Navigator.of(context).pop(dia),
            ),
        ],
      ),
    );
  }
}
```

```dart reserva.dart
import 'package:material_ui/material_ui.dart';

import 'escolher_dia.dart';

class Reserva extends StatefulWidget {
  const Reserva({super.key});

  @override
  State<Reserva> createState() => _ReservaState();
}

class _ReservaState extends State<Reserva> {
  String _dia = 'nenhum';

  Future<void> _escolher() async {
    final dia = await Navigator.of(context).push(
      MaterialPageRoute<String>(builder: (_) => const EscolherDia()),
    );
    if (dia == null || !mounted) return;
    setState(() => _dia = dia);
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: TextButton(onPressed: _escolher, child: Text('Dia: $_dia')),
    );
  }
}
```

```text
Abriu:              Dia: nenhum
Escolheu sexta:     Dia: sexta
Abriu e só voltou:  Dia: sexta
```

- O tipo entre `< >` diz o que vai voltar: `MaterialPageRoute<String>`.
- O código **para** no `await` enquanto a outra tela está aberta, sem travar nada.
- Voltou pela seta ou pelo gesto? O valor é **`null`**. O mesmo vale para [diálogos](/conceitos/dialogos-folhas-e-avisos-no-flutter).
- **`mounted`** confere se esta tela ainda existe quando a resposta chega.

Para respostas com mais de um campo, um [record](/conceitos/records-em-dart) resolve: `pop((dia: 'sexta', turno: 'manhã'))`.

## Passar o livro ou o código do livro?

| | O objeto inteiro | Só o código |
| --- | --- | --- |
| A tela abre | Na hora, já com dados | Precisa buscar, ou achar em uma lista em memória |
| Abre por link | Não | Sim: `/livros/42` |
| Dados atuais | Uma cópia do momento do toque | O estado de agora |

Uma combinação boa: passe o código **e** o que já está na mão, como o título e a capa. A tela mostra o que tem e busca o resto.

## Quando não é caso de devolver

A pessoa abriu o livro, favoritou e voltou. A lista precisa mostrar o coração. Devolver um valor funciona até a segunda tela que também favorita. Aí, o favorito é **estado do aplicativo**: mora em um lugar só, e as telas [observam](/conceitos/estado-da-tela-e-estado-do-aplicativo-no-flutter).

A regra: devolva **respostas** (“escolhi sexta”). Compartilhe **fatos** (“este livro é favorito”).

> [!sim] Escreva a pergunta como função
>
> `Future<String?> escolherDia(BuildContext context)` esconde o `push`. Quem usa lê `final dia = await escolherDia(context);`, e não quer saber se é tela, diálogo ou folha.

> [!nao] Passar a tela anterior para a nova
>
> Entregar o `State` ou o `context` de uma para a outra amarra as duas, e quebra quando uma some. Passe valores e funções.

> [!atencao] O tipo errado aparece tarde
>
> `pop(5)` em uma rota aberta como `MaterialPageRoute<String>` compila, porque o `pop` aceita qualquer coisa. O erro só vem ao rodar. Manter a função que abre no **mesmo arquivo** da tela que responde evita que os dois lados se desencontrem.
