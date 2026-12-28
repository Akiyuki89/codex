> [!definicao]
>
> Um **teste parametrizado** recebe os valores de fora: `@Test(arguments: lista)`. A biblioteca chama a função **uma vez para cada valor**, em paralelo, e dá a cada chamada o seu próprio resultado. Cada chamada se chama **caso de teste**.

> [!analogia] O degustador e a fila de taças
>
> O degustador não muda o ritual a cada vinho: olha, cheira, prova, anota. O que muda é **a taça**. A fila tem doze, e no fim há doze notas separadas. Se a sétima estiver estragada, a anotação diz “a sétima”, e as cinco seguintes são provadas do mesmo jeito. O teste é o ritual. A lista é a fila de taças.

```animacao
fila-de-tacas-sw
```

## O `for` que esconde

A regra diz quantos mililitros de água vão num vaso, pelo diâmetro e pela estação:

```swift Agua.swift
enum Estacao: String, CaseIterable { case seca, chuvosa }

func agua(diametro: Int, em estacao: Estacao) -> Int {
    let base = switch diametro {
    case ..<10: 100
    case 10..<20: 250
    case 20...30: 600
    default: 1_000
    }
    return estacao == .chuvosa ? base / 2 : base
}
```

A primeira ideia é um laço:

```swift LacoTests.swift
import Testing

@Test("água por vaso") func todos() throws {
    for (diametro, esperado) in [(8, 100), (10, 250), (20, 250), (30, 600), (40, 1_000)] {
        try #require(agua(diametro: diametro, em: .seca) == esperado)
    }
}
```

```text
✘ Test "água por vaso" recorded an issue at LacoTests.swift:5:13: Expectation failed: agua(diametro: diametro, em: .seca) == esperado
↳ agua(diametro: diametro, em: .seca) == esperado → false
↳   agua(diametro: diametro, em: .seca) → 600
↳   esperado → 250
✘ Test "água por vaso" failed after 0.001 seconds with 1 issue.
✘ Test run with 1 test in 0 suites failed after 0.001 seconds with 1 issue.
```

O laço parou no primeiro problema. Qual vaso? A mensagem mostra os 600 e os 250, e o resto é com você. E os vasos de 30 e de 40 nem foram conferidos.

## A lista vai para fora

```swift AguaTests.swift
import Testing

@Test("água por vaso", .serialized, arguments: [
    (8, 100), (10, 250), (20, 250), (30, 600), (40, 1_000),
])
func porVaso(diametro: Int, esperado: Int) {
    #expect(agua(diametro: diametro, em: .seca) == esperado)
}
```

```text
✘ Test "água por vaso" recorded an issue with 2 arguments diametro → 20, esperado → 250 at AguaTests.swift:7:5: Expectation failed: agua(diametro: diametro, em: .seca) == esperado
↳ agua(diametro: diametro, em: .seca) == esperado → false
↳   agua(diametro: diametro, em: .seca) → 600
↳   esperado → 250
✘ Test "água por vaso" with 5 test cases failed after 0.001 seconds with 1 issue.
✘ Test run with 1 test in 0 suites failed after 0.001 seconds with 1 issue.
```

Agora a falha tem endereço: **diâmetro 20, esperado 250**. Os outros quatro passaram, e o relatório conta cinco casos. No Xcode, cada um aparece como uma linha, e dá para rodar **só aquele** de novo.

E quem errou? Lendo a regra combinada (“de 10 a 20 centímetros, 250 ml”), o erro está no código: `10..<20` deixa o 20 de fora. A beirada, outra vez.

## Casos com nome

Tupla serve para dois valores. Com mais, ninguém lembra a ordem. Um `struct` conta melhor a história, e `CustomTestStringConvertible` diz como ele aparece no relatório:

```swift CasosTests.swift
import Testing

struct Caso: CustomTestStringConvertible {
    var nome: String
    var diametro: Int
    var estacao: Estacao
    var ml: Int
    var testDescription: String { nome }

    static let todos = [
        Caso(nome: "mudinha na seca", diametro: 8, estacao: .seca, ml: 100),
        Caso(nome: "mudinha na chuva", diametro: 8, estacao: .chuvosa, ml: 50),
        Caso(nome: "vaso de 20 na seca", diametro: 20, estacao: .seca, ml: 250),
        Caso(nome: "latão na chuva", diametro: 45, estacao: .chuvosa, ml: 500),
    ]
}

@Test("água", .serialized, arguments: Caso.todos) func casos(_ caso: Caso) {
    #expect(agua(diametro: caso.diametro, em: caso.estacao) == caso.ml)
}
```

