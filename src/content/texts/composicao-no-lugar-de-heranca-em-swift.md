> [!definicao]
>
> **Composição** é montar um tipo **juntando partes**: a planta *tem* um jeito de regar e *tem* um lugar. Na herança, a planta *é* uma variação de outra. Compor deixa trocar uma peça sem mexer nas demais.

> [!analogia] Blocos de encaixar
>
> Com blocos de montar, a mesma roda serve no carro, no trator e no trem. Quer um carro azul com duas portas? Encaixa. Mudou de ideia? Troca **uma** peça. Comprar carrinhos prontos exigiria um modelo na loja para cada combinação de cor, roda e porta. Os blocos são a composição. A loja lotada é a árvore de herança.

```animacao
blocos-de-encaixar-sw
```

## As combinações que explodem

Uma planta tem um **jeito de regar**, pouco ou muito, e um **lugar**, dentro ou fora. Com herança, cada par seria uma classe. Com partes:

```swift Partes.swift
struct Rega {
    let ml: Int
    let intervalo: Int

    static let economica = Rega(ml: 50, intervalo: 15)
    static let farta = Rega(ml: 300, intervalo: 2)
}

enum Lugar {
    case dentro, fora

    func ajuste(chovendo: Bool) -> Int {
        self == .fora && chovendo ? 0 : 1
    }
}

struct Planta {
    let nome: String
    var rega: Rega
    var lugar: Lugar

    func mlHoje(chovendo: Bool) -> Int {
        rega.ml * lugar.ajuste(chovendo: chovendo)
    }
}
```

```swift main.swift
var cacto = Planta(nome: "Cacto", rega: .economica, lugar: .fora)
let samambaia = Planta(nome: "Samambaia", rega: .farta, lugar: .dentro)

print(cacto.mlHoje(chovendo: true), samambaia.mlHoje(chovendo: true))

cacto.lugar = .dentro
print(cacto.mlHoje(chovendo: true))
```

```text
0 300
50
```

Duas regas e dois lugares dão quatro combinações, **sem nenhuma classe nova**. Um terceiro lugar soma um caso, e não dobra nada.

E olhe o fim: o cacto **mudou** de lugar com o programa rodando. Um objeto criado como `SuculentaDeFora` não vira `SuculentaDeDentro`.

## Uma parte que faz

Às vezes a peça é um **comportamento**. Em vez de herdar para trocar o “como avisar”, receba uma closure:

```swift main.swift
struct Lembrete {
    let planta: String
    let avisar: (String) -> Void

    func disparar() { avisar("Hora de regar: \(planta)") }
}

let naTela = Lembrete(planta: "Salsa") { print("[tela]", $0) }
let porEmail = Lembrete(planta: "Alecrim") { print("[e-mail]", $0) }

naTela.disparar()
porEmail.disparar()
```

```text
[tela] Hora de regar: Salsa
[e-mail] Hora de regar: Alecrim
```

Se a peça tem várias funções, no lugar da closure vai um [protocolo](/conceitos/protocolos-em-swift).

## Reaproveitar sem herdar

“Todas as minhas classes precisam registrar o que fazem” costuma virar uma `ClasseBase`. Como peça, fica assim:

```swift main.swift
struct Diario {
    private(set) var linhas: [String] = []
    mutating func anotar(_ texto: String) { linhas.append(texto) }
}

struct Regador {
    private var diario = Diario()
    var historico: [String] { diario.linhas }

    mutating func usar(ml: Int) {
        diario.anotar("usou \(ml) ml")
    }
}

var regador = Regador()
regador.usar(ml: 200)
regador.usar(ml: 80)
print(regador.historico)
```

```text
["usou 200 ml", "usou 80 ml"]
```

O `Regador` **tem** um `Diario`, e repassa a ele a parte de anotar. Isso se chama **delegar**. O `Diario` pode ser testado sozinho e usado em qualquer outro tipo, até nos que são structs.

## A pergunta

| Pergunte | Se sim |
| --- | --- |
| “B **é um** A, sempre e em tudo”? | Herança pode servir |
| “B **tem um** A” ou “B **usa um** A”? | Composição |
| Isso pode mudar com o programa rodando? | Composição |
| Há mais de uma característica independente? | Composição |

> [!sim] O SwiftUI já ensina isso
>
> Você não herda de um botão para fazer um botão vermelho. Põe um texto **dentro** de um botão, dentro de uma linha, dentro de uma lista. Cada tela é um encaixe de telas menores.

> [!nao] Não quebre em peças de uma linha
>
> Um tipo com nove partes, cada uma com um campo, obriga a abrir nove arquivos para entender uma planta. Separe quando a parte tem **regra própria** ou é usada em mais de um lugar.

> [!atencao] O preço é repassar
>
> Com herança, a filha ganha todos os métodos da mãe sem escrever nada. Com composição, você escreve os repasses que quiser expor, como o `historico` acima. Dá um pouco mais de trabalho, e em troca só aparece o que você **escolheu** mostrar.
