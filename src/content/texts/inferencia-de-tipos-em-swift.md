> [!definicao]
>
> **Tipo** é a espécie do valor: número inteiro, texto, planta. **Inferência** é o compilador **descobrir o tipo sozinho**, olhando o que você pôs do lado direito do `=`.

> [!analogia] A fruta no caixa
>
> Você põe um cacho de bananas na esteira do mercado. A pessoa do caixa não pergunta o que é: ela **olha** e registra banana. Mas se você entregar um saco **vazio** e fechado, ela precisa perguntar: “era para ser o quê?”. O compilador faz igual. Ele deduz do que vê, e pergunta quando não há o que ver.

```animacao
fruta-no-caixa-sw
```

## Com e sem o tipo escrito

```swift main.swift
let nome: String = "Alecrim"
let apelido = "Alê"
let vasos = 3
let altura = 12.5
let regada = true

print(type(of: nome), type(of: apelido))
print(type(of: vasos), type(of: altura), type(of: regada))
```

```text
String String
Int Double Bool
```

`nome` e `apelido` têm **o mesmo tipo**. A única diferença é o quanto você digitou. O `type(of:)` pergunta ao valor que tipo ele tem.

Os dois-pontos se leem “é um”: `nome: String`, nome é um texto.

## Deduzir não é deixar solto

```swift main.swift
var vasos = 3
vasos = 4
vasos = "cinco"
```

```text
main.swift:3:9: error: cannot assign value of type 'String' to type 'Int'
1 | var vasos = 3
2 | vasos = 4
3 | vasos = "cinco"
  |         `- error: cannot assign value of type 'String' to type 'Int'
4 |
```

O `4` passou, e o texto não. O tipo foi escolhido na primeira linha e vale para sempre. O nome técnico é **tipagem estática**: os tipos são conferidos antes de o programa rodar.

## O número muda conforme a vizinhança

O mesmo `3` pode nascer de tipos diferentes, dependendo de onde está:

```swift main.swift
let a = 3
let b: Double = 3
let c = 3 + 0.5

print(type(of: a), type(of: b), type(of: c))
```

```text
Int Double Double
```

Um número escrito direto no código ainda não tem tipo fixo. Ele se adapta ao lugar. Já uma **variável** que é `Int` não vira `Double` sozinha, como mostra [tipos básicos e conversões](/conceitos/tipos-basicos-e-conversoes-em-swift).

## Quando o compilador pergunta

Lista vazia é o saco fechado:

```swift main.swift
var horta = []
horta.append("Salsa")
```

```text
main.swift:1:13: error: empty collection literal requires an explicit type
1 | var horta = []
  |             `- error: empty collection literal requires an explicit type
2 | horta.append("Salsa")
3 |
```

Diga o que vai entrar, de um destes dois jeitos:

```swift main.swift
var horta: [String] = []
var alturas = [Double]()

horta.append("Salsa")
alturas.append(7)
print(horta, alturas)
```

```text
["Salsa"] [7.0]
```

O mesmo vale para `nil`, a ausência de valor: `var ultimaRega = nil` não compila, porque falta dizer ausência **de quê**. Escreva `var ultimaRega: Int? = nil`.

## O ponto na frente

Quando o tipo já é conhecido, você pode pular o nome dele:

```swift main.swift
enum Luz { case sol, meiaSombra, sombra }

let manjericao: Luz = .sol
let hortela = Luz.meiaSombra
print(manjericao, hortela)
```

```text
sol meiaSombra
```

`.sol` quer dizer “`sol`, do tipo que se espera aqui”. Você vai ver isso o tempo todo no SwiftUI: `.font(.title)`, `.padding(.top)`.

## Quando escrever mesmo sem precisar

| Situação | Escreva o tipo? |
| --- | --- |
| `let nome = "Alecrim"` | Não, está na cara |
| Parâmetro e retorno de função | Obrigatório |
| Número que precisa ser `Double` | Sim |
| Resultado de função com nome vago | Sim, ajuda quem lê |
| Valor que pode faltar | Sim |

> [!atencao] Conta comprida demora a compilar
>
> Para deduzir, o compilador testa combinações. Uma linha com dez números, textos e operadores misturados pode levar segundos, ou terminar em `unable to type-check this expression in reasonable time`. Quebrar em duas ou três constantes **com tipo escrito** resolve. É uma das primeiras coisas a olhar quando o projeto [demora a compilar](/conceitos/tempo-de-compilacao-em-swift).
