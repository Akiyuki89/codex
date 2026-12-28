> [!definicao]
>
> **Navegação com tipos** é descrever cada destino do aplicativo com um **tipo seu**, em geral um [enum](/conceitos/enums-com-valores-associados-em-swift). Cada caso traz **só os dados que aquela tela pede**. Quem navega escreve `.planta(7)`, e não um texto solto.

> [!analogia] A passagem com o destino impresso
>
> Na rodoviária, a passagem traz **o destino, a data e a poltrona**. O motorista não precisa perguntar nada. Não existe passagem para “algum lugar”, nem passagem de leito sem número de leito: o guichê **não imprime**. Se alguém entrasse no ônibus com um bilhete escrito à mão, “me leve pra lá”, a viagem parava na plataforma.

```animacao
passagem-impressa-sw
```

## O enum de rotas

```swift Rota.swift
enum Rota: Hashable {
    case planta(Int)
    case regas(planta: Int, mes: Int)
    case ajustes
}
```

Leia como uma lista de passagens. Para ver as regas, é preciso dizer **de qual planta** e **de que mês**. `.regas` sem os dois não compila.

A pilha usa uma lista delas:

```swift Navegacao.swift
import SwiftUI

struct Navegacao: View {
    @State private var caminho: [Rota] = []

    var body: some View {
        NavigationStack(path: $caminho) {
            TelaDaHorta()
                .navigationDestination(for: Rota.self) { rota in
                    switch rota {
                    case .planta(let id):
                        DetalheDaPlanta(id: id)
                    case .regas(let planta, let mes):
                        HistoricoDeRegas(planta: planta, mes: mes)
                    case .ajustes:
                        TelaDeAjustes()
                    }
                }
        }
    }
}
```

Em qualquer tela, um toque é `NavigationLink("Salsa", value: Rota.planta(7))`. Quem toca não sabe **qual tela** vai abrir. Só sabe o destino.

## O compilador lembra por você

Amanhã você cria o caso `.fotos(Int)`. O `switch` fica incompleto, e o projeto **não compila** até alguém dizer qual é a tela:

```swift Destino.swift
enum Rota: Hashable {
    case planta(Int)
    case ajustes
    case fotos(Int)
}

func titulo(_ rota: Rota) -> String {
    switch rota {
    case .planta(let id): "Planta \(id)"
    case .ajustes: "Ajustes"
    }
}
```

```text
Destino.swift:8:5: error: switch must be exhaustive
 6 |
 7 | func titulo(_ rota: Rota) -> String {
 8 |     switch rota {
   |     |- error: switch must be exhaustive
   |     `- note: add missing case: '.fotos(_)'
 9 |     case .planta(let id): "Planta \(id)"
10 |     case .ajustes: "Ajustes"
```

Com textos soltos, como `"fotos/7"`, a falha só apareceria no toque.

## Perguntas que o caminho responde

Como o caminho é uma lista de valores comuns, a lógica de navegação roda **sem tela**:

```swift main.swift
struct Navegador {
    private(set) var caminho: [Rota] = []

    mutating func abrir(_ rota: Rota) {
        guard caminho.last != rota else { return }
        caminho.append(rota)
    }
    mutating func voltar(ate rota: Rota) {
        guard let i = caminho.lastIndex(of: rota) else { return }
        caminho.removeSubrange((i + 1)...)
    }
}

var navegador = Navegador()
navegador.abrir(.planta(7))
navegador.abrir(.planta(7))
print("dois toques rápidos:", navegador.caminho.count, "tela")

navegador.abrir(.regas(planta: 7, mes: 9))
navegador.abrir(.ajustes)
navegador.voltar(ate: .planta(7))
print("voltei até:", navegador.caminho)
```

```text
dois toques rápidos: 1 tela
voltei até: [main.Rota.planta(7)]
```

O `guard` do `abrir` resolve um defeito comum: dois toques rápidos empilham a mesma tela duas vezes. Quando a navegação cresce, este tipo sai da view e vira [uma peça própria](/conceitos/navegacao-fora-das-views-em-swift).

## E o NavigationPath?

`NavigationPath` é uma lista que aceita **tipos diferentes** misturados: uma `Planta`, depois um `Int`, depois um `Canteiro`. Cada tipo ganha o seu `navigationDestination(for:)`.

| | `[Rota]` | `NavigationPath` |
| --- | --- | --- |
| Tipos | Um só, o seu enum | Qualquer `Hashable` |
| Ler o que há dentro | Sim | Só a **quantidade** |
| Esquecer uma tela | Erro de compilação | Só se descobre rodando |
| Bom para | Um aplicativo | Módulos que não se conhecem |

Comece pelo enum. O `NavigationPath` ajuda quando [pacotes separados](/conceitos/pacotes-por-funcionalidade-em-swift) empilham telas sem dividir um tipo.

> [!sim] Um enum por aba
>
> Em um aplicativo com [abas](/conceitos/tabview-em-swift), cada uma tem a sua pilha. Dê um enum a cada: `RotaDaHorta`, `RotaDaLoja`. Um único com quarenta casos vira a lista telefônica que ninguém lê.

> [!nao] Não ponha closures na rota
>
> `case editar(aoSalvar: () -> Void)` não compila como `Hashable`, porque funções não se comparam. A rota diz **aonde ir**. Quem salva é o modelo, que as duas telas enxergam.

> [!atencao] O id pode não existir mais
>
> A rota `.planta(7)` guarda um número, e a planta 7 pode ter sido apagada em outro aparelho. A tela de detalhe precisa saber dizer “esta planta não existe mais”, com um jeito de voltar.
