> [!definicao]
>
> Uma **macro** é uma ordem que o compilador troca por **código Swift**, antes de compilar. Ela lê o trecho onde foi escrita e gera o resto. Você não escreve a parte repetida, e ela continua sendo **conferida** como qualquer código.

> [!analogia] O escrevente do cartório
>
> Você diz ao escrevente: “procuração, para a Ana, venda do carro”. Ele preenche **três páginas** com as fórmulas de sempre. Você não decorou nada daquilo, e o papel que sai é um documento comum: dá para **ler, conferir e contestar**. Ele não assina por você nem muda o que você disse. Só escreve o que faltava.

```animacao
escrevente-sw
```

## As que você vai usar

| Macro | Escreve por você |
| --- | --- |
| `@Observable` | O código que avisa a tela quando um campo muda |
| `@Model` | A ligação de uma classe com o banco do SwiftData |
| `#Preview { }` | O registro da prévia de uma tela |
| `@Test` e `#expect(…)` | O teste e a mensagem que mostra os valores |
| `#Predicate { }` | Um filtro que o banco de dados entende |

O sinal diz o tipo:

- **`#nome`**, avulsa (*freestanding*): fica no lugar de um valor ou de uma declaração.
- **`@nome`**, anexada (*attached*): gruda em um tipo, função ou campo e acrescenta coisas a ele.

## Ver o que ela escreveu

Este é o `@Observable` em uma classe de um campo:

```swift main.swift
import Observation

@Observable final class Horta {
    var plantas = 0
}

let horta = Horta()
horta.plantas += 1
print(horta.plantas)
```

```text
1
```

No Xcode, clique com o botão direito em `@Observable` e escolha **Expand Macro**. No terminal, a opção `-Xfrontend -dump-macro-expansions` do `swiftc` mostra o mesmo. Um pedaço do que apareceu no Swift 6.4.4:

```text Gerado pela macro, trecho
get {
  access(keyPath: \.plantas)
  return _plantas
}
set {
  guard shouldNotifyObservers(_plantas, newValue) else {
    _plantas = newValue
    return
  }
  withMutation(keyPath: \.plantas) {
    _plantas = newValue
  }
}
```

O campo virou uma [propriedade calculada](/conceitos/propriedades-e-observadores-em-swift). Ler anota quem leu. Escrever avisa, e só se o valor **mudou**. Você teria de escrever isso para cada campo, sem errar nenhum.

## Escrever uma

Uma macro é um **programa** que roda durante a compilação. Por isso ela mora em um pacote próprio. O Swift cria o esqueleto:

```bash
mkdir Etiquetas && cd Etiquetas
swift package init --type macro
swift build
```

A nossa vai ler os campos de uma struct e escrever uma `etiqueta` com todos. São duas partes. A **declaração**, que os outros importam:

```swift Etiquetas.swift
@attached(member, names: named(etiqueta))
public macro ComEtiqueta() =
    #externalMacro(module: "EtiquetasMacros", type: "ComEtiqueta")
```

`member` diz que ela acrescenta algo **dentro** do tipo, e `names` promete o nome do que será criado. A **implementação** usa o `swift-syntax`, a biblioteca que entende código Swift como dados:

```swift EtiquetasMacro.swift
import SwiftSyntax
import SwiftSyntaxBuilder
import SwiftSyntaxMacros

public struct ComEtiqueta: MemberMacro {
    public static func expansion(
        of node: AttributeSyntax,
        providingMembersOf tipo: some DeclGroupSyntax,
        conformingTo protocols: [TypeSyntax],
        in context: some MacroExpansionContext
    ) throws -> [DeclSyntax] {
        guard tipo.is(StructDeclSyntax.self) else {
            throw MacroExpansionErrorMessage("@ComEtiqueta só funciona em structs")
        }
        let campos = tipo.memberBlock.members
            .compactMap { $0.decl.as(VariableDeclSyntax.self) }
            .flatMap(\.bindings)
            .map(\.pattern.trimmedDescription)

        let partes = campos.map { "\($0): \\(\($0))" }.joined(separator: ", ")
        return ["var etiqueta: String { \"\(raw: partes)\" }"]
    }
}
```

Ela recebe a struct já desmontada, pega os campos, junta os nomes e devolve **uma linha de Swift**. No mesmo arquivo, o esqueleto já traz a lista de macros do pacote. Usando:

```swift main.swift
@ComEtiqueta
struct Planta {
    let nome: String
    var altura: Int
}

print(Planta(nome: "Salsa", altura: 15).etiqueta)
```

```text
nome: Salsa, altura: 15
```

E a recusa que escrevemos aparece como erro de compilação comum:

```swift main.swift
@ComEtiqueta
class Regador {
    let ml = 1000
}
```

```text
main.swift:1:1: error: @ComEtiqueta só funciona em structs (from macro 'ComEtiqueta')
 1 | @ComEtiqueta
   | `- error: @ComEtiqueta só funciona em structs (from macro 'ComEtiqueta')
 2 | class Regador {
 3 |     let ml = 1000
```

O pacote foi montado com o `swift-syntax` 604.0.0. A primeira compilação levou cerca de um minuto, porque ele inteiro é compilado junto.

## Antes de escrever a sua

| Tente primeiro | Quando basta |
| --- | --- |
| Função | A repetição é de **contas** |
| [Extensão de protocolo](/conceitos/programacao-orientada-a-protocolos-em-swift) | A repetição é de **métodos** iguais |
| [Property wrapper](/conceitos/property-wrappers-em-swift) | A repetição é ao **ler e gravar** um campo |
| Macro | É preciso **ler os campos** do tipo, ou gerar declarações |

> [!nao] Não aceite macro de qualquer um
>
> Ela é um programa que roda na sua máquina durante a compilação. O Xcode pede para confiar em cada pacote de macros. Antes de aceitar, veja de quem é.

> [!atencao] O erro que aponta para o nada
>
> Quando o código **gerado** não compila, a mensagem cita um arquivo que você não tem, com nome começado por `@__swiftmacro_`. Expanda a macro e leia o que ela escreveu. Quase sempre o motivo está no seu tipo: um campo sem valor inicial ou um nome que já existia.
