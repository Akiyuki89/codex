> [!definicao]
>
> Uma **expressão regular**, ou *regex*, é um **desenho do formato** de um texto: “dois algarismos, uma barra, dois algarismos”. O Swift percorre o texto e devolve os pedaços que se encaixam no desenho.

> [!analogia] A peneira
>
> Você tem um balde com terra, pedra e semente. Procurar semente com o dedo demora. Uma **peneira com a malha certa** separa tudo num balanço. Malha larga demais deixa passar pedra. Malha fina demais segura a semente junto. Escrever uma regex é **escolher a malha**.

```animacao
peneira-sw
```

## Achar um pedaço

```swift main.swift
let nota = "Reguei o alecrim em 14/03 com 250 ml e a salsa em 15/03 com 180 ml."

if let achado = nota.firstMatch(of: /\d+ ml/) {
    print(achado.output)
}

for parte in nota.matches(of: /\d\d\/\d\d/) {
    print(parte.output)
}
```

```text
250 ml
14/03
15/03
```

O desenho vai entre barras. As peças do dia a dia:

| Peça | Casa com |
| --- | --- |
| `\d` | Um algarismo |
| `\w` | Uma letra, algarismo ou sublinhado |
| `\s` | Um espaço, incluindo quebra de linha |
| `.` | Qualquer caractere |
| `+`, `*`, `?` | Um ou mais; zero ou mais; zero ou um |
| `{2}` | Exatamente dois |
| `[abc]` | Um destes |
| `^` e `$` | Começo e fim |

Como a barra marca o fim do desenho, a barra **da data** precisa de um escape: `\/`.

## Grupos com nome

Parênteses separam um pedaço. Com `?<nome>`, ele vira um campo do resultado:

```swift main.swift
let linha = "alecrim: 250 ml"

if let achado = linha.wholeMatch(of: /(?<planta>\w+): (?<quantidade>\d+) ml/) {
    print(achado.planta)
    print(Int(achado.quantidade)! * 2)
}

print("alecrim: muita água".wholeMatch(of: /(?<planta>\w+): (?<quantidade>\d+) ml/) == nil)
```

```text
alecrim
500
true
```

`wholeMatch` exige que o texto **inteiro** siga o desenho. É o certo para validar o que a pessoa digitou. O `firstMatch` aceita sujeira em volta.

Os nomes são conferidos pelo compilador. Escrever `achado.plnta` é erro de compilação, e não um `nil` no meio da noite. Uma barra ou um parêntese faltando na regex também:

```swift main.swift
let padrao = /(\d+ ml/
```

```text
main.swift:1:22: error: cannot parse regular expression: expected ')'
1 | let padrao = /(\d+ ml/
  |                      `- error: cannot parse regular expression: expected ')'
2 |
```

## Trocar

```swift main.swift
let nota = "regar 250 ml, depois 80 ml"

let emLitros = nota.replacing(/(\d+) ml/) { achado in
    "\(Double(achado.1)! / 1000) L"
}
print(emLitros)
```

```text
regar 0.25 L, depois 0.08 L
```

O trecho entre chaves recebe cada achado e devolve o texto novo.

## Em palavras: RegexBuilder

Uma regex comprida fica ilegível. O módulo `RegexBuilder` escreve a mesma coisa em partes, e já converte os valores:

```swift main.swift
import RegexBuilder

let rega = Regex {
    Capture { OneOrMore(.word) }
    ": "
    TryCapture { OneOrMore(.digit) } transform: { Int($0) }
    " ml"
}

if let achado = "alecrim: 250 ml".wholeMatch(of: rega) {
    let (_, planta, quantidade) = achado.output
    print(planta, quantidade + 50)
}
```

```text
alecrim 300
```

`quantidade` já chega como `Int`. As duas formas podem ser misturadas: dá para pôr um `/\d+/` dentro do `Regex { }`. O mecanismo por trás desse bloco é o [result builder](/conceitos/result-builders-em-swift), o mesmo do SwiftUI.

> [!sim] Use para formato, não para significado
>
> “Dois algarismos, barra, dois algarismos” é formato. Se `31/02` existe é outra pergunta, e quem responde é o [calendário](/conceitos/datas-e-fusos-horarios-em-swift).

> [!nao] Não valide e-mail com uma regex gigante
>
> As regras de verdade são enormes, e a que você copiar vai recusar endereço bom. Confira se há um `@` com algo dos dois lados e mande uma mensagem de confirmação.

> [!atencao] Repetição dentro de repetição trava
>
> Um desenho como `(a+)+b`, diante de um texto comprido que quase casa, faz a busca tentar combinações sem fim. Numa tela, isso é o aplicativo congelado. Se o texto vem de fora, limite o tamanho antes e desconfie de `+` e `*` aninhados.
