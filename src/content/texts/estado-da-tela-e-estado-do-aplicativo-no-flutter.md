> [!definicao]
>
> **Estado** é todo dado que muda e que a tela precisa para se desenhar: o filtro ligado, os livros reservados, quem está logado. Ele se divide em dois. O **estado da tela** interessa a um widget só. O **estado do aplicativo** interessa a várias telas e precisa sobreviver a elas.

> [!analogia] O guardanapo e o quadro da geladeira
>
> Você rabisca uma conta no **guardanapo** enquanto almoça. Ninguém mais precisa dela, e ela vai para o lixo com o prato. Já o recado “comprar leite” vai para o **quadro da geladeira**: a casa inteira lê, e ele continua lá amanhã. Recado importante no guardanapo se perde. E um quadro cheio de contas do almoço ninguém consegue ler.

```animacao
guardanapo-e-geladeira-fl
```

## O Sebinho, separado

| Dado | Quem precisa | Onde fica |
| --- | --- | --- |
| Aba aberta, senha visível ou oculta | Um widget | Tela |
| Texto que está sendo digitado | Um formulário | Tela |
| Animação no meio do caminho | Um widget | Tela |
| Livros reservados | Estante, livro e perfil | Aplicativo |
| Quem está logado | Quase todas | Aplicativo |
| Tema claro ou escuro | Todas | Aplicativo, e gravado no aparelho |

## O que acontece com cada um

Aqui, o filtro mora no `State` da tela, e as reservas moram em um objeto que veio de fora:

```dart estante.dart
import 'package:material_ui/material_ui.dart';

class Reservas extends ChangeNotifier {
  final titulos = <String>{};

  void reservar(String titulo) {
    titulos.add(titulo);
    notifyListeners();
  }
}

class TelaDaEstante extends StatefulWidget {
  const TelaDaEstante({super.key, required this.reservas});

  final Reservas reservas;

  @override
  State<TelaDaEstante> createState() => _TelaDaEstanteState();
}

class _TelaDaEstanteState extends State<TelaDaEstante> {
  bool soLivres = false;

  @override
  Widget build(BuildContext context) => Scaffold(
    appBar: AppBar(title: const Text('Estante')),
    body: Column(
      children: [
        SwitchListTile(
          title: const Text('Só os livres'),
          value: soLivres,
          onChanged: (valor) => setState(() => soLivres = valor),
        ),
        ListenableBuilder(
          listenable: widget.reservas,
          builder: (context, _) =>
              Text('Reservados: ${widget.reservas.titulos.length}'),
        ),
        FilledButton(
          onPressed: () => widget.reservas.reservar('Dom Casmurro'),
          child: const Text('Reservar Dom Casmurro'),
        ),
      ],
    ),
  );
}
```

A pessoa liga o filtro, reserva um livro, volta para o início e abre a estante de novo:

```text
Primeira visita: filtro ligado, Reservados: 1
Segunda visita:  filtro desligado, Reservados: 1
```

O filtro era guardanapo: foi embora com a tela. As reservas estavam na geladeira.

Isso é defeito? Depende do que você quer. Para um filtro, recomeçar pode ser o esperado. Se as pessoas reclamarem, ele muda de categoria e sobe para o aplicativo. **Não há lista fixa**: a mesma informação pode ser de um tipo em um aplicativo e do outro no vizinho.

## Quatro perguntas que decidem

**Onde guardar?**

```fluxo
Dá para calcular a partir de outro dado? Então não guarde
Só um widget usa? Deixe no State dele
Várias telas usam? Suba para um objeto compartilhado
Tem de existir amanhã? Grave também no aparelho ou no servidor
```

A quarta pergunta separa duas coisas que se confundem. Estado do aplicativo vive **na memória**: fechou o aplicativo, sumiu. Para durar, ele precisa ser [gravado](/conceitos/shared-preferences-no-flutter).

## Subir o estado

Quando dois widgets irmãos precisam do mesmo dado, ele sobe para o **pai em comum**. O pai entrega o valor para baixo, e os filhos avisam para cima com uma função:

```dart filtro.dart
import 'package:material_ui/material_ui.dart';

class Filtro extends StatelessWidget {
  const Filtro({super.key, required this.ligado, required this.aoMudar});

  final bool ligado;
  final ValueChanged<bool> aoMudar;

  @override
  Widget build(BuildContext context) =>
      Switch(value: ligado, onChanged: aoMudar);
}
```

O `Filtro` não guarda nada. Isso se chama **elevar o estado**, e resolve muita tela sem biblioteca nenhuma. O incômodo começa quando o dado atravessa cinco widgets que não o usam só para chegar ao sexto. Para isso existem o [InheritedWidget](/conceitos/inheritedwidget-no-flutter) e as bibliotecas.

## O dado que não deve existir

Quem guarda os livros **e** o total de livres tem dois dados que podem discordar: alguém atualiza um e esquece o outro. Guarde os livros e calcule o total:

```dart acervo.dart
class Acervo {
  final livresPorTitulo = <String, int>{'Dom Casmurro': 2, 'Iracema': 0};

  int get totalLivres => livresPorTitulo.values.fold(0, (a, b) => a + b);
}
```

Existe **uma fonte da verdade**, e o total nunca fica velho.

> [!sim] Suba o mínimo
>
> Estado global demais é tão ruim quanto de menos. Se a aba aberta de uma tela mora em um objeto do aplicativo, duas telas iguais passam a brigar por ela.

> [!nao] Dado do servidor é um caso à parte
>
> A lista de livros que veio da rede é uma **cópia**. O dono é o servidor. Além do valor, ela precisa de situação (esperando, falhou, chegou) e de uma regra para saber quando está velha. Veja [estados de espera, erro e sucesso](/conceitos/estados-de-espera-erro-e-sucesso-no-flutter).
