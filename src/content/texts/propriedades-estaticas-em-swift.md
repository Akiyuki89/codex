> [!definicao]
>
> Uma propriedade ou função **`static`** pertence ao **tipo**, e não a cada instância. Há **uma** para todas. Por isso, quem a chama usa o nome do tipo: `Planta.limite`, e não `alecrim.limite`.

> [!analogia] O quadro da sala
>
> Cada aluno tem o **próprio caderno**. O horário das aulas fica no **quadro de avisos** da sala: existe um só, e vale para a turma. Ninguém copia o horário em trinta cadernos e depois corrige os trinta. Para saber o horário, você pergunta à **sala**, e não a um aluno.

```animacao
quadro-da-sala-sw
```

## O que é de todos

```swift main.swift
struct Vaso {
    static let umidadeMaxima = 100
    static let secoAbaixoDe = 20

    let planta: String
    var umidade: Int

    var estaSeco: Bool { umidade < Vaso.secoAbaixoDe }

    static func novo(_ planta: String) -> Vaso {
        Vaso(planta: planta, umidade: 50)
    }
}

let salsa = Vaso.novo("Salsa")
print(salsa.estaSeco, Vaso.umidadeMaxima)
```

```text
false 100
```

O número 20 tem **nome** e **um** lugar. Mudou a regra, muda uma linha. De dentro de uma instância, você escreve `Vaso.secoAbaixoDe`, ou `Self.secoAbaixoDe`, em que `Self`, com maiúscula, quer dizer “o meu tipo”.

`novo` é uma função do tipo. Serve bem para criar instâncias com um nome que explica o motivo.

## O atalho do ponto

Quando o Swift já sabe o tipo, dá para pular o nome. É assim que se criam “valores prontos”:

```swift main.swift
struct Adubo {
    let nome: String
    let gramas: Int

    static let leve = Adubo(nome: "húmus", gramas: 20)
    static let forte = Adubo(nome: "NPK", gramas: 5)
}

func adubar(com adubo: Adubo) {
    print("\(adubo.gramas) g de \(adubo.nome)")
}

adubar(com: .leve)
adubar(com: Adubo(nome: "casca de ovo", gramas: 30))
```

```text
20 g de húmus
30 g de casca de ovo
```

O `.font(.title)` e o `.padding(.top)` do SwiftUI funcionam por esse mecanismo. É mais aberto do que um enum: há os prontos, e quem quiser cria outro.

## Criado no primeiro uso

```swift main.swift
struct Catalogo {
    static let plantas: [String] = {
        print("(carregando o catálogo)")
        return ["Salsa", "Alecrim"]
    }()
}

print("início")
print(Catalogo.plantas.count)
print(Catalogo.plantas.first!)
```

```text
início
(carregando o catálogo)
2
Salsa
```

O catálogo só foi montado quando alguém pediu, e **uma vez só**. O Swift garante isso mesmo se duas tarefas pedirem no mesmo instante.

## Um objeto único: singleton

Dessa garantia nasce um desenho muito visto: uma classe com **uma** instância para o aplicativo todo.

```swift main.swift
final class Registro: Sendable {
    static let compartilhado = Registro()
    private init() {}

    func anotar(_ texto: String) { print("[registro]", texto) }
}

Registro.compartilhado.anotar("abriu a tela da horta")
```

```text
[registro] abriu a tela da horta
```

O `private init` impede criar outro. A Apple usa isso em `URLSession.shared` e `FileManager.default`. (O `Sendable` diz que o objeto pode ser usado por várias tarefas. Está em [Sendable](/conceitos/sendable-e-a-verificacao-do-swift-6).)

> [!nao] Não use singleton para encurtar caminho
>
> Se vinte telas chamam `Banco.compartilhado`, nenhuma pode ser testada com um banco de mentira, e nada no código avisa que elas dependem dele. Prefira **receber** o objeto pelo construtor. É a [injeção de dependência](/conceitos/injecao-de-dependencia-em-swift).

## static var e o Swift 6

Um valor único que **todos** podem mudar é um convite a confusão, e o modo Swift 6 recusa:

```swift main.swift
struct Contador {
    static var regas = 0
}
```

```text
main.swift:2:16: error: static property 'regas' is not concurrency-safe because it is nonisolated global shared mutable state [#MutableGlobalVariable]
1 | struct Contador {
2 |     static var regas = 0
  |                |- error: static property 'regas' is not concurrency-safe because it is nonisolated global shared mutable state [#MutableGlobalVariable]
  |                |- note: convert 'regas' to a 'let' constant to make 'Sendable' shared state immutable
  |                |- note: add '@MainActor' to make static property 'regas' part of global actor 'MainActor'
  |                `- note: disable concurrency-safety checks if accesses are protected by an external synchronization mechanism
3 | }
4 |

[#MutableGlobalVariable]: <https://docs.swift.org/compiler/documentation/diagnostics/mutable-global-variable>
```

A mensagem diz que aquele é um estado mudável, dividido por todos, e sem proteção. As notas dão três saídas: virar `let`, prender à tela com [`@MainActor`](/conceitos/mainactor-em-swift) ou assumir o risco. A melhor, em geral, é a quarta: **não ter** esse valor global.

Num projeto de aplicativo novo do Xcode, essa mesma linha pode compilar. Lá, a configuração padrão já prende tudo ao `@MainActor`.

| | `static let` | `static var` | Propriedade comum |
| --- | --- | --- | --- |
| Quantas existem | Uma | Uma | Uma por instância |
| Muda | Não | Sim | Depende |
| Uso típico | Constantes, valores prontos | Raro | Dados |

> [!sim] Junte constantes em um lugar
>
> Um `enum Medidas { static let margem = 16.0 }`, sem nenhum caso, serve de gaveta. Por não ter casos, ninguém consegue criar uma instância dele por engano.

> [!atencao] static ou class
>
> Em classes, `class func` também pertence ao tipo, e pode ser **substituída** pela filha. `static` não pode. Se não há herança na história, use `static` sempre.
