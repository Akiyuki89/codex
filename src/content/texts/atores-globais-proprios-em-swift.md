> [!definicao]
>
> Um **ator global** é um [ator](/conceitos/actors-em-swift) do qual existe **um só** no programa inteiro, e cujo nome vira uma **marca**. Você a põe em classes, funções e variáveis espalhadas por vários arquivos, e todas passam a **dividir a mesma vez**. O [`@MainActor`](/conceitos/mainactor-em-swift) é o mais famoso. Você pode criar o seu.

> [!analogia] A sala de ensaio do bairro
>
> O bairro tem **uma** sala de ensaio. O coral, a banda e o grupo de teatro usam a mesma chave. Se o coral está lá dentro, a banda espera. E **quem já está dentro** não precisa bater na porta para chamar o colega do lado. A sala não é de nenhum grupo: é um lugar que todos combinaram de usar.

```animacao
sala-de-ensaio-sw
```

## Criar

São duas linhas: a marca `@globalActor` e um `shared`, o único exemplar:

```swift Banco.swift
@globalActor
actor Banco {
    static let shared = Banco()
}

@Banco final class TabelaDePlantas {
    private var nomes: [Int: String] = [:]
    func gravar(_ id: Int, _ nome: String) { nomes[id] = nome }
    func nome(_ id: Int) -> String? { nomes[id] }
}

@Banco final class TabelaDeRegas {
    private var regas: [(planta: Int, ml: Int)] = []
    func gravar(planta: Int, ml: Int) { regas.append((planta, ml)) }
    func total(de planta: Int) -> Int {
        regas.filter { $0.planta == planta }.reduce(0) { $0 + $1.ml }
    }
}
```

## Quem está dentro conversa direto

```swift main.swift
@Banco final class Relatorio {
    private let plantas = TabelaDePlantas()
    private let regas = TabelaDeRegas()

    func anotar(_ id: Int, _ nome: String, ml: Int) {
        plantas.gravar(id, nome)
        regas.gravar(planta: id, ml: ml)
    }

    func linha(_ id: Int) -> String {
        "\(plantas.nome(id) ?? "?"): \(regas.total(de: id)) ml"
    }
}

let relatorio = Relatorio()
await relatorio.anotar(1, "Salsa", ml: 200)
await relatorio.anotar(1, "Salsa", ml: 150)
print(await relatorio.linha(1))
```

```text
Salsa: 350 ml
```

Repare em `anotar`: duas classes diferentes, **nenhum `await`**. As duas gravações acontecem na mesma visita, e ninguém entra no meio. Se cada tabela fosse um `actor` separado, haveria um `await` entre as linhas. Nessa brecha, outra tarefa poderia ler a planta sem a rega. É a [reentrância](/conceitos/reentrancia-em-actors-em-swift).

De fora, a tela espera na porta, como em qualquer ator:

```swift Tela.swift
@MainActor func mostrar(_ tabela: TabelaDePlantas) {
    print(tabela.nome(1) ?? "?")
}
```

```text
Tela.swift:2:18: error: call to global actor 'Banco'-isolated instance method 'nome' in a synchronous main actor-isolated context [#ActorIsolatedCall]
  |          `- note: calls to instance method 'nome' from outside of its actor context are implicitly asynchronous
   :
1 | @MainActor func mostrar(_ tabela: TabelaDePlantas) {
2 |     print(tabela.nome(1) ?? "?")
  |                  `- error: call to global actor 'Banco'-isolated instance method 'nome' in a synchronous main actor-isolated context [#ActorIsolatedCall]
3 | }
4 |

[#ActorIsolatedCall]: <https://docs.swift.org/compiler/documentation/diagnostics/actor-isolated-call>
```

## Marcar uma função solta

A marca também cabe em uma função, em uma closure e em uma variável estática:

```swift main.swift
@globalActor actor Banco { static let shared = Banco() }

enum Conexoes {
    @Banco static var abertas = 0
}

@Banco func abrir() -> Int {
    Conexoes.abertas += 1
    return Conexoes.abertas
}

await withTaskGroup(of: Void.self) { grupo in
    for _ in 1...50 { grupo.addTask { _ = await abrir() } }
}
print(await abrir())

let resumo = Task { @Banco in "abertas: \(Conexoes.abertas)" }
print(await resumo.value)
```

```text
51
abertas: 51
```

Uma `static var` sem dono não compila no modo Swift 6. Com a marca, ela tem um.

## Preciso de um?

| Situação | Use |
| --- | --- |
| Um objeto com estado dividido | `actor` comum |
| Estado que a tela mostra | `@MainActor` |
| **Vários** tipos que precisam mudar juntos, fora da tela | Um ator global seu |
| Uma biblioteca que só aceita uma thread | Um ator global seu |

O segundo motivo é comum com bancos de dados e processamento de áudio: a peça exige que todas as chamadas venham do mesmo lugar.

> [!sim] Dê o nome do lugar, e não da tarefa
>
> `@Banco` e `@Audio` dizem **onde** o código roda. `@Rapido` ou `@Fundo` não dizem quem é protegido, e em um mês ninguém lembra.

> [!nao] Não crie um por classe
>
> Cinco atores globais são cinco salas. Cada conversa entre elas volta a pedir `await`, e você perde a vantagem que buscava.

> [!atencao] Marcar não é o mesmo que sair da tela
>
> `@Banco` tira o trabalho da thread principal, sim. Mas é **uma vez só**: se uma consulta demora três segundos lá dentro, todas as outras esperam na porta. Para contas pesadas e independentes, use [`@concurrent`](/conceitos/mainactor-em-swift).
