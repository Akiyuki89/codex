> [!definicao]
>
> **`late`** quer dizer “**mais tarde**”. É uma promessa ao compilador: “este valor não existe agora, mas vai existir **antes** de alguém usar”. Ele para de cobrar na hora e passa a conferir **no uso**.

> [!analogia] Prometer levar o refrigerante
>
> Na festa, você diz: “pode deixar, o refrigerante é comigo”. Ninguém compra outro, porque confiaram. Se você chega com ele antes do bolo, ótimo. Se alguém abre a geladeira e **não há nada**, a festa para, e todo mundo olha para você. `late` é essa promessa. A responsabilidade é sua.

```animacao
promessa-do-refrigerante-fl
```

## A promessa

```dart main.dart
class Balcao {
  late String atendente;

  void abrir(String nome) {
    atendente = nome;
  }

  String saudacao() => 'Oi, sou $atendente.';
}

void main() {
  final balcao = Balcao();
  balcao.abrir('Bia');
  print(balcao.saudacao());
}
```

```text
Oi, sou Bia.
```

Sem o `late`, o Dart exigiria um valor já na criação do balcão. Com ele, aceita esperar o `abrir`.

E se alguém pedir a saudação antes?

```dart main.dart
class Balcao {
  late String atendente;
  String saudacao() => 'Oi, sou $atendente.';
}

void main() {
  print(Balcao().saudacao());
}
```

```text
Unhandled exception:
LateInitializationError: Field 'atendente' has not been initialized.
#0      Balcao.atendente (main.dart)
...
```

`LateInitializationError`: a geladeira estava vazia. O erro diz o nome do campo que faltou.

## Onde isso aparece no Flutter

Algumas coisas só podem ser criadas depois que a tela existe. O lugar delas é o `initState`, que roda uma vez, na chegada:

```dart busca.dart
import 'package:material_ui/material_ui.dart';

class Busca extends StatefulWidget {
  const Busca({super.key, required this.textoInicial});

  final String textoInicial;

  @override
  State<Busca> createState() => _BuscaState();
}

class _BuscaState extends State<Busca> {
  late final TextEditingController campo;

  @override
  void initState() {
    super.initState();
    campo = TextEditingController(text: widget.textoInicial);
  }

  @override
  void dispose() {
    campo.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) => TextField(controller: campo);
}
```

O `campo` depende do `widget.textoInicial`, que ainda não existe quando o objeto nasce. E o Flutter **garante** que `initState` roda antes do `build`. A promessa está segura.

## O segundo uso: só se precisar

Quando o `late` já vem com o valor na mesma linha, ele muda de papel. A conta só é feita **no primeiro uso**, e fica guardada:

```dart main.dart
class Acervo {
  late final int total = _contar();

  int _contar() {
    print('contando livro por livro...');
    return 1284;
  }
}

void main() {
  final acervo = Acervo();
  print('Acervo criado');
  print(acervo.total);
  print(acervo.total);
}
```

```text
Acervo criado
contando livro por livro...
1284
1284
```

“Contando” apareceu **depois** de “Acervo criado”, e uma vez só. Se ninguém perguntar o total, a conta nunca acontece. Aqui não há promessa nem risco: o valor sempre chega.

## late ou interrogação?

| Pergunta | Use |
| --- | --- |
| O valor pode **não existir**, e isso é normal? | `String?` |
| Ele sempre vai existir, só que um pouco depois? | `late String` |
| É caro, e talvez ninguém precise? | `late final x = conta();` |
| Dá para receber na criação? | Nenhum dos dois: `final` no construtor |

> [!sim] late final sempre que der
>
> Com `final` junto, preencher duas vezes também vira erro. Uma segunda atribuição por engano não passa em silêncio.

> [!nao] late para fugir do ?
>
> Se a resposta do servidor pode não vir, o valor **pode faltar**. Marcar como `late` só troca um aviso do editor por uma queda no celular de alguém.

> [!atencao] Não existe “já preencheu?”
>
> O Dart não oferece um jeito de perguntar a um campo `late` se ele já tem valor. Se você sentiu falta disso, o campo não é `late`: é um tipo com `?`, e o `null` responde à pergunta.
