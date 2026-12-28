> [!definicao]
>
> Os **tipos básicos** são as peças menores: números inteiros, números com casas decimais, textos e **verdadeiro ou falso**. **Converter** é fabricar um valor de outro tipo a partir do que você tem.

> [!analogia] O adaptador de tomada
>
> A tomada da parede e o plugue do aparelho são os dois de energia, e mesmo assim não se encaixam. Forçar estraga. Você usa um **adaptador**, de propósito, e sabe que ele está ali. O Swift é a tomada que não aceita gambiarra: para juntar um `Int` e um `Double`, o adaptador precisa **aparecer no código**.

```animacao
adaptador-de-tomada-sw
```

## A prateleira

| Tipo | Guarda | Exemplo |
| --- | --- | --- |
| `Int` | Número inteiro, enorme | `30` |
| `Double` | Número com casas decimais | `12.5` |
| `Bool` | `true` ou `false` | `true` |
| `String` | Texto | `"Alecrim"` |
| `Character` | Um caractere só | `"A"` |
| `Float` | Decimal menor, menos preciso | `Float(12.5)` |
| `Int8`, `UInt8`, `Int32` | Inteiros com tamanho escolhido | Para arquivos e rede |

O decimal usa **ponto**. O sublinhado separa os milhares e é ignorado: `1_000_000`.

Na dúvida: `Int` para contar, `Double` para medir, [Decimal](/conceitos/numeros-dinheiro-e-decimal-em-swift) para dinheiro.

## Contas

```swift main.swift
print(7 + 2)
print(7 / 2)
print(7 % 2)
print(7.0 / 2)
print(Int.max)
```

```text
9
3
1
3.5
9223372036854775807
```

A segunda linha surpreende: dois inteiros dão um **inteiro**, e a metade some. O `%` é o **resto** da divisão. A última linha é o maior `Int` que existe em um iPhone atual: 19 algarismos.

## Juntar tipos diferentes

```swift main.swift
let copos = 3
let litrosPorCopo = 0.2
let total = copos * litrosPorCopo
```

```text
main.swift:3:19: error: binary operator '*' cannot be applied to operands of type 'Int' and 'Double'
1 | let copos = 3
2 | let litrosPorCopo = 0.2
3 | let total = copos * litrosPorCopo
  |                   |- error: binary operator '*' cannot be applied to operands of type 'Int' and 'Double'
  |                   `- note: overloads for '*' exist with these partially matching parameter lists: (Double, Double), (Duration, Double), (Int, Int)
4 |
```

A mensagem é longa e diz uma coisa só: não há multiplicação entre `Int` e `Double`. Ponha o adaptador:

```swift main.swift
let copos = 3
let litrosPorCopo = 0.2
let total = Double(copos) * litrosPorCopo

print(total)
print(Int(12.9), Int((12.9).rounded()), Int(-12.9))
```

```text
0.6000000000000001
12 13 -12
```

Dois detalhes escondidos aí:

- `Int(12.9)` **corta**, não arredonda. Para arredondar, chame `rounded()` antes.
- O total saiu com um rabo de casas. Não é defeito do Swift: `Double` guarda aproximações. A explicação está em [números, dinheiro e Decimal](/conceitos/numeros-dinheiro-e-decimal-em-swift).

## De texto para número

Tudo o que a pessoa digita chega como texto, e pessoas digitam qualquer coisa:

```swift main.swift
print(Int("30") as Any)
print(Int("trinta") as Any)
print(Int(" 30") as Any)
print(Double("12.5") as Any)
print(Double("12,5") as Any)
print(Int("trinta") ?? 0)
```

```text
Optional(30)
nil
nil
Optional(12.5)
nil
0
```

O resultado vem embrulhado em `Optional`, porque a conversão **pode falhar**. O `nil` é a falha. Espaço na frente e vírgula no lugar do ponto já bastam. O `?? 0` escolhe um valor reserva. O assunto continua em [conversões que podem falhar](/conceitos/conversoes-que-podem-falhar-em-swift).

Para o caminho contrário, `String(30)` ou `"\(30)"`. Esse nunca falha.

## Quando não cabe

`Int8` guarda de -128 a 127. Veja o que acontece com 128:

```swift main.swift
let vasos: Int8 = 127
let mais = vasos + Int8(CommandLine.arguments.count)
print(mais)
```

```text Trecho do relatório da queda
*** Swift runtime failure: arithmetic overflow ***
1  main + 426 at main.swift:2:18
```

O programa **para**, na linha 2, por estouro (*overflow*). (O `CommandLine.arguments.count` vale 1 aqui, e só está ali para o compilador não perceber a conta antes da hora.) Em C, o resultado seria -128, em silêncio. O Swift prefere cair a seguir com um número mentiroso.

Quando dar a volta for mesmo o que você quer, como em contas de embaralhar dados, há operadores próprios: `&+`, `&-` e `&*`.

> [!sim] Fique no Int
>
> Use `Int` mesmo para números pequenos. Trocar por `Int8` para “economizar” obriga a converter o tempo todo e quase nunca muda algo que se perceba.

> [!nao] Não compare decimais com ==
>
> `0.1 + 0.2 == 0.3` é falso. Compare a distância: `abs(a - b) < 0.0001`.

> [!atencao] Bool não é número
>
> Em algumas linguagens, zero vale falso e qualquer outra coisa vale verdadeiro. Aqui, `if copos` não compila quando `copos` é `Int`. Você escreve `if copos > 0`. Parece birra, e elimina uma família inteira de enganos, como o famoso `if x = 5`.
