> [!definicao]
>
> São três [protocolos](/conceitos/protocolos-em-swift), ou seja, promessas de um tipo. **`Equatable`**: dá para saber se dois são **iguais**. **`Hashable`**: dá para resumir em um número e **achar rápido**. **`Comparable`**: dá para saber qual vem **antes**.

> [!analogia] Armários e fila
>
> Na escola, cada mochila vai para um **armário numerado**. O número sai de uma conta com o nome do aluno, e por isso ninguém procura em todos: vai direto. Duas pessoas com o mesmo nome caem no mesmo armário, e aí é preciso **olhar** para ver qual é qual. Já na foto da turma, o que importa é a **altura**: quem fica antes de quem. Achar e ordenar são perguntas diferentes.

```animacao
armarios-e-fila-sw
```

## Igualdade de graça

```swift main.swift
struct Planta: Equatable {
    let nome: String
    var altura: Int
}

let a = Planta(nome: "Salsa", altura: 15)
let b = Planta(nome: "Salsa", altura: 15)
var c = a
c.altura = 20

print(a == b, a == c)
print([a, c].contains(b))
```

```text
true false
true
```

Você só escreveu `: Equatable`. O compilador fez a comparação, **campo por campo**. Funciona quando todos os campos também são `Equatable`.

Sem a promessa, o `==` não existe:

```swift main.swift
struct Planta {
    let nome: String
}

print(Planta(nome: "Salsa") == Planta(nome: "Salsa"))
```

```text
main.swift:5:29: error: referencing operator function '==' on 'Equatable' requires that 'Planta' conform to 'Equatable'
3 | }
4 |
5 | print(Planta(nome: "Salsa") == Planta(nome: "Salsa"))
  |                             `- error: referencing operator function '==' on 'Equatable' requires that 'Planta' conform to 'Equatable'
6 |

Swift.Equatable:1:17: note: where 'Self' = 'Planta'
1 | public protocol Equatable : ~Copyable, ~Escapable {
  |                 `- note: where 'Self' = 'Planta'
2 |     static func == (lhs: borrowing Self, rhs: borrowing Self) -> Bool
3 | }
```

## Hashable: entrar no Set

```swift main.swift
struct Vaso: Hashable {
    let andar: Int
    let posicao: Int
}

var ocupados: Set<Vaso> = [Vaso(andar: 1, posicao: 3)]
print(ocupados.contains(Vaso(andar: 1, posicao: 3)))

let etiquetas = [Vaso(andar: 1, posicao: 3): "Alecrim"]
print(etiquetas[Vaso(andar: 1, posicao: 3)] ?? "vago")
```

```text
true
Alecrim
```

**Hash** é um número calculado a partir do conteúdo. O `Set` usa esse número para saber em que “armário” olhar. `Hashable` inclui `Equatable`, porque dois valores diferentes podem cair no mesmo armário, e aí é o `==` que desempata.

## Escrever a sua regra

Às vezes, igual quer dizer **outra coisa**. Duas leituras da mesma planta, em dias diferentes, são a mesma planta:

```swift main.swift
final class PlantaRemota: Hashable {
    let id: Int
    var nome: String

    init(id: Int, nome: String) {
        self.id = id
        self.nome = nome
    }

    static func == (a: PlantaRemota, b: PlantaRemota) -> Bool { a.id == b.id }

    func hash(into hasher: inout Hasher) {
        hasher.combine(id)
    }
}

let ontem = PlantaRemota(id: 7, nome: "Salsa")
let hoje = PlantaRemota(id: 7, nome: "Salsinha")
print(ontem == hoje, Set([ontem, hoje]).count)
```

```text
true 1
```

Em **classes**, o compilador não escreve nada: você faz os dois. E eles precisam **combinar**. Se o `==` olha só o `id`, o `hash` também só pode usar o `id`. Quebrar essa regra faz um item entrar no `Set` e nunca mais ser achado.

## Comparable: ordenar

```swift main.swift
enum Sede: Comparable {
    case nenhuma, pouca, muita
}

struct Tarefa: Comparable {
    let dia: Int
    let planta: String

    static func < (a: Tarefa, b: Tarefa) -> Bool {
        (a.dia, a.planta) < (b.dia, b.planta)
    }
}

print(Sede.pouca < .muita, [Sede.muita, .nenhuma].sorted())

let tarefas = [Tarefa(dia: 9, planta: "Salsa"), Tarefa(dia: 2, planta: "Alecrim")]
print(tarefas.sorted().map(\.planta), tarefas.max()!.dia)
```

```text
true [main.Sede.nenhuma, main.Sede.muita]
["Alecrim", "Salsa"] 9
```

Num enum, a ordem é a dos casos no código. Numa struct, você escreve **só o `<`**, e o Swift deduz `>`, `<=` e `>=`.

## Qual declarar

| Para | Basta |
| --- | --- |
| Usar `==`, `contains`, comparar em testes | `Equatable` |
| Entrar em `Set`, ser chave, ser destino de navegação | `Hashable` |
| `sorted()`, `max()`, intervalos | `Comparable` |
| Aparecer em lista do SwiftUI | `Identifiable`, que pede um `id` |

> [!sim] Declare Equatable em todo modelo
>
> Custa uma palavra, e os testes passam a comparar a planta inteira de uma vez, em vez de campo por campo.

> [!nao] Não mude um objeto que está no Set
>
> Se o hash depende do `nome` e o nome muda, o objeto continua guardado no armário **antigo**. O `contains` passa a dizer que não está lá. Com structs isso não acontece, porque o `Set` guarda uma cópia.

> [!atencao] O hash muda a cada execução
>
> `"Salsa".hashValue` dá um número hoje e outro na próxima vez que o programa abrir. É proteção contra ataque, e não defeito. Nunca salve esse número em arquivo nem o envie a um servidor. Para uma impressão digital que não muda, existe o [CryptoKit](/conceitos/cryptokit-em-swift).
