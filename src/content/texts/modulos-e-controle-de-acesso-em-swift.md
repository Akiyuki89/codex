> [!definicao]
>
> Um **módulo** é um grupo de arquivos compilado como uma unidade: o seu aplicativo é um, e cada biblioteca é outro. **Controle de acesso** são as palavras que dizem **quem enxerga** cada parte: só o tipo, só o arquivo, o módulo ou o mundo.

> [!analogia] O restaurante
>
> O cliente anda pelo **salão** e lê o cardápio. A **cozinha** é da equipe: quem trabalha ali entra e mexe. A **despensa** tem chave, e só a cozinheira-chefe abre. Se o cliente entrasse na cozinha para pegar a faca, o restaurante não poderia mudar a faca de gaveta sem avisar a cidade inteira.

```animacao
restaurante-sw
```

## Dentro de um tipo

```swift Vaso.swift
struct Vaso {
    let planta: String
    private(set) var umidade = 50
    private var ultimosMl: [Int] = []

    init(planta: String) { self.planta = planta }

    mutating func regar(ml: Int) {
        ultimosMl.append(ml)
        umidade = min(100, umidade + ml / 10)
    }

    var media: Int {
        ultimosMl.isEmpty ? 0 : ultimosMl.reduce(0, +) / ultimosMl.count
    }
}
```

```swift main.swift
var alecrim = Vaso(planta: "Alecrim")
alecrim.regar(ml: 200)
alecrim.regar(ml: 100)
print(alecrim.umidade, alecrim.media)
```

```text
80 150
```

- `ultimosMl` é **segredo** do vaso. Amanhã você troca a lista por uma soma, e ninguém de fora percebe.
- `umidade` pode ser **lida** por todos e **mudada** só pelo vaso. É o que diz `private(set)`.

Quem tenta furar a regra é barrado:

```swift main.swift
var alecrim = Vaso(planta: "Alecrim")
alecrim.umidade = 100
print(alecrim.ultimosMl)
```

```text
main.swift:2:9: error: cannot assign to property: 'umidade' setter is inaccessible
1 | var alecrim = Vaso(planta: "Alecrim")
2 | alecrim.umidade = 100
  |         `- error: cannot assign to property: 'umidade' setter is inaccessible
3 | print(alecrim.ultimosMl)
4 |

main.swift:3:15: error: 'ultimosMl' is inaccessible due to 'private' protection level
1 | var alecrim = Vaso(planta: "Alecrim")
2 | alecrim.umidade = 100
3 | print(alecrim.ultimosMl)
  |               `- error: 'ultimosMl' is inaccessible due to 'private' protection level
4 |

Vaso.swift:4:17: note: 'ultimosMl' declared here
 2 |     let planta: String
 3 |     private(set) var umidade = 50
 4 |     private var ultimosMl: [Int] = []
   |                 `- note: 'ultimosMl' declared here
 5 |
 6 |     init(planta: String) { self.planta = planta }
```

Sem essa trava, qualquer tela poderia pôr a umidade em 900. Com ela, só existe **um caminho** para mudar, e a regra do limite mora nele.

## Os níveis

| Palavra | Quem enxerga | Uso |
| --- | --- | --- |
| `private` | O próprio tipo, e as extensões dele no mesmo arquivo | Segredos |
| `fileprivate` | Todo o arquivo | Dois tipos íntimos no mesmo arquivo |
| `internal` | O módulo inteiro. É o **padrão** | Quase tudo em um aplicativo |
| `package` | Todos os módulos do mesmo pacote | Projetos divididos em pacotes |
| `public` | Qualquer módulo que faça `import` | A vitrine de uma biblioteca |
| `open` | Igual, e ainda permite herdar e substituir | Classes feitas para serem estendidas |

Num aplicativo de um módulo só, você usa **dois**: `private` e nada.

## Módulos

`import` abre a vitrine de outro módulo:

```swift Horta.swift
import Foundation
import SwiftUI
```

O que aparece é só o que o outro marcou como `public` ou `open`. Uma biblioteca de regas ficaria assim:

```swift Rega.swift
public struct Rega {
    public let ml: Int
    let origem = "manual"

    public init(ml: Int) {
        self.ml = ml
    }
}
```

Quem importa vê `ml`, e não vê `origem`. O `init` precisou ser escrito e marcado: o construtor que o Swift cria de graça nas structs é **internal**, e não atravessa a vitrine. É o tropeço mais comum de quem monta o primeiro [pacote](/conceitos/swift-package-manager).

Separar o aplicativo em módulos faz o `internal` virar uma parede de verdade, e o compilador passa a vigiar a [arquitetura](/conceitos/regras-de-dependencia-entre-pacotes-em-swift) por você.

> [!sim] Comece fechado e abra quando pedirem
>
> Marcar `private` hoje não custa nada. Tirar o acesso de algo que quarenta arquivos já usam custa uma semana.

> [!nao] Não esconda para dificultar a vida
>
> `private` não é segurança. O código continua dentro do aplicativo, e chaves de API escondidas assim [podem ser lidas](/conceitos/chaves-que-nao-podem-ir-no-aplicativo-em-swift). Ele serve para organizar, e não para trancar.

> [!atencao] Testes enxergam o internal
>
> Com `@testable import Horta`, os testes veem o que é `internal`, e continuam sem ver o que é `private`. Se dá vontade de testar algo privado, teste pelo caminho público que o usa. Se for impossível, aquela parte pede para virar um tipo próprio.
