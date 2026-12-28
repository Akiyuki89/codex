> [!definicao]
>
> Uma **extension** acrescenta capacidades a um tipo que **já existe**, sem abrir o código dele. Dá para pôr métodos, propriedades calculadas, construtores e protocolos. Não dá para pôr campos que **guardam** valor.

> [!analogia] O bolso na jaqueta
>
> A jaqueta é boa, e falta um bolso para o celular. Você leva à costureira, e ela **aplica o bolso por fora**. Ninguém refez a jaqueta nem pediu licença à fábrica. As outras pessoas continuam usando a delas. Só há um limite: o bolso usa o pano que existe. Ele não transforma a jaqueta em mala.

```animacao
bolso-na-jaqueta-sw
```

## Um método novo no String

```swift main.swift
extension String {
    var comInicialMaiuscula: String {
        prefix(1).uppercased() + dropFirst()
    }

    func repetido(_ vezes: Int, separador: String = " ") -> String {
        Array(repeating: self, count: vezes).joined(separator: separador)
    }
}

print("manjericão roxo".comInicialMaiuscula)
print("rega".repetido(3, separador: ", "))
```

```text
Manjericão roxo
rega, rega, rega
```

Dentro da extensão, `self` é o próprio texto. Para quem usa, os métodos novos parecem ter vindo de fábrica, e o Xcode os sugere ao digitar o ponto.

## Um tipo mais expressivo

Extensões curtas deixam o código parecido com a frase que você diria:

```swift main.swift
extension Int {
    var dias: Duration { .seconds(self * 24 * 60 * 60) }
    var litros: Int { self * 1000 }
}

let regador = 2.litros
print(regador, "ml")
print(3.dias > .seconds(100))
```

```text
2000 ml
true
```

É gostoso de usar e fácil de exagerar. `2.litros` todo mundo entende. `2.plantas` não quer dizer nada.

## Separar por assunto

Um tipo grande fica mais fácil de ler em partes. O núcleo diz **o que ele é**, e cada extensão trata de um tema:

```swift Planta.swift
struct Planta {
    let nome: String
    var alturas: [Int]
}

// MARK: - Contas
extension Planta {
    var crescimento: Int { (alturas.last ?? 0) - (alturas.first ?? 0) }
}

// MARK: - Texto para a tela
extension Planta: CustomStringConvertible {
    var description: String { "\(nome) cresceu \(crescimento) cm" }
}
```

```swift main.swift
print(Planta(nome: "Alecrim", alturas: [10, 14, 22]))
```

```text
Alecrim cresceu 12 cm
```

A segunda extensão também fez o tipo **seguir um protocolo**. `CustomStringConvertible` é a promessa de saber se descrever, e o `print` passou a usá-la. Assim, tudo o que serve àquele [protocolo](/conceitos/protocolos-em-swift) fica junto. O `// MARK:` cria um título no menu de navegação do Xcode.

## O que ela não faz

```swift main.swift
struct Planta {
    let nome: String
}

extension Planta {
    var fotos: [String] = []
}
```

```text
main.swift:6:9: error: extensions must not contain stored properties
4 |
5 | extension Planta {
6 |     var fotos: [String] = []
  |         `- error: extensions must not contain stored properties
7 | }
8 |
```

O tamanho de uma `Planta` na memória foi decidido na declaração. Um campo novo mudaria esse tamanho para quem já a usa. Propriedade **calculada** pode, porque é só código. Campo de verdade vai na declaração original.

Também não dá para **substituir** um método que o tipo já tem.

## Onde ela enxerga

Uma extensão no **mesmo arquivo** vê até o que é `private`. Em outro arquivo, não vê. Se ela só interessa a um arquivo, escreva `private extension String { … }`, e o resto do projeto não a encontra.

| Situação | Extensão? |
| --- | --- |
| Uma conta pequena que você repete em vários lugares | Sim |
| Fazer um tipo seu seguir um protocolo | Sim |
| Um construtor a mais, [sem perder o pronto](/conceitos/construtores-e-inicializacao-em-swift) | Sim |
| Guardar um dado a mais | Não: crie um tipo que contenha o outro |
| Uma regra do negócio que só usa um `String` por acaso | Não: crie um tipo com nome |

> [!sim] Dê nomes que não brigam
>
> Se você criar `Array.primeiro` e a Apple lançar o dela, o seu projeto terá dois. Nomes bem específicos do seu assunto evitam o choque.

> [!nao] Não pendure tudo no String
>
> `"alecrim".regar()` compila e não faz sentido: nem todo texto é planta. Extensão em tipo muito geral aparece na lista de sugestões de **todo** texto do projeto.

> [!atencao] Promessa dupla
>
> Fazer um tipo **dos outros** seguir um protocolo **dos outros**, como `extension Date: Identifiable`, gera um aviso. Se amanhã a dona do tipo fizer o mesmo, haverá duas versões, e ninguém sabe qual roda. Embrulhe o tipo numa struct sua. Se decidir mesmo assim, o Swift pede a marca `@retroactive`, que mostra que foi de propósito.
