> [!definicao]
>
> Quando o tema muda, o `MaterialApp` não troca as cores de um golpe. Ele passa por **tons intermediários** durante um tempo curto. O nome do widget por trás disso é **`AnimatedTheme`**, e ele já está ligado.

> [!analogia] A luz da sala que baixa aos poucos
>
> No cinema, a luz não apaga de repente: vai baixando, e a vista **acompanha**. Em cada instante a sala inteira está no mesmo nível, das paredes às poltronas. Imagine uma única lâmpada que não obedecesse ao controle: ela ficaria acesa até o fim e apagaria com um estalo. No aplicativo, essa lâmpada é a cor escrita na mão.

```animacao
luz-que-baixa-fl
```

## O que acontece em 200 ms

Mudamos do claro para o escuro e anotamos a cor do fundo a cada 50 milésimos:

```text
  0 ms  #F4FBF8
 50 ms  #BBC2BF
100 ms  #818886
150 ms  #484F4C
200 ms  #0E1513
```

Cada linha dessas é um tema **completo**, com todas as cores misturadas naquela proporção. Quem faz a mistura é a função `lerp`, de “interpolação linear”: o ponto a tantos por cento do caminho entre dois valores.

## O preço

Todo widget que usa `Theme.of(context)` [se reconstrói](/conceitos/quando-o-flutter-reconstroi) a cada tom. Em 60 quadros por segundo, são uns doze seguidos. Para uma troca que a pessoa faz uma vez por mês, está ótimo.

Se engasgar, a culpa costuma ser de um `build` caro que já estava lá e que só agora roda doze vezes seguidas. Meça em [modo profile](/conceitos/modo-profile-e-aparelho-fraco-no-flutter).

## Ajustar ou desligar

```dart
MaterialApp(
  theme: claro,
  darkTheme: escuro,
  themeAnimationStyle: const AnimationStyle(
    duration: Duration(milliseconds: 400),
    curve: Curves.easeInOut,
  ),
)
```

Para trocar de uma vez, `themeAnimationStyle: AnimationStyle.noAnimation`. No mesmo teste, foi uma reconstrução em vez de uma dúzia. É a escolha certa para quem pediu **menos movimento** nos ajustes do aparelho.

## As suas cores na passagem

Uma [extensão de tema](/conceitos/extensoes-de-tema-e-tokens-de-design-no-flutter) entra na mistura, pelo método `lerp` dela. Um atalho comum estraga tudo:

```dart
@override
CoresDeSituacao lerp(CoresDeSituacao? outro, double t) => this;
```

Compila e parece funcionar. Mas, durante a passagem, a cor fica parada no valor antigo e salta no fim, enquanto o resto desliza. É a lâmpada fora do controle.

O mesmo salto acontece com:

- cor escolhida por `brightness == Brightness.dark ? a : b`, que só tem dois valores;
- figura em PNG trocada pelo brilho;
- cor escrita na mão, que nem muda.

Para as duas primeiras, em 200 milésimos quase ninguém nota. Se notar, um `AnimatedSwitcher` em volta da figura suaviza.

## Só um pedaço da tela

O `AnimatedTheme` serve sozinho, para mudar as cores de uma área. A tela do livro assume a cor da capa quando ela carrega:

```dart
import 'package:material_ui/material_ui.dart';

class TelaDoLivro extends StatelessWidget {
  const TelaDoLivro({super.key, required this.coresDaCapa, required this.child});

  final ColorScheme? coresDaCapa;
  final Widget child;

  @override
  Widget build(BuildContext context) {
    return AnimatedTheme(
      data: Theme.of(context).copyWith(colorScheme: coresDaCapa),
      duration: const Duration(milliseconds: 300),
      child: child,
    );
  }
}
```

Enquanto `coresDaCapa` é `null`, o `copyWith` mantém as do aplicativo. Quando chegam, a tela desliza para elas. O jeito de obtê-las está em [cores dinâmicas](/conceitos/cores-dinamicas-no-flutter).

> [!sim] Deixe os 200 ms
>
> É tempo de os olhos acompanharem, e não de esperarem. Aumente só se a mudança de cor for parte do espetáculo, como na capa.

> [!nao] Círculo que cresce a partir do botão
>
> O efeito de o tema novo “se espalhar” pede uma foto da tela antiga recortada por cima da nova. É bonito, dá trabalho e ocupa memória. Faça primeiro tudo o que a pessoa usa todo dia.

> [!atencao] Em teste, espere a troca acabar
>
> Mudou o tema em um `testWidgets` e conferiu a cor logo depois do `pump`? Vem a **antiga**. Use `pumpAndSettle()`, que avança até não haver mais animação. É também o motivo de uma foto de tela sair com um tom que não existe em tema nenhum.
