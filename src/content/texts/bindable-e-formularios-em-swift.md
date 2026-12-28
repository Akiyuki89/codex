> [!definicao]
>
> **`@Bindable`** permite escrever `$planta.nome` quando `planta` é um objeto [`@Observable`](/conceitos/observable-e-environment-em-swift). É o que liga um **campo de texto** a um campo do objeto. Existe desde o iOS 17.

> [!analogia] O rascunho passado a limpo
>
> Ao escrever uma carta importante, você faz primeiro um **rascunho**. Risca, troca, muda de ideia. A folha boa continua na gaveta, **intacta**. Se desistir, joga o rascunho fora, e nada aconteceu. Se gostar, **passa a limpo**. Quem escreve direto na folha boa não tem como desistir.

```animacao
passar-a-limpo-sw
```

## Ligar os campos ao objeto

```swift EditarPlanta.swift
import SwiftUI

@Observable
final class Planta {
    var nome = "Salsa"
    var solPleno = true
}

struct EditarPlanta: View {
    @Bindable var planta: Planta

    var body: some View {
        Form {
            TextField("Nome", text: $planta.nome)
            Toggle("Sol pleno", isOn: $planta.solPleno)
        }
    }
}
```

Sem o `@Bindable`, `$planta` não existe, e o compilador reclama. Se o objeto vem do ambiente, crie a ligação dentro do `body`:

```swift EditarHorta.swift
struct EditarHorta: View {
    @Environment(Horta.self) private var horta

    var body: some View {
        @Bindable var horta = horta
        TextField("Dono da horta", text: $horta.dono)
    }
}
```

A linha parece estranha e é a recomendada pela Apple. Ela cria, só ali, um nome igual com direito ao cifrão.

| O objeto está em | Para ter o `$` |
| --- | --- |
| `@State` da própria view | Já tem |
| Parâmetro recebido | `@Bindable var planta: Planta` |
| Ambiente | `@Bindable var horta = horta`, no `body` |

## O cancelar que não cancela

No primeiro exemplo, cada letra digitada já muda a planta **de verdade**. A lista atrás do formulário muda junto. Um botão “Cancelar” que só fecha a tela não desfaz nada.

A saída é o rascunho: uma [struct](/conceitos/structs-em-swift) com cópia dos dados. As regras moram nela e rodam sem tela:

```swift Rascunho.swift
import Foundation

struct RascunhoDaPlanta: Equatable {
    var nome = ""
    var diasEntreRegas = 2

    var problemas: [String] {
        var lista: [String] = []
        if nome.trimmingCharacters(in: .whitespaces).isEmpty {
            lista.append("Dê um nome à planta.")
        }
        if !(1...30).contains(diasEntreRegas) {
            lista.append("Escolha entre 1 e 30 dias.")
        }
        return lista
    }
    var podeSalvar: Bool { problemas.isEmpty }
}
```

```swift main.swift
final class Planta {
    var nome = "Salsa"
    var dias = 2
}

let planta = Planta()
var rascunho = RascunhoDaPlanta(nome: planta.nome, diasEntreRegas: planta.dias)
let original = rascunho

rascunho.nome = "  "
rascunho.diasEntreRegas = 45
print("pode salvar?", rascunho.podeSalvar, rascunho.problemas)
print("a planta ainda é", planta.nome)

rascunho = RascunhoDaPlanta(nome: "Salsa-crespa", diasEntreRegas: 3)
print("mudou algo?", rascunho != original, "| pode salvar?", rascunho.podeSalvar)
planta.nome = rascunho.nome
planta.dias = rascunho.diasEntreRegas
print("passada a limpo:", planta.nome, planta.dias)
```

```text
pode salvar? false ["Dê um nome à planta.", "Escolha entre 1 e 30 dias."]
a planta ainda é Salsa
mudou algo? true | pode salvar? true
passada a limpo: Salsa-crespa 3
```

Como é uma struct, o rascunho é uma **cópia**. Mexer nele não toca na planta. E, por ser `Equatable`, dá para saber se algo mudou.

## O formulário com rascunho

```swift FormularioDaPlanta.swift
struct FormularioDaPlanta: View {
    @Environment(\.dismiss) private var fechar
    @State private var rascunho = RascunhoDaPlanta()
    let aoSalvar: (RascunhoDaPlanta) -> Void

    var body: some View {
        NavigationStack {
            Form {
                TextField("Nome", text: $rascunho.nome)
                Stepper("A cada \(rascunho.diasEntreRegas) dias",
                        value: $rascunho.diasEntreRegas, in: 1...30)
            }
            .toolbar {
                ToolbarItem(placement: .cancellationAction) {
                    Button("Cancelar") { fechar() }
                }
                ToolbarItem(placement: .confirmationAction) {
                    Button("Salvar") {
                        aoSalvar(rascunho)
                        fechar()
                    }
                    .disabled(!rascunho.podeSalvar)
                }
            }
        }
        .interactiveDismissDisabled(rascunho != RascunhoDaPlanta())
    }
}
```

O `interactiveDismissDisabled` impede fechar a [folha](/conceitos/sheets-e-alertas-em-swift) arrastando quando há algo digitado. Repare que quem salva é **quem abriu** o formulário. A tela só devolve o rascunho.

> [!sim] Mostre o problema perto do campo
>
> Um botão apagado sem explicação irrita. Ponha a frase logo abaixo do campo, depois que a pessoa saiu dele ou tentou salvar. Um formulário que acusa erro antes da primeira letra parece briga.

> [!nao] Não use rascunho em tela de ajustes
>
> Nos Ajustes do iPhone, ligar uma chave já vale, e não há “Salvar”. Para opções soltas, edite o objeto direto. O rascunho serve quando os campos **formam um conjunto**.

> [!atencao] Ajuste o texto ao salvar, e não ao digitar
>
> Tirar espaços ou trocar letras a cada toque faz o cursor pular e atrapalha acentos e corretores. Deixe digitar livre, valide para avisar e limpe o texto na hora de passar a limpo.
