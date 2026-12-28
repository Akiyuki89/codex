> [!definicao]
>
> Uma **expressão regular** (*regex*) é um **molde de texto**: “cinco algarismos, um traço, três algarismos”. Com ele, o programa confere, encontra ou troca tudo o que tem **aquele formato**. Em Dart, a classe se chama **`RegExp`**.

> [!analogia] O molde vazado
>
> Para pintar “RESERVADO” nas caixas, usa-se um molde de plástico com os buracos das letras. A tinta só passa **onde o molde deixa**. Encoste-o na caixa: se o desenho encaixa nos buracos, combina. A expressão regular é esse molde, e os buracos aceitam “qualquer algarismo”, “qualquer letra”, “três vezes”.

```animacao
molde-vazado-fl
```

## Conferir um formato

```dart main.dart
final cep = RegExp(r'^\d{5}-?\d{3}$');

void main() {
  print(cep.hasMatch('01310-100'));
  print(cep.hasMatch('01310100'));
  print(cep.hasMatch('meu cep é 01310-100'));
}
```

```text
true
true
false
```

| Pedaço | Quer dizer |
| --- | --- |
| `^` | Começo do texto |
| `\d{5}` | Cinco algarismos |
| `-?` | Um traço, ou nenhum |
| `\d{3}` | Três algarismos |
| `$` | Fim do texto |

O **`r`** antes das aspas pede o texto **cru**. Sem ele, o Dart tentaria interpretar a barra e o cifrão.

## Achar e separar

Parênteses criam **grupos**, e um grupo pode ter nome:

```dart main.dart
final etiqueta = RegExp(r'(?<estante>[A-Z])-(?<numero>\d+)');

void main() {
  const texto = 'Mover B-12 para C-7 até sexta';

  final primeira = etiqueta.firstMatch(texto);
  print(primeira?.namedGroup('estante'));

  for (final achado in etiqueta.allMatches(texto)) {
    print('${achado[0]} fica na posição ${achado.namedGroup('numero')}');
  }
}
```

```text
B
B-12 fica na posição 12
C-7 fica na posição 7
```

- **`firstMatch`** devolve o primeiro, ou `null` se não houver. Daí o `?.`.
- **`allMatches`** devolve todos.
- **`achado[0]`** é o trecho inteiro.

## Trocar

```dart main.dart
void main() {
  print('123.456.789-09'.replaceAll(RegExp(r'\D'), ''));

  final aviso = 'Devolver em 2026-12-28'.replaceAllMapped(
    RegExp(r'(\d{4})-(\d{2})-(\d{2})'),
    (m) => '${m[3]}/${m[2]}/${m[1]}',
  );
  print(aviso);
}
```

```text
12345678909
Devolver em 28/12/2026
```

`\D`, maiúsculo, é o contrário de `\d`: tudo o que **não** é algarismo.

## O acento que some

```dart main.dart
void main() {
  print(RegExp(r'\w+').firstMatch('João')?[0]);
  print(RegExp(r'\p{L}+', unicode: true).firstMatch('João')?[0]);
}
```

```text
Jo
João
```

O `\w` só conhece as letras do inglês. Parou no `ã`. Para português, use **`\p{L}`**, “qualquer letra de qualquer idioma”, com `unicode: true`.

## O molde que trava a tela

Um molde com repetição **dentro** de repetição obriga o computador a testar combinações demais. Medimos `^(a+)+$` no nosso computador, contra uma fila de letras “a” terminada em “!”:

| Letras | Tempo |
| --- | --- |
| 20 | 60 ms |
| 24 | 949 ms |
| 26 | 3,8 s |
| 28 | 15 s |

Duas letras a mais, quatro vezes o tempo. Na tela, tudo fica parado durante a conta. Escrita sem o exagero, `^a+$` responde na hora.

> [!sim] Molde pequeno, com nome e teste
>
> Guarde em uma variável no alto do arquivo, com nome claro, e teste três textos bons e três ruins. Daqui a um mês, ninguém lembra o que `^\d{5}-?\d{3}$` queria dizer.

> [!nao] Validar e-mail com um molde gigante
>
> Os moldes famosos recusam endereços válidos. Confira se há um `@` no meio e **mande um e-mail** de confirmação. Só isso prova que ele existe.

> [!atencao] Às vezes, texto simples basta
>
> `contains`, `startsWith` e `split` resolvem metade dos casos, são mais rápidos e qualquer um lê. Expressão regular é para **formato**. Se você procura uma palavra exata, não precisa de molde.