```text
✘ Test "água" recorded an issue with 1 argument caso → vaso de 20 na seca at CasosTests.swift:19:5: Expectation failed: agua(diametro: caso.diametro, em: caso.estacao) == caso.ml
↳ agua(diametro: caso.diametro, em: caso.estacao) == caso.ml → false
↳   agua(diametro: caso.diametro, em: caso.estacao) → 600
↳   caso.ml → 250
✘ Test "água" with 4 test cases failed after 0.001 seconds with 1 issue.
✘ Test run with 1 test in 0 suites failed after 0.001 seconds with 1 issue.
```

“Vaso de 20 na seca” reprovou. Quem lê isso no [servidor de integração](/dominios/ci-cd) sabe o que aconteceu sem abrir o código.

## Duas listas: combinações ou pares

```swift CombinaTests.swift
import Testing

@Suite("Duas listas", .serialized) struct CombinaTests {
    @Test("na chuva nunca se rega mais do que na seca", arguments: [8, 15, 25, 45], Estacao.allCases)
    func nuncaMais(diametro: Int, estacao: Estacao) {
        #expect(agua(diametro: diametro, em: estacao) <= agua(diametro: diametro, em: .seca))
    }
    @Test("pares", arguments: zip([8, 15, 25], [100, 250, 600]))
    func pares(diametro: Int, ml: Int) {
        #expect(agua(diametro: diametro, em: .seca) == ml)
    }
}
```

```text
✔ Test "na chuva nunca se rega mais do que na seca" with 8 test cases passed after 0.001 seconds.
✔ Test "pares" with 3 test cases passed after 0.001 seconds.
✔ Suite "Duas listas" passed after 0.001 seconds.
✔ Test run with 2 tests in 1 suite passed after 0.001 seconds.
```

Duas listas separadas por vírgula dão **todas as combinações**: 4 diâmetros por 2 estações, 8 casos. Com `zip`, o primeiro anda com o primeiro, o segundo com o segundo: 3 casos. A biblioteca aceita no máximo duas listas, e isso é um favor: três listas de dez já seriam mil casos.

O `zip` para na lista mais curta, calado. Se você esquecer um esperado, o último diâmetro simplesmente não é testado. Por isso preferimos a lista de casos com nome.

## O que cabe na lista

| Fonte | Exemplo | Bom para |
| --- | --- | --- |
| Lista escrita | `arguments: [0, 1, 30, 31]` | As beiradas de uma regra |
| Enum | `arguments: Estacao.allCases` | Garantir que caso novo entra no teste sozinho |
| Intervalo | `arguments: 1...12` | Os doze meses |
| Tipos que cumprem um protocolo | Uma lista de repositórios | [Contrato](/conceitos/protocolos-como-portas-em-swift): memória e disco têm de responder igual |
| Arquivos | Os JSON guardados na pasta de testes | Respostas antigas da API que ainda precisam abrir |

A lista pode ser calculada com `try` e `await`, e só é calculada se o teste for mesmo rodar. Os valores precisam ser [`Sendable`](/conceitos/sendable-e-a-verificacao-do-swift-6), porque os casos rodam em paralelo.

Para repetir **um caso só**, o Xcode precisa reconhecê-lo da próxima vez. Isso funciona quando o tipo é `Encodable`, ou quando ele tem um `rawValue` ou um `id` que seja. Se o seu não é nenhum deles, declare `CustomTestArgumentEncodable`.

> [!sim] Comece pelos dois lados da divisa
>
> Para “até 20”, teste 19, 20 e 21. Três casos pegam o sinal trocado, que é o defeito mais comum numa regra com faixas.

> [!sim] Transforme defeito em linha
>
> Chegou uma reclamação? Acrescente o caso à lista. A lista vira a memória do time, sem teste novo para escrever.

> [!nao] Não calcule o esperado
>
> `#expect(agua(20) == base(20) / 2)` repete a conta que está sendo testada. Se a conta está errada, o teste erra junto e aprova.

> [!atencao] Teste com `if` dentro são dois testes
>
> Se um valor pede uma conferência diferente, separe. Um teste parametrizado serve para **a mesma pergunta** com valores diferentes.
