> [!definicao]
>
> Em um optional, **`map`** transforma o valor de dentro e **mantém a caixa**. **`flatMap`** faz o mesmo quando a transformação **já devolve uma caixa**, para não sobrar uma dentro da outra.

> [!analogia] Embrulho dentro do embrulho
>
> Você dá um livro embrulhado para alguém escrever uma dedicatória. A pessoa abre, escreve e **embrulha de novo**: é o `map`. Agora imagine que ela devolve o livro já num envelope próprio. Se você ainda embrulhar o envelope, quem recebe abre um papel e acha outro. O `flatMap` é dizer: “se já veio embrulhado, **não embrulhe outra vez**”.

```animacao
embrulho-dentro-sw
```

## map

```swift main.swift
let ml: Int? = 250
let nada: Int? = nil

let texto = ml.map { "\($0) ml" }
print(texto ?? "sem rega")
print(nada.map { "\($0) ml" } ?? "sem rega")
```

```text
250 ml
sem rega
```

`ml` é `Int?`, e o `map` devolveu `String?`. Com a caixa vazia, o bloco nem rodou.

O mesmo com `if let` pede uma variável de apoio e quatro linhas. O `map` ganha quando a transformação é curta e o resultado vai direto para algum lugar.

## Por que existe o flatMap

Converter texto em número pode falhar, então já devolve uma caixa. Com `map`, sobra uma dentro da outra:

```swift main.swift
let digitado: String? = "250"

let dupla = digitado.map { Int($0) }
let certa = digitado.flatMap { Int($0) }

print(type(of: dupla))
print(type(of: certa))
print(certa ?? 0)
```

```text
Optional<Optional<Int>>
Optional<Int>
250
```

`Optional<Optional<Int>>` é “talvez haja um talvez”. Quase nunca é o que se quer. O `flatMap` **achata** as duas em uma.

A regra cabe em uma linha: a transformação devolve valor comum, `map`; devolve optional, `flatMap`.

## Em listas: compactMap

Parente próximo, para uma lista inteira:

```swift main.swift
let digitados = ["200", "abc", "350", ""]

print(digitados.map { Int($0) })
print(digitados.compactMap { Int($0) })
```

```text
[Optional(200), nil, Optional(350), nil]
[200, 350]
```

O `compactMap` abre cada caixa, joga fora as vazias e entrega `[Int]`. Repare que ele descartou `"abc"` **sem avisar**. Se a pessoa precisa saber que digitou errado, percorra com um `for`.

Em uma lista, `flatMap` quer dizer outra coisa: junta listas de dentro de listas. Está em [map, filter e reduce](/conceitos/map-filter-e-reduce-em-swift).

## Um caso de verdade

```swift main.swift
import Foundation

struct Rega {
    var diaTexto: String?
}

let leitura = Date.ISO8601FormatStyle(timeZone: .current).year().month().day()

func diaDaSemana(_ rega: Rega) -> String {
    rega.diaTexto
        .flatMap { try? leitura.parse($0) }
        .map { $0.formatted(.dateTime.weekday(.wide).locale(Locale(identifier: "pt_BR"))) }
        ?? "dia desconhecido"
}

print(diaDaSemana(Rega(diaTexto: "2026-05-10")))
print(diaDaSemana(Rega(diaTexto: "ontem")))
print(diaDaSemana(Rega(diaTexto: nil)))
```

```text
domingo
dia desconhecido
dia desconhecido
```

Texto que pode faltar, data que pode ser inválida e, no fim, um reserva. A falta em qualquer ponto cai no mesmo lugar.

O `timeZone: .current` está ali por causa de um tropeço real. Na primeira versão deste exemplo, sem ele, a leitura assumiu a hora de Londres, e o domingo saiu como **sábado**. É o assunto de [datas e fusos](/conceitos/datas-e-fusos-horarios-em-swift).

## map, `?.` ou `if let`

| Situação | Use |
| --- | --- |
| Ler uma propriedade ou chamar um método do valor | `valor?.nome` |
| Passar o valor **para** uma função ou construtor | `valor.map(Tela.init)` |
| A transformação pode falhar | `flatMap` |
| Fazer algo, sem produzir resultado | `if let` |

> [!nao] Não use map só para executar algo
>
> `rega.map { salvar($0) }` funciona e confunde: quem lê espera um resultado. Para uma ação, `if let rega { salvar(rega) }`.

> [!atencao] Caixa dupla aparece em dicionário
>
> Um `[String: Int?]` devolve `Int??` ao ser lido: a caixa de fora diz se a **chave existe**, e a de dentro, se há **valor**. Pior: escrever `dicionario["a"] = nil` **apaga a chave**, e não guarda um `nil`. Se você precisa das duas informações, use um enum com nomes claros.
