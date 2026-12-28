> [!definicao]
>
> Uma **struct** é um **tipo que você cria**: uma ficha com campos e com ordens próprias. Os campos se chamam **propriedades**. As ordens se chamam **métodos**. Cada ficha preenchida é uma **instância**.

> [!analogia] A xerox da ficha
>
> No posto de saúde, você pede a ficha de vacinação e recebe uma **xerox**. Escreve nela, risca, dobra. A ficha do arquivo continua limpa. Se outra pessoa pedir, ganha a xerox dela. Ninguém estraga o papel de ninguém. A struct trabalha assim: quem recebe, recebe uma cópia.

```animacao
xerox-da-ficha-sw
```

## O problema

Uma planta do Minha Horta tem nome, altura e intervalo de rega. Com variáveis soltas, seriam três nomes por planta, e nada diria que eles andam juntos. A struct junta:

```swift Planta.swift
struct Planta {
    let nome: String
    var altura: Int
    var diasEntreRegas = 2
}
```

`struct Planta { }` só descreve a **forma** da ficha. Nenhuma planta existe ainda. Para criar uma, chame o tipo como se fosse uma função:

```swift main.swift
var alecrim = Planta(nome: "Alecrim", altura: 12, diasEntreRegas: 4)
let salsa = Planta(nome: "Salsa", altura: 8)

alecrim.altura = 15
print(alecrim.nome, alecrim.altura)
print(salsa)
```

```text
Alecrim 15
Planta(nome: "Salsa", altura: 8, diasEntreRegas: 2)
```

- O **ponto** entra na ficha: `alecrim.altura`.
- O construtor, a chamada com `nome:` e `altura:`, **veio pronto**. O nome técnico é *memberwise initializer*.
- `diasEntreRegas` já tinha valor, então pôde ser pulado.
- `nome` é `let`: depois de criada, a planta não muda de nome.

O nome do tipo começa com **maiúscula**, e o da planta, com minúscula. É combinado entre todos que escrevem Swift.

## Ela também sabe fazer

```swift main.swift
struct Planta {
    let nome: String
    var altura: Int

    var etiqueta: String { "\(nome), \(altura) cm" }

    func precisaDePoda(limite: Int = 30) -> Bool {
        altura > limite
    }
}

let hortela = Planta(nome: "Hortelã", altura: 42)
print(hortela.etiqueta)
print(hortela.precisaDePoda(), hortela.precisaDePoda(limite: 50))
```

```text
Hortelã, 42 cm
true false
```

`etiqueta` parece um campo e é uma **conta**: é refeita a cada leitura, com os valores do momento. `precisaDePoda` é um método: uma função que mora dentro do tipo e enxerga os campos dele.

Para um método **mudar** a própria ficha, ele precisa da palavra `mutating`, explicada em [métodos que modificam](/conceitos/metodos-que-modificam-em-swift).

## Quem recebe, recebe uma cópia

```swift main.swift
var original = Planta(nome: "Salsa", altura: 8)
var copia = original

copia.altura = 20
print(original.altura, copia.altura)
```

```text
8 20
```

Mexer na cópia não tocou na original. Vale também ao entregar a uma função ou guardar em uma lista. Por isso a struct é chamada de **tipo de valor**: o que importa é o conteúdo, e não *qual* ficha é.

O ganho aparece quando o aplicativo cresce. Se a tela tem uma planta na mão, ninguém pode alterá-la pelas costas. Com [classes](/conceitos/classes-em-swift), pode.

E o custo de copiar? Para fichas pequenas, é quase nada. Listas e textos dentro da struct só são copiados de verdade [quando alguém muda](/conceitos/copia-so-quando-muda-em-swift).

## Você já usa structs

`Int`, `Double`, `String`, `Array`, `Date` e `URL` são structs. No SwiftUI, cada **tela** também é. A diferença entre o `Int` e a sua `Planta` é só quem escreveu.

| Situação | Use |
| --- | --- |
| Dados do assunto: planta, rega, foto | Struct |
| Um valor entre alternativas: viva, doada, morta | [Enum](/conceitos/enums-com-valores-associados-em-swift) |
| Uma coisa única, vista por várias telas | [Classe](/conceitos/classes-em-swift) |
| Dois valores que vivem por uma linha | [Tupla](/conceitos/tuplas-em-swift) |

> [!sim] Comece por struct
>
> É a recomendação da própria Apple. Troque por classe quando precisar mesmo de um objeto **dividido** entre várias partes. O roteiro está em [struct ou classe](/conceitos/struct-ou-classe-em-swift).

> [!nao] Não faça a ficha de quarenta campos
>
> Se `rua`, `numero` e `cep` só fazem sentido juntos, eles são um `Endereco`. Uma struct dentro da outra se lê melhor e pode ser reaproveitada.

> [!atencao] O let trava tudo
>
> Com `let salsa = Planta(...)`, nem as propriedades `var` podem mudar. O `let` vale para a ficha **inteira**. Quem vem de linguagens em que a constante trava só o nome costuma estranhar.
