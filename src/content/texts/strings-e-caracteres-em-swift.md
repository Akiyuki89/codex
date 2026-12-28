> [!definicao]
>
> **String** é um texto: uma sequência de caracteres entre aspas. **Character** é um só desses caracteres: aquilo que uma pessoa enxerga como **uma letra**, um símbolo ou um emoji.

> [!analogia] O colar de contas
>
> Um texto é um **colar**. As contas têm larguras diferentes: umas pequenas, outras feitas de três pedacinhos colados. Para achar a quinta conta, não adianta pegar a régua e medir cinco centímetros. Você precisa **correr o dedo pelo fio**, conta por conta. É por isso que o Swift não aceita “me dá a posição 5” como se fosse de graça.

```animacao
colar-de-contas-sw
```

## Montar

```swift main.swift
let nome = "Manjericão"
let dias = 2

print("Regar \(nome) em \(dias) dias")
print("Em horas: \(dias * 24)")
print("Ele disse \"regue\" e saiu.")

let bilhete = """
    Horta da varanda
      - \(nome)
      - Alecrim
    """
print(bilhete)
```

```text
Regar Manjericão em 2 dias
Em horas: 48
Ele disse "regue" e saiu.
Horta da varanda
  - Manjericão
  - Alecrim
```

O `\( )` se chama **interpolação**: abre um buraco no texto, faz a conta e põe o resultado. As três aspas permitem várias linhas. O recuo das aspas de fechamento diz quanto espaço cortar do começo de cada uma.

## Medir e perguntar

```swift main.swift
let nome = "Manjericão"

print(nome.count)
print(nome.isEmpty)
print(nome.hasPrefix("Man"))
print(nome.contains("ric"))
print(nome.uppercased())
print(nome.replacing("Man", with: "Lar"))
```

```text
10
false
true
true
MANJERICÃO
Larjericão
```

Nenhuma dessas ordens muda `nome`. Elas devolvem um texto **novo**.

## Uma letra pode ter muitos pedaços

```swift main.swift
let palavra = "pão"
let familia = "👩‍🌾"

print(palavra.count, palavra.utf8.count)
print(familia.count, familia.utf8.count, familia.unicodeScalars.count)
```

```text
3 4
1 11 3
```

O computador guarda texto em **bytes**, e o `ã` ocupa dois. A agricultora é um caractere para quem lê, feita de três códigos colados (mulher, uma cola invisível e feixe de trigo), que somam onze bytes. O `count` conta o que a **pessoa** vê. É por isso que o limite de 20 letras num campo se faz com `count`.

## Por que não existe `texto[0]`

```swift main.swift
let nome = "Alecrim"
print(nome[0])
```

```text
main.swift:2:7: error: 'subscript(_:)' is unavailable: cannot subscript String with an Int, use a String.Index instead.
1 | let nome = "Alecrim"
2 | print(nome[0])
  |       `- error: 'subscript(_:)' is unavailable: cannot subscript String with an Int, use a String.Index instead.
3 |

Swift.String.subscript:3:10: note: 'subscript(_:)' has been explicitly marked unavailable here
1 | struct String {
2 | @available(*, unavailable, message: "cannot subscript String with an Int, use a String.Index instead.")
3 |   public subscript(i: Int) -> Character { get }}
  |          `- note: 'subscript(_:)' has been explicitly marked unavailable here
4 |
```

Como as contas têm larguras diferentes, achar a posição 500 exige passar pelas 499 anteriores. O Swift esconde o acesso com número para você não fazer isso sem perceber. As saídas comuns:

```swift main.swift
let nome = "Alecrim"

print(nome.first ?? "?")
print(nome.prefix(3))
print(nome.suffix(2))

if let espaco = nome.firstIndex(of: "c") {
    print(nome[espaco...])
}

let terceira = nome.index(nome.startIndex, offsetBy: 2)
print(nome[terceira])
```

```text
A
Ale
im
crim
e
```

`firstIndex(of:)` devolve um **`String.Index`**, uma marca no fio do colar. Com ela você corta e lê. Na prática, `prefix`, `suffix`, `split` e [expressões regulares](/conceitos/expressoes-regulares-em-swift) resolvem quase tudo.

## Quebrar e juntar

```swift main.swift
let linha = "salsa, hortelã , coentro"

let plantas = linha.split(separator: ",").map { $0.trimmingPrefix(" ") }
print(plantas)
print(plantas.joined(separator: " + "))
```

```text
["salsa", "hortelã ", "coentro"]
salsa + hortelã  + coentro
```

Repare no `hortelã` com um espaço sobrando no **fim**: o `trimmingPrefix` só limpa o começo. Para os dois lados, a Foundation tem `trimmingCharacters`:

```swift main.swift
import Foundation

let linha = "salsa, hortelã , coentro"
let plantas = linha.split(separator: ",").map { $0.trimmingCharacters(in: .whitespaces) }
print(plantas)
print("HORTELÃ".localizedStandardContains("hortela"))
```

```text
["salsa", "hortelã", "coentro"]
true
```

A última linha é a busca que as pessoas esperam: ela ignora maiúsculas **e acentos**.

> [!sim] Use localizedStandardContains em toda busca digitada
>
> Ninguém procura “Manjericão” com til e maiúscula. Com `contains`, a planta existe e a busca não acha.

> [!atencao] Iguais na tela, diferentes nos bytes
>
> O `é` pode ser um código só ou um `e` seguido de um acento solto. Outras linguagens consideram os dois diferentes. O Swift compara o que a pessoa vê, e `==` responde que são iguais. Se você salvar um texto e um servidor escrito em outra linguagem comparar os bytes, os dois podem discordar.
