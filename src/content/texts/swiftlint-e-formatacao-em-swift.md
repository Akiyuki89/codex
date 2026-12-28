> [!definicao]
>
> O **formatador** reescreve o código sempre com o mesmo desenho: espaços, recuo, quebra de linha. O ***lint*** (“fiapo”, em inglês) **não reescreve**: ele lê e avisa sobre trechos que costumam dar problema, como um `try!`. Em Swift, os dois mais usados são o **swift-format**, da própria linguagem, e o **SwiftLint**, da comunidade.

> [!analogia] O jardineiro da cerca viva
>
> O jardineiro passa a tesoura na cerca, e ela fica reta, sem discussão sobre cada galho. Isso é o formatador. Mas ele também **para e avisa**: “aqui tem um galho seco”, “aqui tem um ninho de vespas”. Isso é o *lint*. Aparar ele faz sozinho. O galho seco, alguém precisa decidir.

```animacao
cerca-viva-sw
```

## Por que automatizar

Sem ferramenta, a revisão de código vira conversa sobre espaço e chave. Quem revisa cansa, e o `try!` que derruba o aplicativo passa batido. Com ferramenta, a parte chata já vem resolvida, e sobra atenção para a [regra de sede](/conceitos/o-que-testar-em-cada-camada-em-swift).

## O formatador que já está aí

O **swift-format** vem com o Swift 6 e, portanto, com o Xcode 16 em diante. Este arquivo compila, e dói de ler:

```text Diario.swift, antes
import UIKit
import Foundation

struct Rega{
  var planta:String;var litros : Double
}

func total( regas:[Rega] )->Double {
      var soma = 0.0
      regas.forEach { soma += $0.litros }
      return soma
}
```

```bash
swift format --in-place Diario.swift
```

```text Diario.swift, depois
import Foundation
import UIKit

struct Rega {
    var planta: String
    var litros: Double
}

func total(regas: [Rega]) -> Double {
    var soma = 0.0
    regas.forEach { soma += $0.litros }
    return soma
}
```

Ele ordenou os `import`, separou as duas variáveis e acertou os espaços. O recuo de quatro veio do nosso ajuste; o padrão dele é dois. O arquivo se chama `.swift-format`, fica na raiz do projeto e é um JSON:

```json .swift-format
{
  "version": 1,
  "lineLength": 100,
  "indentation": { "spaces": 4 }
}
```

O comando `lint` confere **sem mexer**. Com `--strict`, ele termina com erro se achar algo, e é assim que o servidor usa:

```bash
swift format lint --strict --recursive Sources
```

```text
Diario.swift:2:1: warning: [OrderedImports] sort import statements lexicographically
Diario.swift:5:20: warning: [DoNotUseSemicolons] remove ';' and move the next statement to a new line
Diario.swift:10:13: warning: [ReplaceForEachWithForLoop] replace use of '.forEach { ... }' with for-in loop
Diario.swift:4:12: warning: [Spacing] add 1 space
```

Esse é só o começo da lista. A terceira linha é diferente. Trocar `forEach` por `for` muda o código, e não só o desenho. Isso ele **aponta**, mas não faz.

## O que procura defeito

O **SwiftLint** tem mais de duzentas regras. Instale com `brew install swiftlint` ou, melhor para o time, como [pacote](/conceitos/swift-package-manager), que trava a mesma versão para todos:

```text Package.swift
.package(url: "https://github.com/SimplyDanny/SwiftLintPlugins", exact: "0.65.1")
```

No Xcode, acrescente `SwiftLintBuildToolPlugin` à fase **Run Build Tool Plug-ins** do target. Os avisos aparecem na linha do código, como os do compilador.

```text Sources/Diario.swift
import Foundation

class diario {
    var regas : [Int] = []
    var aoSalvar: (() -> Void)?

    func resumo(_ dados: Data) -> String {
        let nomes = try! JSONDecoder().decode([String].self, from: dados)
        if (nomes.count == 0) { return "nenhuma planta" }
        print("achei", nomes)
        return nomes.first! + " e mais \(nomes.count - 1)"
    }
}
```

O que a versão 0.65.1 respondeu, com duas regras extras ligadas. Encurtamos as frases; o nome da regra está entre parênteses, no fim:

