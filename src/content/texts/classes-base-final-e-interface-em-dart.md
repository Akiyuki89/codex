> [!definicao]
>
> São palavras antes de `class` que dizem **o que os outros podem fazer** com ela: **herdar** (`extends`) ou **prometer** (`implements`). Valem para quem está **em outro arquivo**.

> [!analogia] As placas do portão
>
> No sítio há portões com placas. “Pode entrar, mas não leve mudas.” “Pode copiar o jardim, mas não entre.” “Particular.” A placa não é para quem mora ali, que circula à vontade. É para **quem vem de fora**. E existe para que o dono possa mudar a horta de lugar sem consultar os visitantes.

```animacao
placas-no-portao-fl
```

## As placas

| Modificador | Outro arquivo pode `extends`? | Outro arquivo pode `implements`? |
| --- | --- | --- |
| `class` | Sim | Sim |
| `interface class` | **Não** | Sim |
| `base class` | Sim | **Não** |
| `final class` | **Não** | **Não** |
| `sealed class` | **Não** | **Não**, e o `switch` conhece todos |
| `abstract class` | Sim | Sim, mas não se cria direto |

## Vendo funcionar

```dart acervo.dart
interface class Relogio {
  DateTime agora() => DateTime.now();
}

base class Registro {
  final criadoEm = DateTime.utc(2026, 12, 28);
}

final class Multa {
  const Multa(this.centavos);
  final int centavos;
}
```

De outro arquivo, cada placa barra uma coisa:

```dart main.dart
import 'acervo.dart';

class RelogioParado extends Relogio {}

class RegistroFalso implements Registro {}

class MultaDobrada extends Multa {
  const MultaDobrada(super.centavos);
}
```

```text
error - main.dart:3:29 - The class 'Relogio' can't be extended outside of its library because it's an interface class. - invalid_use_of_type_outside_library
error - main.dart:5:7 - Missing concrete implementation of 'getter Registro.criadoEm'. Try implementing the missing method, or make the class abstract. - non_abstract_class_inherits_abstract_member
error - main.dart:5:7 - The type 'RegistroFalso' must be 'base', 'final' or 'sealed' because the supertype 'Registro' is 'base'. - subtype_of_base_or_final_is_not_base_final_or_sealed
error - main.dart:5:32 - The class 'Registro' can't be implemented outside of its library because it's a base class. - invalid_use_of_type_outside_library
error - main.dart:7:28 - The class 'Multa' can't be extended outside of its library because it's a final class. - invalid_use_of_type_outside_library
```

E o que é permitido:

```dart main.dart
import 'acervo.dart';

class RelogioDeTeste implements Relogio {
  @override
  DateTime agora() => DateTime.utc(2000);
}

base class Emprestimo extends Registro {}

void main() {
  print(RelogioDeTeste().agora().year);
  print(Emprestimo().criadoEm.year);
  print(const Multa(75).centavos);
}
```

```text
2000
2026
75
```

`Emprestimo` precisou repetir **`base`**. A promessa passa de pai para filho: se o neto pudesse ser copiado por `implements`, a placa do avô não valeria nada. Também serviriam `final` ou `sealed`.

## Por que alguém proibiria?

- **`final`**: você quer liberdade para mudar. Se ninguém herda, acrescentar um método **não quebra** ninguém.
- **`base`**: todo mundo que diz ser um `Registro` passou pelo construtor de verdade, com os campos escondidos preenchidos. Um `implements` pularia isso.
- **`interface`**: você oferece um **combinado**, e não um pedaço de código para herdar. Herdar prenderia os outros aos seus detalhes.

O mais comum é **`abstract interface class`**: só o combinado, sem nada pronto. É a “interface” de outras linguagens.

Existe ainda **`mixin class`**, que serve das duas formas: `extends` e `with`.

## Preciso disso no meu aplicativo?

Pouco. Em um aplicativo, você é dono de todos os arquivos, e pode apagar a placa quando quiser. Elas brilham em **pacotes**, usados por gente que você não conhece. No dia a dia:

| Quero | Use |
| --- | --- |
| Uma promessa para trocar por dublê | `abstract interface class` |
| Estados fechados com `switch` | [`sealed class`](/conceitos/classes-sealed-em-dart) |
| Um modelo que ninguém deve herdar | `final class` |
| O resto | `class`, sem nada |

> [!sim] Comece fechado em pacote
>
> Trocar `final` por nada, depois, não quebra ninguém. O caminho inverso quebra quem já herdava.

> [!nao] final em classe que o teste precisa imitar
>
> Um dublê usa `implements`, e `final` proíbe em outro arquivo. Dê ao teste uma interface, e deixe a classe de verdade fechada atrás dela.

> [!atencao] final tem dois sentidos
>
> Em `final titulo = ...`, a **variável** não troca de valor. Em `final class`, a **classe** não ganha filhos fora do arquivo. Os objetos de uma `final class` podem ter campos que mudam. As duas ideias só dividem a palavra.
