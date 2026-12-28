> [!definicao]
>
> **Convenção** é o combinado sobre nomes e aparência do código. **Análise** é uma leitura automática que acha enganos **sem rodar** o programa. No Dart, as duas coisas vêm prontas: `dart format`, `dart analyze` e `dart fix`.

> [!analogia] O revisor do jornal
>
> O repórter entrega o texto correndo. O revisor acerta a pontuação, marca a frase estranha e avisa que um nome aparece escrito de dois jeitos. Ele não muda a notícia. Graças a ele, o jornal inteiro parece escrito por **uma pessoa só**, e o leitor presta atenção no assunto.

```animacao
revisor-do-jornal-fl
```

## Os nomes

| O quê | Jeito | Exemplo |
| --- | --- | --- |
| Classe, enum, tipo | `UpperCamelCase` | `LivroRaro` |
| Variável, função, parâmetro | `lowerCamelCase` | `diasDeAtraso` |
| Constante | `lowerCamelCase` também | `const prazoPadrao = 14;` |
| Arquivo e pasta | `minusculas_com_sublinhado` | `livro_raro.dart` |
| Só para dentro do arquivo | Começa com `_` | `_calcularMulta` |

O sublinhado do começo não é enfeite. Em Dart ele **esconde** o nome de outros arquivos. A regra está em [bibliotecas e visibilidade](/conceitos/bibliotecas-imports-e-visibilidade-em-dart).

## dart format: a aparência

```bash
dart format .
```

Ele acerta recuos, quebras e espaços do projeto inteiro. Não há dezenas de opções para discutir: o Dart tem **um** estilo oficial. No editor, ligue “formatar ao salvar” e esqueça o assunto.

## dart analyze: os enganos

Um arquivo que roda, e mesmo assim tem problemas:

```dart lib/emprestimo.dart
import 'dart:math';

class livro_antigo {
  String Titulo = '';
}

void emprestar(String nome) {
  var dias = 14;
  if (nome == null) print('sem nome');
}
```

```text dart analyze
warning - emprestimo.dart:1:8 - Unused import: 'dart:math'. Try removing the import directive. - unused_import
warning - emprestimo.dart:8:7 - The value of the local variable 'dias' isn't used. Try removing the variable or using it. - unused_local_variable
warning - emprestimo.dart:9:12 - The operand can't be 'null', so the condition is always 'false'. Try removing the condition, an enclosing condition, or the whole conditional statement. - unnecessary_null_comparison
warning - emprestimo.dart:9:21 - Dead code. Try removing the code, or fixing the code before it so that it can be reached. - dead_code
info - emprestimo.dart:3:7 - The type name 'livro_antigo' isn't an UpperCamelCase identifier. Try changing the name to follow the UpperCamelCase style. - camel_case_types
info - emprestimo.dart:4:10 - The variable name 'Titulo' isn't a lowerCamelCase identifier. Try changing the name to follow the lowerCamelCase style. - non_constant_identifier_names
```

São três gravidades:

- **`error`**: não compila.
- **`warning`**: quase certamente está errado. Aqui, uma conferência que nunca dá verdadeiro.
- **`info`**: funciona, mas foge do combinado.

No projeto Flutter, `flutter analyze` faz o mesmo trabalho. Repare que uma linha só, a do `if`, gerou dois avisos: a pergunta inútil e o código que nunca roda.

## dart fix: conserte por mim

```bash
dart fix --dry-run   # só mostra o que faria
dart fix --apply     # faz
```

No nosso arquivo, ele se ofereceu para resolver **dois** dos avisos: o import sobrando e a comparação inútil. Os nomes ficaram, porque renomear mexe em outros lugares. Para isso, use “Rename” no editor.

## Ligar e desligar regras

Cada regra se chama *lint*. O projeto já nasce com um conjunto recomendado. Os ajustes ficam na raiz:

```yaml analysis_options.yaml
include: package:flutter_lints/flutter.yaml

linter:
  rules:
    prefer_single_quotes: true
    avoid_print: false
```

Uma exceção, em um lugar só, é um comentário na linha de cima: `// ignore: avoid_print`. Escreva ao lado **por que** ela existe.

> [!sim] Zero avisos, sempre
>
> Com 200 avisos na lista, ninguém nota o 201º, que era o importante. Resolva ou desligue a regra, mas não conviva com a lista cheia. Peça ao [servidor de testes](/conceitos/cobertura-e-testes-no-ci-no-flutter) que recuse código com aviso novo.

> [!nao] Discutir estilo na revisão
>
> Se a dúvida é espaço ou quebra de linha, a resposta é “rode o format”. Guarde a conversa para o que o programa faz.

> [!atencao] Subiu de versão? dart migrate
>
> Desde o Dart 3.14 há um comando que sobe a versão mínima do Dart do projeto, uma de cada vez, já corrigindo o que mudou no caminho. `dart migrate --dry-run` mostra o plano. Ele pede que o projeto já esteja no Dart 3.
