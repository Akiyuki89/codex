> [!definicao]
>
> Texto, em Dart, é uma **`String`**: uma sequência de caracteres entre aspas. **Interpolação** é encaixar um valor no meio dela com o sinal **`$`**.

> [!analogia] O letreiro do ônibus
>
> O letreiro tem uma parte fixa, “Linha … para …”, e **buracos** que o motorista preenche: 302, Centro. Ele não pinta um letreiro novo a cada viagem. Muda o valor, e a frase sai completa. O `$` é o buraco.

```animacao
letreiro-do-onibus-fl
```

## Encaixar valores

```dart main.dart
void main() {
  final titulo = 'Vidas Secas';
  final dias = 9;

  print('Você está com $titulo há $dias dias.');
  print('Faltam ${14 - dias} dias.');
  print('Título em destaque: ${titulo.toUpperCase()}');
}
```

```text
Você está com Vidas Secas há 9 dias.
Faltam 5 dias.
Título em destaque: VIDAS SECAS
```

- Só um nome? **`$titulo`** basta.
- Conta, ponto ou chamada? Use as chaves: **`${14 - dias}`**.

Esquecer as chaves é o deslize clássico. `'$titulo.length'` escreve o título e, colado, a palavra `.length`.

Precisa do próprio cifrão, como em “R$”? Ponha uma barra antes, `'R\$ 10'`, ou um **`r`** antes das aspas, que desliga tudo: `r'R$ 10'`.

## Aspas e várias linhas

```dart main.dart
void main() {
  final autora = "Marca d'água";
  final aviso = '''
Sebinho informa:
  devolva até sexta.''';
  final longo = 'Textos vizinhos '
      'viram um só.';

  print(autora);
  print(aviso);
  print(longo);
}
```

```text
Marca d'água
Sebinho informa:
  devolva até sexta.
Textos vizinhos viram um só.
```

Tanto faz usar `'` ou `"`. O costume no Dart é a simples. A dupla ajuda quando há apóstrofo no meio.

## Mexer no texto

```dart main.dart
void main() {
  final digitado = '  dom casmurro ';
  final limpo = digitado.trim();

  print('[$limpo]');
  print(limpo.contains('casmurro'));
  print(limpo.split(' '));
  print(limpo.replaceAll('dom', 'Dom'));
  print('7'.padLeft(3, '0'));
  print('[$digitado]');
}
```

```text
[dom casmurro]
true
[dom, casmurro]
Dom casmurro
007
[  dom casmurro ]
```

Olhe a última linha: o original **continua com os espaços**. Um texto não se altera. Cada método devolve **outro**, e quem não guarda o resultado perde o trabalho. `digitado.trim();`, sozinho em uma linha, não serve para nada.

Para montar um texto enorme em uma repetição, use o **`StringBuffer`**. Ele junta os pedaços e cria o texto uma vez, no fim:

```dart main.dart
void main() {
  final recibo = StringBuffer('Empréstimos:');
  for (final livro in ['Iracema', 'Helena']) {
    recibo.write('\n- $livro');
  }
  print(recibo.toString());
}
```

```text
Empréstimos:
- Iracema
- Helena
```

## Quantas letras tem um emoji?

```dart main.dart
import 'package:characters/characters.dart';

void main() {
  const familia = '👩‍👩‍👧';
  print(familia.length);
  print(familia.characters.length);
}
```

```text
8
1
```

`length` conta os **pedaços internos** que o computador usa, chamados *code units*. Aquela família é feita de três pessoas coladas. O pacote **`characters`**, que o Flutter já traz, conta o que **a pessoa enxerga**.

Isso importa ao cortar um texto. `apelido.substring(0, 1)` em um apelido que começa com emoji pega **meio** emoji, e a tela mostra um sinal de erro no lugar. Use `apelido.characters.first`.

> [!sim] Limpe o que vem do teclado
>
> Antes de comparar ou guardar, `trim()`. Metade dos “não acho o livro” é um espaço no fim.

> [!nao] Juntar com +
>
> `'Faltam ' + dias.toString() + ' dias'` funciona e cansa a vista. A interpolação já converte números sozinha.

> [!atencao] Dois “ã” que não são iguais
>
> A letra pode vir inteira ou como `a` mais um til solto, o que acontece em textos copiados de outros programas. Na tela são idênticas, e `==` diz que são diferentes. No nosso teste, um “João” tinha 4 pedaços, e o outro, 5. Se uma busca por acento falha sem motivo, desconfie disso.
