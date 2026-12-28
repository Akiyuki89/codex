> [!definicao]
>
> **`mutating`** é a marca de um método que **muda a própria struct** (ou enum). Sem ela, o método só pode ler. Com ela, quem chama precisa ter a ficha em uma `var`.

> [!analogia] A prancheta com o lápis
>
> Numa vistoria, algumas pranchetas têm o **lápis preso** por um barbante, e outras não. Quem recebe a sem lápis só lê. Quem recebe a com lápis pode anotar. Você sabe **antes** quem vai voltar com a ficha alterada, só de olhar a prancheta. `mutating` é o lápis.

```animacao
prancheta-com-lapis-sw
```

## Sem a marca, só leitura

```swift main.swift
struct Vaso {
    var umidade = 20

    func regar() {
        umidade += 30
    }
}
```

```text
main.swift:5:17: error: left side of mutating operator isn't mutable: 'self' is immutable
2 |     var umidade = 20
3 |
4 |     func regar() {
  |     `- note: mark method 'mutating' to make 'self' mutable
5 |         umidade += 30
  |                 `- error: left side of mutating operator isn't mutable: 'self' is immutable
6 |     }
7 | }
```

`self` é a própria ficha, e num método comum ela está **trancada**. A nota já dá a saída:

```swift Vaso.swift
struct Vaso {
    let planta: String
    var umidade = 20

    mutating func regar(ml: Int = 200) {
        umidade = min(100, umidade + ml / 10)
    }

    func regado() -> Vaso {
        var copia = self
        copia.regar()
        return copia
    }
}
```

```swift main.swift
var alecrim = Vaso(planta: "Alecrim")
alecrim.regar()
print(alecrim.umidade)

let depois = alecrim.regado()
print(alecrim.umidade, depois.umidade)
```

```text
40
40 60
```

São dois estilos, e o nome conta qual é qual:

| Estilo | Nome | Exemplo do Swift |
| --- | --- | --- |
| **Muda** a ficha | Verbo de ordem: `regar` | `lista.sort()` |
| **Devolve outra** | Particípio: `regado` | `lista.sorted()` |

## Precisa de var

```swift main.swift
let salsa = Vaso(planta: "Salsa")
salsa.regar()
```

```text
main.swift:2:7: error: cannot use mutating member on immutable value: 'salsa' is a 'let' constant
1 | let salsa = Vaso(planta: "Salsa")
  | `- note: change 'let' to 'var' to make it mutable
2 | salsa.regar()
  |       `- error: cannot use mutating member on immutable value: 'salsa' is a 'let' constant
3 |
```

Com `let`, a ficha inteira está fixa. O compilador recusa a ordem **antes** de rodar.

## A lista e o for

Este é o tropeço mais comum:

```swift main.swift
var horta = [Vaso(planta: "Salsa"), Vaso(planta: "Alecrim")]

for vaso in horta {
    vaso.regar()
}
```

```text
main.swift:4:10: error: cannot use mutating member on immutable value: 'vaso' is a 'let' constant
2 |
3 | for vaso in horta {
4 |     vaso.regar()
  |          `- error: cannot use mutating member on immutable value: 'vaso' is a 'let' constant
5 | }
6 |
```

`vaso` é uma **cópia** de cada item, e é `let`. Trocar por `for var vaso` compila e não resolve: você rega a cópia, e ela é jogada fora no fim da volta. Mude pela posição, ou monte uma lista nova:

```swift main.swift
var horta = [Vaso(planta: "Salsa"), Vaso(planta: "Alecrim")]

for posicao in horta.indices {
    horta[posicao].regar()
}
print(horta.map(\.umidade))

horta = horta.map { $0.regado() }
print(horta.map(\.umidade))
```

```text
[40, 40]
[60, 60]
```

`horta[posicao].regar()` altera o item **no lugar**, dentro da lista.

## Trocar a ficha inteira

Um método `mutating` pode pôr um valor novo em `self`. Em enums, é assim que se muda de caso:

```swift main.swift
enum Regador {
    case cheio, metade, vazio

    mutating func usar() {
        self = switch self {
        case .cheio: .metade
        case .metade, .vazio: .vazio
        }
    }
}

var regador = Regador.cheio
regador.usar()
print(regador)
regador.usar()
print(regador)
```

```text
metade
vazio
```

## E nas classes?

Numa [classe](/conceitos/classes-em-swift), a palavra não existe. Todo método pode mudar o objeto, inclusive um guardado em `let`, porque o `let` trava só o endereço. É mais livre, e você perde o aviso: lendo a chamada, não dá para saber se o objeto saiu diferente.

> [!sim] Deixe a mudança ter nome
>
> `vaso.umidade += 20` espalhado por dez telas repete a regra dez vezes. Com `regar(ml:)`, o limite de 100 mora em um lugar. Para obrigar esse caminho, declare `private(set) var umidade`.

> [!nao] Não marque por garantia
>
> Um `mutating` sem necessidade impede o uso em constantes e faz quem lê procurar uma mudança que não existe.

> [!atencao] Ele é um inout disfarçado
>
> Por baixo, `alecrim.regar()` é uma função que recebe `alecrim` como [inout](/conceitos/parametros-inout-em-swift). Vêm daí as mesmas regras: só serve `var`, o acesso é de um por vez, e uma closure que escapa não pode guardar esse `self`.
