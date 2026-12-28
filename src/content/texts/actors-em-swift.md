> [!definicao]
>
> Um **`actor`** (ator) é um tipo como a [classe](/conceitos/classes-em-swift), com uma regra a mais: **só um trabalho por vez** mexe no que é dele. Quem vem de fora **espera a vez**, com `await`. Assim, dois pedaços do programa nunca alteram o mesmo dado no mesmo instante.

> [!analogia] O farmacêutico atrás do balcão
>
> Os remédios ficam **atrás** do balcão. Você não entra para pegar: **pede**, e o farmacêutico pega. Ele atende **uma pessoa por vez**, e por isso a conta do estoque fecha sempre. Se cada cliente pulasse o balcão e mexesse na gaveta, duas pessoas levariam a última caixa. Ele, que está lá dentro, abre qualquer gaveta sem pedir licença.

```animacao
farmaceutico-no-balcao-sw
```

## O estrago sem o balcão

**Corrida de dados** (*data race*) é quando duas threads mexem no mesmo valor ao mesmo tempo. Somar 1 parece um passo só, e são três: ler, somar, gravar. Se duas leem o mesmo 40, as duas gravam 41, e uma rega some.

Este código compila no modo antigo da linguagem, o Swift 5:

```swift main.swift
final class Diario { var regas = 0 }

let diario = Diario()
await withTaskGroup(of: Void.self) { grupo in
    for _ in 1...100 {
        grupo.addTask { for _ in 1...10_000 { diario.regas += 1 } }
    }
}
print("deu um milhão?", diario.regas == 1_000_000)
```

```text
deu um milhão? false
```

Regas se perderam. O número final muda a cada execução, e às vezes o defeito nem aparece no seu Mac.

## Com um actor

Troque `final class` por `actor` e dê a ele um método:

```swift main.swift
actor Diario {
    private(set) var regas = 0
    func anotar() { regas += 1 }
}

let diario = Diario()
await withTaskGroup(of: Void.self) { grupo in
    for _ in 1...100 {
        grupo.addTask { for _ in 1...10_000 { await diario.anotar() } }
    }
}
print("deu um milhão?", await diario.regas == 1_000_000)
```

```text
deu um milhão? true
```

Note os dois lados do balcão:

- **Dentro**, em `anotar`, não há `await`. O código já está no ator e mexe direto.
- **Fora**, até **ler** `regas` pede `await`, porque pode haver alguém sendo atendido.

## O balcão é vigiado pelo compilador

```swift Tela.swift
actor Diario {
    var regas = 0
}

func zerar(_ diario: Diario) async {
    diario.regas = 0
}
```

```text
Tela.swift:6:12: error: actor-isolated property 'regas' can not be mutated from a nonisolated context
1 | actor Diario {
2 |     var regas = 0
  |         `- note: mutation of this property is only permitted within the actor
3 | }
4 |
5 | func zerar(_ diario: Diario) async {
6 |     diario.regas = 0
  |            |- error: actor-isolated property 'regas' can not be mutated from a nonisolated context
  |            `- note: consider declaring an isolated method on 'Diario' to perform the mutation
7 | }
8 |
```

Mudar um campo por fora não é permitido nem com `await`. O pedido precisa passar por um **método** do ator. É uma boa regra: a mudança inteira acontece lá dentro, de uma vez.

## nonisolated: o que não precisa de fila

Um `let` de um tipo seguro não muda, e então não há o que proteger. Para métodos e contas que só usam coisas assim, escreva `nonisolated`:

```swift main.swift
actor Vaso: CustomStringConvertible {
    let nome: String
    private var umidade = 60

    init(nome: String) { self.nome = nome }

    func secar(_ pontos: Int) -> Int {
        umidade -= pontos
        return umidade
    }

    nonisolated var description: String { "Vaso de \(nome)" }
}

let vaso = Vaso(nome: "salsa")
print(vaso)
print(await vaso.secar(25))
```

```text
Vaso de salsa
35
```

O `print(vaso)` não precisou de `await`. É assim que um ator cumpre protocolos comuns, como `CustomStringConvertible`, que não sabem esperar.

## Ator, classe ou struct

| | `struct` | `class` | `actor` |
| --- | --- | --- | --- |
| Ao passar adiante | Copia | Compartilha | Compartilha |
| Mudar de vários lugares ao mesmo tempo | Cada um na sua cópia | Corrida de dados | Um por vez |
| Acesso por fora | Direto | Direto | Com `await` |
| Herança | Não | Sim | Não |

Bons atores guardam algo **compartilhado e que muda**: um cache de imagens, a fila de envios, a conexão com um banco. O que é da tela já tem dono: o [`@MainActor`](/conceitos/mainactor-em-swift).

> [!sim] Dê ao ator métodos completos
>
> `await estoque.reservar(planta)` faz tudo em uma visita ao balcão. `ler`, decidir fora e depois `gravar` são duas visitas, e alguém pode passar no meio.

> [!nao] Não transforme toda classe em ator
>
> Cada chamada por fora vira `await`, e o `await` se espalha pelo código. Se só a tela usa o objeto, marque-o com `@MainActor` e siga sem esperas.

> [!atencao] Um ator não é uma thread
>
> Ele não tem uma thread só dele. É uma **fila de espera** que usa qualquer uma das [threads do sistema](/conceitos/task-thread-e-fila-em-swift). E a fila não promete a ordem de chegada: quem tem mais [prioridade](/conceitos/prioridades-em-swift) pode passar na frente.
