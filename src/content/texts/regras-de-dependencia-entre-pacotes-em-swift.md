> [!definicao]
>
> Entre pacotes e módulos, uma **regra de dependência** diz quem pode importar quem. As setas formam um desenho, o **grafo**, que deve correr num sentido só, das partes que mudam muito para as que mudam pouco. Parte da regra o compilador cobra. A outra parte precisa de um teste.

> [!analogia] Caixas pesadas embaixo, na mudança
>
> No caminhão, os **livros** vão embaixo e as **taças** em cima. A taça se apoia no livro. O livro nunca se apoia na taça. Duas caixas não se apoiam **uma na outra** ao mesmo tempo, porque aí não há qual pôr primeiro. E a caixa de brinquedos não fica encostada na de louça: se uma precisa sair, a outra vem junto.

```animacao
caixas-no-caminhao-sw
```

## A lei do pacote

Este é o combinado da Minha Horta, do pacote montado em [Pacotes por funcionalidade](/conceitos/pacotes-por-funcionalidade-em-swift):

| Módulo | Pode importar |
| --- | --- |
| `HortaCore` | Nenhum módulo nosso |
| `HortaDados` | `HortaCore` |
| `FeatureHoje`, `FeatureAjustes` | `HortaCore` |
| O aplicativo | Todos |

Três proibições saem daí: o centro não olha para fora, uma funcionalidade não olha para a outra, e nada olha para o aplicativo.

## O que o SwiftPM recusa

**O ciclo.** Se o centro declarar que depende dos dados, e os dados já dependem do centro, nada mais compila. A mensagem real mostra a volta:

```text
error: 'horta': cyclic dependency declaration found: FeatureAjustes -> HortaCore -> HortaDados -> HortaCore
```

Faz sentido: qual dos dois compilar primeiro?

**O import sem declarar.** Pusemos em `FeatureHoje` um arquivo `Atalho.swift` com `import FeatureAjustes`, sem mudar o `Package.swift`. Compilando do zero:

```text
FeatureHoje/Atalho.swift:1:8: error: no such module 'FeatureAjustes'
error: Build failed
```

Parece resolvido. Rodamos `swift build` **de novo**, sem mudar uma letra:

```text
Build complete! (3.82 secs)
```

Compilou. Na segunda vez, `FeatureAjustes` já estava pronto na pasta de saída, e o compilador o achou. O import proibido depende da **ordem** em que as peças ficam prontas: passa na sua máquina, e cai no servidor de integração, que começa do zero. Pior ainda foi quando o arquivo **usou** um tipo do vizinho: `swift test` parou com um erro do ligador, “undefined reference”, sem citar a regra quebrada.

Existe uma opção para isso, `--explicit-target-dependency-import-check error`. No ensaio com o Swift 6.4.4, ela acusou o erro no sistema de compilação antigo, que está de saída, e **não** no novo, que é o padrão. Por isso, não conte só com ela.

## Um teste que não depende de sorte

O próprio pacote pode conferir as suas setas. Este teste lê os arquivos de cada módulo e compara os imports com a lei:

```swift Tests/ArquiteturaTests/RegrasTests.swift
import Foundation
import Testing

private let lei: [String: Set<String>] = [
    "HortaCore": [],
    "HortaDados": ["HortaCore"],
    "FeatureHoje": ["HortaCore"],
    "FeatureAjustes": ["HortaCore"]
]
private let proibidosNoCentro: Set<String> = ["SwiftUI", "UIKit", "SwiftData", "GRDB"]

private let fontes = URL(filePath: #filePath)
    .deletingLastPathComponent().deletingLastPathComponent().deletingLastPathComponent()
    .appending(path: "Sources")

private func imports(de modulo: String) throws -> [(arquivo: String, nome: String)] {
    let pasta = fontes.appending(path: modulo)
    let arquivos = FileManager.default.enumerator(at: pasta, includingPropertiesForKeys: nil)?
        .compactMap { $0 as? URL }.filter { $0.pathExtension == "swift" } ?? []
    return try arquivos.flatMap { arquivo in
        try String(contentsOf: arquivo, encoding: .utf8)
            .matches(of: /(?m)^\s*(?:@\w+\s+|public\s+|package\s+)*import\s+(?:struct\s+|class\s+|func\s+)?(\w+)/)
            .map { (arquivo.lastPathComponent, String($0.output.1)) }
    }
}

struct RegrasTests {
    @Test(arguments: lei.keys.sorted())
    func soImportaOPermitido(_ modulo: String) throws {
        let permitidos = try #require(lei[modulo])
        for (arquivo, nome) in try imports(de: modulo) where lei[nome] != nil {
            #expect(permitidos.contains(nome), "\(modulo)/\(arquivo) não pode importar \(nome)")
        }
    }

    @Test func centroNaoConheceTelaNemBanco() throws {
        let achados = try imports(de: "HortaCore").map(\.nome).filter(proibidosNoCentro.contains)
        #expect(achados.isEmpty)
    }

    @Test func todoModuloEstaNaLei() throws {
        let pastas = try FileManager.default.contentsOfDirectory(atPath: fontes.path())
            .filter { !$0.hasPrefix(".") && $0 != "horta" }
        #expect(Set(pastas) == Set(lei.keys))
    }
}
```

