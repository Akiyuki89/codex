> [!definicao]
>
> Um **token de design** é uma decisão visual com **nome**: “folga média”, “cor de atrasado”. A tela usa o nome, e o valor mora em um lugar só. **`ThemeExtension`** é a forma de guardar os seus tokens **dentro** do `ThemeData`, junto com os do Material.

> [!analogia] As linhas do mapa do metrô
>
> No metrô ninguém diz “siga o traço de cor `#D7263D`”. Diz “pegue a **linha Vermelha**”. O nome está no mapa, nas placas e na voz do alto-falante. Se um dia o tom mudar, trocam a tinta, e as instruções de todo mundo continuam certas. No mapa noturno, o traço é mais claro, e o nome é o mesmo.

```animacao
mapa-do-metro-fl
```

## O problema

O Sebinho tem três situações: na estante, emprestado, atrasado. O `ColorScheme` não tem “atrasado”. Sem lugar para guardar, a cor vai parar em sete telas, com três tons de vermelho.

## Uma extensão

```dart situacoes.dart
import 'package:material_ui/material_ui.dart';

@immutable
class CoresDeSituacao extends ThemeExtension<CoresDeSituacao> {
  const CoresDeSituacao({required this.naEstante, required this.atrasado});

  final Color naEstante;
  final Color atrasado;

  static const claro = CoresDeSituacao(
    naEstante: Color(0xFF1B6E33),
    atrasado: Color(0xFFB3261E),
  );
  static const escuro = CoresDeSituacao(
    naEstante: Color(0xFF8BD89B),
    atrasado: Color(0xFFFFB4AB),
  );

  @override
  CoresDeSituacao copyWith({Color? naEstante, Color? atrasado}) =>
      CoresDeSituacao(
        naEstante: naEstante ?? this.naEstante,
        atrasado: atrasado ?? this.atrasado,
      );

  @override
  CoresDeSituacao lerp(CoresDeSituacao? outro, double t) {
    if (outro == null) return this;
    return CoresDeSituacao(
      naEstante: Color.lerp(naEstante, outro.naEstante, t)!,
      atrasado: Color.lerp(atrasado, outro.atrasado, t)!,
    );
  }
}

extension SituacaoNoContexto on BuildContext {
  CoresDeSituacao get situacao => Theme.of(this).extension<CoresDeSituacao>()!;
}
```

Os dois métodos são obrigatórios:

- **`copyWith`** devolve uma cópia com uma parte trocada.
- **`lerp`** devolve o meio do caminho entre dois. O `t` vai de 0 a 1. É o que permite a [passagem suave](/conceitos/animacoes-de-tema-no-flutter) do claro para o escuro.

No tema e na tela:

```dart uso.dart
import 'package:material_ui/material_ui.dart';

import 'situacoes.dart';

final claro = ThemeData(extensions: const [CoresDeSituacao.claro]);
final escuro = ThemeData(
  brightness: Brightness.dark,
  extensions: const [CoresDeSituacao.escuro],
);

class Aviso extends StatelessWidget {
  const Aviso({super.key});

  @override
  Widget build(BuildContext context) {
    return Text('Atrasado', style: TextStyle(color: context.situacao.atrasado));
  }
}
```

A tela diz `context.situacao.atrasado`. Não sabe o valor, nem se está escuro.

## O que é token e o que é constante

| Muda com o tema? | Onde fica |
| --- | --- |
| Sim: cores próprias, sombras | `ThemeExtension` |
| Sim, e o Material já tem | `ColorScheme`, `TextTheme`. Não repita |
| Não: folgas, cantos, durações | Uma classe de constantes |

```dart
abstract final class Folga {
  static const double pequena = 8;
  static const double media = 16;
  static const double grande = 24;
}
```

`EdgeInsets.all(Folga.media)` continua podendo ser [`const`](/conceitos/const-e-widgets-que-nao-mudam-no-flutter). Se a folga viesse do contexto, não poderia.

## Nome pelo uso

| Ruim | Bom | Por quê |
| --- | --- | --- |
| `vermelho` | `atrasado` | Vermelho pode virar laranja |
| `cinza2` | `textoDeApoio` | Ninguém sabe quando usar o 2 |
| `espaco13` | `folgaDoCartao` | O 13 vai mudar, e o nome vai mentir |

Times maiores usam duas camadas. A primeira é a **paleta** (`verde40`), que só o tema conhece. A segunda são os tokens **de uso** (`naEstante`), que apontam para ela, e só estes aparecem nas telas.

## Vindo da ferramenta de desenho

Ferramentas de design exportam os tokens em **JSON**. Um pequeno programa em Dart lê o arquivo e escreve o `.dart`. Assim, a cor muda no desenho e chega ao código sem ninguém copiar número. Vale a pena quando o time de design existe e muda valores com frequência. Para uma pessoa só, a classe à mão basta.

## Quando falha

`extension<T>()` devolve **`null`** se o tema daquele ponto não a tem. Com o `!`:

```text
Null check operator used on a null value
```

Causas comuns: esqueceram a extensão no `darkTheme`, ou alguém abriu um `Theme(data: ThemeData(...))` novo no meio da árvore, em vez de `Theme.of(context).copyWith(...)`. Em testes, o widget foi montado sem o tema do aplicativo.

> [!sim] Junte tudo em uma função temaDoSebinho
>
> Ela recebe o brilho e devolve o `ThemeData` com cores, letras, componentes e extensões. O aplicativo, as prévias e os testes usam a mesma, e ninguém esquece uma parte.

> [!nao] Um token para cada caso
>
> Cem nomes, e ninguém acha o certo, então criam o centésimo primeiro. Só vira token o que se repete **e** tem um sentido. O resto é um número naquela tela.

> [!atencao] lerp não serve só para cor
>
> Números misturam com `lerpDouble`, folgas com `EdgeInsets.lerp`, estilos com `TextStyle.lerp`. Para o que não tem meio do caminho, como uma figura, devolva um dos dois: `t < 0.5 ? this.logo : outro.logo`.
