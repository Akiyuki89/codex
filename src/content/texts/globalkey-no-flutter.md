> [!definicao]
>
> Uma **`GlobalKey`** é uma [key](/conceitos/keys-no-flutter) **única no aplicativo inteiro**. Além de identificar a peça, ela permite **alcançá-la de fora**: chamar um método do State, medir o tamanho, rolar a tela até ela.

> [!analogia] O controle do portão
>
> O portão da garagem tem motor próprio. Você não precisa ir até ele: aperta o **controle**, e aquele portão abre, só aquele. É prático, desde que você não troque todas as portas da casa por portões com controle. Para a porta do quarto, a **maçaneta** resolve, e ninguém precisa procurar o controle embaixo do sofá.

```animacao
controle-do-portao-fl
```

## O uso que você verá primeiro

O `Form` guarda os campos, e o botão de enviar fica **fora** deles. Quem liga os dois é a chave:

```dart reserva.dart
import 'package:material_ui/material_ui.dart';

class Reserva extends StatefulWidget {
  const Reserva({super.key});

  @override
  State<Reserva> createState() => _ReservaState();
}

class _ReservaState extends State<Reserva> {
  final _formulario = GlobalKey<FormState>();

  void _enviar() {
    final certo = _formulario.currentState!.validate();
    print(certo ? 'Enviado' : 'Falta preencher');
  }

  @override
  Widget build(BuildContext context) {
    return Column(
      children: [
        Form(
          key: _formulario,
          child: TextFormField(
            validator: (texto) => texto!.isEmpty ? 'Escreva o seu nome' : null,
          ),
        ),
        FilledButton(onPressed: _enviar, child: const Text('Reservar')),
      ],
    );
  }
}
```

- `GlobalKey<FormState>` diz **de que tipo** é o State do outro lado.
- `currentState!` é o controle remoto. Ele é `null` enquanto a peça não estiver na tela.

Tocamos em “Reservar” com o campo em branco e depois preenchido:

```text
Falta preencher
Na tela: Escreva o seu nome
Enviado
```

O resto dos formulários está em [formulários e validação](/conceitos/formularios-e-validacao-no-flutter).

## O que a chave alcança

| Leitura | Entrega | Para quê |
| --- | --- | --- |
| `chave.currentState` | O `State` | Chamar `validate()`, `save()` ou um método seu |
| `chave.currentContext` | O lugar na árvore | Medir, rolar até ali |
| `chave.currentWidget` | A descrição atual | Raramente |

Rolar a página até a seção de avaliações:

```dart
import 'package:material_ui/material_ui.dart';

final avaliacoes = GlobalKey();

void irParaAvaliacoes() {
  Scrollable.ensureVisible(
    avaliacoes.currentContext!,
    duration: const Duration(milliseconds: 300),
  );
}
```

E medir uma peça já desenhada: `chave.currentContext!.size`. Só funciona **depois** do primeiro desenho. Para decidir o layout pelo espaço disponível, a peça certa é o [`LayoutBuilder`](/conceitos/layoutbuilder-e-mediaquery-no-flutter).

## Mudar de lugar sem perder a memória

Uma `ValueKey` só vale entre irmãs. A `GlobalKey` vale na árvore toda. No celular em pé, o campo de busca fica em uma coluna. Deitado, em uma linha. Sem a chave, trocar de mãe é [nascer de novo](/conceitos/as-tres-arvores-do-flutter):

```text Digitamos “machado” e viramos a tela
Sem chave:     ''
Com ValueKey:  ''
Com GlobalKey: 'machado'
```

Só a última sobreviveu à mudança da `Column` para a `Row`.

## O que ela cobra

- **Uma peça por chave.** Pôr a mesma em dois lugares derruba a tela, com `Multiple widgets used the same GlobalKey` ou `Duplicate GlobalKey detected in widget tree`.
- **Precisa durar.** Crie em um campo do `State`. Criada no `build`, é outra a cada desenho, e tudo o que está dentro recomeça do zero.
- **Amarra as peças.** Quem segura o controle passa a depender do que existe dentro da outra.

## Antes de usar, tente estas

| Você quer | Caminho mais limpo |
| --- | --- |
| Ler o que foi digitado | [`TextEditingController`](/conceitos/textfield-e-controladores-no-flutter) |
| Saber que algo aconteceu lá dentro | Uma função recebida, `aoMudar` |
| Mudar algo lá dentro | O valor pelo construtor |
| Várias telas com o mesmo dado | [Estado do aplicativo](/conceitos/estado-da-tela-e-estado-do-aplicativo-no-flutter) |

> [!sim] Formulário, rolagem e mudança de lugar
>
> São os três casos em que ela é a resposta certa. Fora deles, desconfie.

> [!nao] Chamar métodos dos filhos o tempo todo
>
> Se a tela vive dizendo `chave.currentState!.abrir()`, os dados estão no lugar errado. No Flutter, a mãe **manda valores**, e a filha se desenha a partir deles.

> [!atencao] Cuidado com o ponto de exclamação
>
> `currentState!` cai se a peça não estiver na tela: aba fechada, lista rolada, diálogo já encerrado. Fora do caso óbvio, prefira `chave.currentState?.validate()`, que não faz nada quando não há ninguém do outro lado.
