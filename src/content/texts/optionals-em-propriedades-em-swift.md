> [!definicao]
>
> Uma **propriedade optional** é um campo que pode ficar **em branco**. Escolher quais campos têm interrogação é **desenhar o assunto**: você está dizendo o que pode faltar na vida real.

> [!analogia] O formulário em branco
>
> Um formulário bem-feito marca com asterisco o que é obrigatório. “Nome” tem. “Apelido” não tem. Se **tudo** fosse opcional, chegaria gente sem nome, com data de saída e sem data de entrada, e quem lê teria de adivinhar. Cada campo que pode ficar em branco é uma pergunta que alguém fará depois.

```animacao
formulario-em-branco-sw
```

## O básico

```swift main.swift
struct Planta {
    let nome: String
    var apelido: String?
    var fotos: [String] = []
}

let alecrim = Planta(nome: "Alecrim")
print(alecrim.apelido ?? alecrim.nome, alecrim.fotos.count)
```

```text
Alecrim 0
```

Uma `var` com interrogação **já nasce `nil`**, e por isso não precisou aparecer no construtor. Com `let` seria diferente: uma constante precisa receber o valor uma vez, e você teria de dizer.

`fotos` não é optional. Lista vazia já conta que não há fotos. Com `[String]?`, haveria duas formas de dizer a mesma coisa.

## O modelo que aceita bobagem

Uma planta pode estar viva, doada ou morta. Na pressa, os campos vão se somando:

```swift Antes.swift
struct PlantaFrouxa {
    var nome: String
    var doadaPara: String?
    var doadaEm: Int?
    var morreuEm: Int?
    var causa: String?
}
```

```swift main.swift
let estranha = PlantaFrouxa(nome: "Salsa", doadaPara: "Bia", doadaEm: nil, morreuEm: 12, causa: nil)
print(estranha)
```

```text
PlantaFrouxa(nome: "Salsa", doadaPara: Optional("Bia"), doadaEm: nil, morreuEm: Optional(12), causa: nil)
```

Doada para a Bia, sem data, e morta no dia 12, sem causa. O compilador aceitou. São quatro interrogações, o que dá **dezesseis combinações**, e só três fazem sentido. As outras treze são defeitos esperando a vez.

## O modelo que não aceita

Um [enum com valores associados](/conceitos/enums-com-valores-associados-em-swift) diz exatamente quais situações existem:

```swift Depois.swift
struct Planta {
    enum Situacao {
        case viva
        case doada(para: String, dia: Int)
        case morta(dia: Int, causa: String)
    }

    var nome: String
    var situacao: Situacao = .viva
}
```

```swift main.swift
func resumo(_ planta: Planta) -> String {
    switch planta.situacao {
    case .viva: "\(planta.nome) vai bem"
    case .doada(let quem, let dia): "\(planta.nome) foi para \(quem) no dia \(dia)"
    case .morta(_, let causa): "\(planta.nome) morreu: \(causa)"
    }
}

print(resumo(Planta(nome: "Alecrim")))
print(resumo(Planta(nome: "Salsa", situacao: .doada(para: "Bia", dia: 9))))
print(resumo(Planta(nome: "Cacto", situacao: .morta(dia: 12, causa: "água demais"))))
```

```text
Alecrim vai bem
Salsa foi para Bia no dia 9
Cacto morreu: água demais
```

Nenhuma interrogação sobrou, e não há como escrever uma planta doada sem destinatário. As telas ficaram mais curtas, porque não precisam mais desconfiar.

## Campos que andam juntos

Latitude sem longitude não serve para nada. Em vez de `latitude: Double?` e `longitude: Double?`, crie um tipo e ponha **uma** interrogação:

```swift Lugar.swift
struct Lugar {
    let latitude: Double
    let longitude: Double
}

struct Foto {
    let arquivo: String
    let lugar: Lugar?
}
```

Ou há um lugar completo, ou não há lugar.

## Como decidir

| Pergunta | Se a resposta for sim |
| --- | --- |
| Na vida real, isso pode faltar? | Optional |
| Uma lista, texto ou zero já diz “não tem”? | Sem interrogação |
| Só falta enquanto a tela carrega? | Um enum de estado: carregando, pronto, falhou |
| Só falta porque o objeto ainda está sendo montado? | Exija no [construtor](/conceitos/construtores-e-inicializacao-em-swift) |
| Falta quando outro campo existe? | Enum |

> [!sim] Trate a falta na entrada
>
> O servidor manda campos que podem faltar. Leia para um tipo frouxo, confira, e entregue ao resto do aplicativo um tipo **sem** interrogações. O caminho está em [mapear dados entre camadas](/conceitos/mapear-dados-entre-camadas-em-swift).

> [!atencao] Pôr depois é mais fácil do que tirar
>
> Tirar uma interrogação depois é difícil: dezenas de `if let` foram escritos por causa dela. Pôr uma depois é fácil, porque o compilador lista todos os lugares que precisam mudar. Na dúvida, comece **sem**.
