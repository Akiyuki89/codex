> [!definicao]
>
> Um **tipo aninhado** é uma struct, enum ou classe declarada **dentro de outra**. O nome dela passa a ter sobrenome: `Planta.Porte` é o porte **da planta**.

> [!analogia] A gaveta com divisórias
>
> Na cozinha, a divisória dos talheres mora **dentro da gaveta** dos talheres. Ninguém a guarda na sala com uma etiqueta “divisória da gaveta de talheres da cozinha”. O lugar já explica. E a gaveta de ferramentas pode ter a sua divisória, com o mesmo nome, sem confusão.

```animacao
gaveta-com-divisorias-sw
```

## O nome ganha sobrenome

```swift Planta.swift
struct Planta {
    enum Porte { case pequeno, medio, grande }

    struct Rega {
        let dia: Int
        let ml: Int
    }

    let nome: String
    var porte: Porte = .pequeno
    var regas: [Rega] = []

    mutating func regar(dia: Int, ml: Int) {
        regas.append(Rega(dia: dia, ml: ml))
    }
}
```

```swift main.swift
var alecrim = Planta(nome: "Alecrim", porte: .medio)
alecrim.regar(dia: 3, ml: 200)

let ultima: Planta.Rega? = alecrim.regas.last
print(ultima?.ml ?? 0, alecrim.porte)

let maior = Planta.Porte.grande
print(maior)
```

```text
200 medio
grande
```

Dentro de `Planta`, `Porte` e `Rega` bastam. Fora, é `Planta.Porte`. Sem o aninhamento, os nomes seriam `PortePlanta` e `RegaDaPlanta`, soltos no meio de todos os outros do projeto.

## Dois com o mesmo nome

```swift main.swift
struct Planta {
    enum Estado { case viva, doada }
    var estado = Estado.viva
}

struct Envio {
    enum Estado { case naFila, enviado }
    var estado = Estado.naFila
}

print(Planta().estado, Envio().estado)
```

```text
viva naFila
```

Cada `Estado` pertence ao seu dono. Se um enum chamado `Estado` ficasse solto, o segundo não compilaria.

## Uma gaveta sem dono

Um `enum` **sem casos** não pode ser criado. Serve só para agrupar:

```swift main.swift
enum Medidas {
    enum Margem {
        static let tela = 16
        static let cartao = 12
    }
    static let cantoArredondado = 10
}

print(Medidas.Margem.tela, Medidas.cantoArredondado)
```

```text
16 10
```

Poderia ser uma struct. O enum vazio impede que alguém escreva `Medidas()` por engano.

## Por extensão

O tipo de dentro pode ser declarado em outro arquivo, com uma [extensão](/conceitos/extensions-em-swift). É como se mantém o arquivo principal curto:

```swift main.swift
extension Planta {
    struct Resumo {
        let titulo: String
        let totalDeAgua: Int
    }

    var resumo: Resumo {
        Resumo(titulo: nome, totalDeAgua: regas.reduce(0) { $0 + $1.ml })
    }
}

var salsa = Planta(nome: "Salsa")
salsa.regar(dia: 1, ml: 150)
salsa.regar(dia: 2, ml: 100)
print(salsa.resumo)
```

```text
Resumo(titulo: "Salsa", totalDeAgua: 250)
```

## Quando aninhar

| Situação | Aninhar? |
| --- | --- |
| Só faz sentido falando do tipo de fora: estado, porte, erro | Sim |
| As chaves do [Codable](/conceitos/codable-em-swift), `CodingKeys` | Sim, é obrigatório |
| É usado sozinho em várias telas | Não: solte |
| O de fora viraria `App.Tela.Lista.Item.Estado` | Não: dois níveis já bastam |

> [!sim] Aninhe o erro com quem o lança
>
> `Cofre.Erro.semPermissao` conta de onde veio. Um `enum Erro` solto, num projeto com oito partes, não conta nada.

> [!nao] Não aninhe só para enfeitar
>
> Se você precisa escrever `Planta.Rega` em trinta arquivos que nem falam de `Planta`, a rega tem vida própria.

> [!atencao] Dentro, mas sem ligação
>
> Estar dentro é só questão de **nome**. Uma `Planta.Rega` não sabe a que planta pertence e não lê o `nome` dela. Quem vem de Java pode esperar isso das classes internas. No Swift, se a rega precisa da planta, entregue a planta a ela.