```text swiftlint lint
Diario.swift:4:14: warning: Colons should be next to the identifier (colon)
Diario.swift:9:9: warning: `if` … shouldn't unnecessarily wrap their conditionals (control_statement)
Diario.swift:9:19: error: Prefer checking `isEmpty` over comparing `count` to zero (empty_count)
Diario.swift:8:21: error: Force tries should be avoided (force_try)
Diario.swift:11:27: warning: Force unwrapping should be avoided (force_unwrapping)
Diario.swift:3:7: error: Type name 'diario' should start with an uppercase character (type_name)
Done linting! Found 6 violations, 3 serious in 1 file.
```

Duas valem o ingresso: o `try!` e a [exclamação](/conceitos/o-perigo-da-exclamacao-em-swift) derrubam o aplicativo no dia em que o servidor mandar algo diferente.

O comando `swiftlint --fix` consertou três sozinho: os dois-pontos, os parênteses e o `count == 0`. O resto pede alguém pensando.

## O arquivo do time

```text .swiftlint.yml
included:
  - Sources
opt_in_rules:            # regras que vêm desligadas
  - empty_count
  - force_unwrapping
disabled_rules:          # destas o swift-format já cuida
  - colon
  - trailing_comma
line_length: 120
function_body_length:
  warning: 50
  error: 100
custom_rules:
  sem_print:
    name: "Use o Logger"
    regex: '\bprint\('
    match_kinds: identifier
    message: "print não chega ao relatório do aparelho: use o Logger."
    severity: warning
```

A regra própria (`custom_rules`) é um padrão de texto. É boa para combinados do time, como usar o [`Logger`](/conceitos/registro-de-logs-com-oslog-em-swift), ou proibir `import SwiftUI` na [pasta do domínio](/conceitos/a-regra-da-dependencia-em-swift).

As que mais rendem, das que já vêm ligadas:

| Regra | Aponta | Padrão |
| --- | --- | --- |
| `force_try`, `force_cast` | `try!` e `as!` | Erro |
| `cyclomatic_complexity` | Função com caminhos demais | Aviso acima de 10, erro acima de 20 |
| `function_body_length` | Função comprida | Aviso acima de 50 linhas, erro acima de 100 |
| `line_length` | Linha comprida | Aviso acima de 120 letras |
| `todo` | `// TODO` esquecido | Aviso |

Vale ligar também `force_unwrapping`, `empty_count` e `weak_delegate`.

## A exceção, escrita

Às vezes a regra está certa e o caso é outro. Desligue **numa linha**, dizendo por quê:

```swift Endereco.swift
import Foundation

enum Endereco {
    // Texto fixo, conferido por teste.
    // swiftlint:disable:next force_unwrapping
    static let api = URL(string: "https://api.exemplo.br")!
}

print(Endereco.api.host() ?? "sem host")
```

```text
api.exemplo.br
```

## Num projeto que já tem mil avisos

Ligar tudo num projeto antigo dá uma parede amarela, e parede amarela ninguém lê. Grave uma **linha de base** (*baseline*): a fotografia dos avisos de hoje.

```bash
swiftlint --write-baseline divida.json
swiftlint --baseline divida.json --strict
```

A segunda linha ignora o que estava na foto e **reprova só o que é novo**. No nosso arquivo de exemplo, os seis avisos sumiram e o comando terminou bem. A dívida diminui aos poucos, e não cresce mais.

Para a formatação, faça o contrário: rode uma vez no projeto **inteiro**, num pedido de revisão só disso, sem nenhuma outra mudança. Depois anote o número desse *commit* no arquivo `.git-blame-ignore-revs`, para o histórico de cada linha continuar mostrando quem a escreveu de verdade.

## Onde rodar

| Lugar | O quê | Por quê |
| --- | --- | --- |
| Editor | Formatar com um atalho | Ninguém pensa em espaço |
| Antes do *commit* | Formatar os arquivos mudados | Termina em segundos |
| [Servidor](/conceitos/ci-cd-com-xcode-cloud) | `lint --strict` dos dois | É o único lugar que ninguém pula |

> [!sim] Um dono para cada assunto
>
> Se o swift-format cuida do desenho, desligue no SwiftLint as regras de espaço e vírgula. Duas ferramentas discordando fazem o arquivo mudar para sempre.

> [!sim] Trave a versão
>
> Versão nova traz regra nova. Se cada computador tem uma, o código passa em um e reprova no outro.

> [!nao] Não rode `--fix` a cada compilação
>
> Ele reescreve o arquivo enquanto você digita, e o *lint* foi feito para código que já compila. Rode antes do *commit*.

> [!atencao] Passar no lint não é estar certo
>
> Ele vê a **forma** do código. A regra de sede com `>` no lugar de `>=` passa sem um aviso: quem pega é o [teste](/conceitos/swift-testing).