O terceiro teste é o que mantém os outros honestos: quem cria um módulo novo é **obrigado** a escrever a lei dele. Com tudo no lugar, passa. Com um arquivo que só tem o `import` proibido, a falha diz exatamente onde:

```text
✘ Test soImportaOPermitido(_:) recorded an issue with 1 argument modulo → "FeatureHoje" at RegrasTests.swift:32:13: Expectation failed: permitidos.contains(nome)
↳ FeatureHoje/Atalho.swift não pode importar FeatureAjustes
✘ Test run with 3 tests in 1 suite failed after 0.003 seconds with 1 issue.
```

A frase do `#expect` é parte do teste. “`FeatureHoje/Atalho.swift` não pode importar `FeatureAjustes`” ensina quem errou, sem que ninguém precise procurar a regra num documento.

## Quando o vizinho tem o que preciso

“Hoje” precisa saber a hora do lembrete, que mora em “Ajustes”. O atalho é importar. As saídas certas:

| Situação | Saída |
| --- | --- |
| É uma **regra ou um dado** dos dois | Desce para o centro: `HoraDoLembrete` em `HortaCore` |
| É um **serviço** que o outro presta | Uma porta no centro, e o aplicativo liga as pontas |
| É **uma tela** do outro | Um fato: “pediu os ajustes”. O aplicativo abre |
| São duas linhas de texto | Copie. Duas linhas iguais custam menos que uma seta |

A segunda, em código:

```swift main.swift
// HortaCore
protocol HoraDoLembrete: Sendable { var hora: Int { get } }

// FeatureAjustes: cumpre a porta
struct Ajustes: HoraDoLembrete { var hora = 8 }

// FeatureHoje: usa a porta, sem saber de quem é
struct Cabecalho {
    let lembrete: any HoraDoLembrete
    func texto() -> String { "Próximo lembrete às \(lembrete.hora)h" }
}

// Aplicativo: o único que conhece os dois
print(Cabecalho(lembrete: Ajustes(hora: 7)).texto())
```

```text
Próximo lembrete às 7h
```

## Mostrar só o necessário

Um módulo não esconde nada se tudo é `public`. O Swift tem um nível entre `internal` e `public`, chamado **`package`**: visível para os outros alvos do **mesmo pacote**, e invisível fora dele.

| Nível | Quem enxerga |
| --- | --- |
| `internal`, o padrão | O próprio módulo |
| `package` | Os módulos do mesmo pacote |
| `public` | Todo mundo que importar |

Na Minha Horta, os dublês que os testes de vários módulos usam são `package`. As funcionalidades os enxergam, e o aplicativo não consegue usar um repositório de mentira por engano.

> [!sim] Desenhe antes de criar o módulo
>
> Escreva a linha na tabela: quem ele importa e quem vai importá-lo. Se a resposta da segunda coluna é “todos”, ele é centro, e precisa ser pequeno. Se a da primeira é “vários vizinhos”, ainda não é um módulo.

> [!nao] Não reexporte para facilitar
>
> `@_exported import HortaDados` dentro do centro faz todo mundo enxergar os dados sem importar. O sublinhado no nome avisa que não é oficial, e o teste acima nem perceberia as funcionalidades usando o que não declararam.

> [!atencao] Compile do zero uma vez por dia
>
> O servidor de integração deve compilar com a pasta `.build` vazia pelo menos numa das rodadas. É ela que pega o que o cache da sua máquina esconde.
