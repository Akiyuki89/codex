> [!definicao]
>
> O **tamanho do aplicativo** é medido de dois jeitos: o que a pessoa **baixa**, compactado, e o que fica **instalado** no aparelho. Os dois custam. O primeiro gasta a internet de quem instala. O segundo disputa espaço com as fotos, e perde.

> [!analogia] O alpinista e a escova de dentes
>
> Quem sobe montanha grande carrega tudo nas costas. Há alpinistas que **serram o cabo** da escova de dentes para poupar uns gramas. Mas nenhum começa por aí. Primeiro, esvaziam a mochila no chão e **pesam cada coisa**. Descobrem duas panelas, um livro de capa dura e três casacos. Só depois das panelas vale serrar a escova.

```animacao
mochila-na-balanca-fl
```

## Pesar a mochila certa

O pacote de debug é enorme, porque leva o necessário para o hot reload. O de release também engana: o arquivo que vai para a loja tem código para vários processadores, e cada aparelho recebe só o seu.

| Quero saber | Como |
| --- | --- |
| O que a pessoa vai baixar, no Android | `flutter build appbundle`, enviar e olhar **Tamanho do app** no Play Console |
| O que a pessoa vai baixar, no iPhone | `flutter build ipa --export-method development` e o relatório *App Thinning* do Xcode |
| **O que** está pesando | `flutter build appbundle --analyze-size --target-platform android-arm64` |

O último comando imprime um resumo e grava um arquivo `.json`. Abra-o no **DevTools**, na aba **App Size**: os retângulos são proporcionais ao peso. A mesma aba compara dois arquivos, e é assim que se descobre quem engordou o aplicativo desta versão.

## O que há dentro do código

Compilamos uma versão pequena do Sebinho em release, para Linux em um computador de 64 bits. Ela tem uma lista e uma tela com gráfico. Um celular dá outros números, mas a divisão ensina:

| Parte do código compilado | Tamanho | Fatia |
| --- | --- | --- |
| `package:flutter` | 1.264 KB | 36% |
| `package:material_ui` | 356 KB | 10% |
| Bibliotecas do Dart, textos e o resto | 1.693 KB | 48% |
| `package:fl_chart` | 117 KB | 3% |
| `package:material_color_utilities` | 72 KB | 2% |
| O nosso código | 3 KB | menos de 0,1% |

Duas lições. O **nosso código não pesa**: apertar nomes e juntar classes para "deixar menor" é serrar a escova. E **um pacote pesa mais que o nome dele**: sem o gráfico, o total caiu 246 KB, o dobro dos 117 da linha. O resto era código do Flutter que só ele usava.

## O que o compilador já corta

O Dart percorre o programa a partir do `main` e guarda só o que é alcançado. O nome disso é **tree shaking**: sacudir a árvore até caírem as folhas secas. Três efeitos:

**Os ícones.** A fonte de ícones do Material tem 1.645 KB. No nosso pacote, sobraram **2 KB**, com os desenhos usados. Isso só dá certo quando o ícone é conhecido na hora de compilar. Este código quebra a conta:

```dart icone_do_servidor.dart
import 'package:flutter/widgets.dart';

/// O número do desenho vem do servidor: o compilador não sabe qual é.
Widget iconeDaCategoria(int codigo) =>
    Icon(IconData(codigo, fontFamily: 'MaterialIcons'));
```

```text O que a compilação de release responde
This application cannot tree shake icons fonts.
It has non-constant instances of IconData.
```

A saída que a mensagem sugere, `--no-tree-shake-icons`, funciona e devolve os 1.645 KB. Melhor é uma tabela nossa, em que o servidor manda uma **palavra**:

```dart
import 'package:material_ui/material_ui.dart';

IconData iconeDaCategoria(String nome) => switch (nome) {
  'romance' => Icons.favorite_outline,
  'infantil' => Icons.child_care,
  'poesia' => Icons.edit_note,
  _ => Icons.menu_book, // categoria que esta versão não conhece
};
```

**O código de outras plataformas.** Escrito com `Platform`, o trecho que não é da plataforma some:

```dart
import 'dart:io';

String atalhoDeBusca() {
  if (Platform.isMacOS) return 'Command + F';
  if (Platform.isWindows) return 'Ctrl + F no Windows';
  return 'Ctrl + F';
}
```

Fizemos esse teste com um texto marcado em cada ramo. No programa compilado para Linux, o texto do Windows não existe.

**Os trechos de debug.** O que está dentro de `assert` e de `if (kDebugMode)` não vai para o release.

## O corte que quase ninguém liga

O programa compilado leva, para mostrar erros legíveis, os nomes de funções e arquivos. Dá para guardá-los fora dele:

```bash
flutter build appbundle --split-debug-info=simbolos/1.8.0
```

| Compilação | Código | Diferença |
| --- | --- | --- |
| Comum | 4.343 KB | |
| Com `--split-debug-info` | 3.524 KB | 19% a menos |
| Com ele e `--obfuscate` | 3.458 KB | 20% a menos |

Os nomes foram para um arquivo de 1.811 KB, na pasta indicada. **Guarde essa pasta** junto com a versão. Sem ela, um relatório de erro vira uma lista de endereços. Como ler com ela está em [Ofuscação do código](/conceitos/ofuscacao-do-codigo-no-flutter).

## Onde costumam estar as panelas

Em aplicativos de verdade, a lista de cortes quase sempre começa fora do código:

- **Figuras dentro do pacote.** Fotos em PNG viram WebP. Desenhos simples viram [SVG](/conceitos/svg-e-icones-proprios-no-flutter). O que não aparece na primeira tela pode vir da internet.
- **Fontes.** Cada peso é um arquivo. Leve o normal e o negrito, não os nove. Uma **fonte variável** traz todos os pesos em um arquivo só.
- **Recursos esquecidos.** Uma linha como `assets/` no `pubspec.yaml` leva tudo o que estiver naquela pasta, até o que ninguém usa mais.
- **Vídeos e sons.** Baixe quando a pessoa pedir.
- **Pacotes por uma função só.** Antes de instalar, veja se vinte linhas suas resolvem. Pacotes que trazem partes nativas pesam bem mais que os escritos só em Dart.

## Não deixar voltar

Emagrecer uma vez é a parte curta. O tamanho volta aos poucos, um pacote por mês. Anote o número em cada versão e ponha um limite que **avise** quando passar. É o assunto de [Orçamento de performance](/conceitos/orcamento-de-performance-no-flutter).

- [ ] Medi com `--analyze-size`, e não com o pacote de debug
- [ ] Olhei figuras e fontes antes do código
- [ ] Uso `--split-debug-info` e guardo a pasta de cada versão
- [ ] Nenhum `IconData` é montado com número que vem de fora
- [ ] Tirei do `pubspec.yaml` os pacotes e recursos sem uso
