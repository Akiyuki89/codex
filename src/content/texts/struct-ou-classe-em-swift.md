> [!definicao]
>
> As duas criam tipos com propriedades e métodos. A **struct** é **valor**: passar adiante faz uma cópia. A **classe** é **referência**: passar adiante entrega o endereço do mesmo objeto.

> [!analogia] O jornal e o placar
>
> Você compra o **jornal** de hoje e leva para casa. Se a redação corrigir uma notícia amanhã, o seu exemplar não muda. Você pode rabiscar nele à vontade. Já no **placar do estádio**, todo mundo olha para a mesma coisa: saiu um gol, muda para quarenta mil pessoas. O jornal é a struct. O placar é a classe.

```animacao
jornal-e-placar-sw
```

## A diferença, em um exemplo

```swift main.swift
struct Jornal { var manchete = "Chove hoje" }
final class Placar { var gols = 0 }

let banca = Jornal()
var emCasa = banca
emCasa.manchete = "rabiscado"
print(banca.manchete)

let estadio = Placar()
let telao = estadio
telao.gols = 1
print(estadio.gols)
```

```text
Chove hoje
1
```

## Lado a lado

| | Struct | Classe |
| --- | --- | --- |
| Passar adiante | Copia | Divide o mesmo objeto |
| Construtor com todos os campos | De graça | Você escreve |
| Método que muda | Leva `mutating` | Sem marca |
| `let` | Trava tudo | Trava só o nome |
| `==` | De graça com `: Equatable` | Você escreve |
| Herança | Não tem | Tem |
| `deinit` | Não tem | Tem |
| Vazamento por [ciclo](/conceitos/weak-unowned-e-ciclos-de-referencia-em-swift) | Sozinha, não | Possível |
| Dividir entre tarefas | Tranquilo | Precisa de proteção |

As duas têm propriedades, métodos, extensões e seguem protocolos. Struct **não** é uma versão pobre.

## A pergunta que decide

> Se eu mudar isto aqui, a mudança **deve** aparecer lá?

- **Não.** A planta na tela de edição é um rascunho. Se a pessoa cancelar, a lista não pode ter mudado. **Struct.**
- **Sim.** A conta de quem entrou no aplicativo é uma só. Saiu numa tela, saiu em todas. **Classe.**

Uma pergunta que ajuda: isto tem **identidade**? Duas notas de dez reais são intercambiáveis, e o que importa é o valor. Duas contas de banco com o mesmo saldo não são.

## O erro que a struct evita

```swift main.swift
final class PlantaClasse {
    var nome: String
    init(_ nome: String) { self.nome = nome }
}

func telaDeEdicao(_ planta: PlantaClasse) {
    planta.nome = "Sals"
    // a pessoa desistiu e tocou em Cancelar
}

let daLista = PlantaClasse("Salsa")
telaDeEdicao(daLista)
print("Na lista:", daLista.nome)
```

```text
Na lista: Sals
```

Ninguém salvou, e a lista mudou. A tela de edição mexeu no **único** objeto que existe. Com struct, a edição receberia uma cópia, e cancelar seria jogar a cópia fora.

## Combinar as duas

O desenho mais comum em aplicativos usa uma classe por fora e structs por dentro:

```swift main.swift
struct Planta {
    var nome: String
    var umidade = 20
}

final class Horta {
    private(set) var plantas: [Planta] = []

    func plantar(_ nome: String) { plantas.append(Planta(nome: nome)) }
    func regar(em posicao: Int) { plantas[posicao].umidade += 30 }
}

let horta = Horta()
horta.plantar("Salsa")

var rascunho = horta.plantas[0]
rascunho.umidade = 999

horta.regar(em: 0)
print(horta.plantas[0].umidade)
```

```text
50
```

Existe **uma** `Horta`, e todas as telas veem a mesma. As plantas são valores: quem pega uma leva uma cópia, e o 999 do rascunho não estragou nada. Para mudar de verdade, só pelos métodos da horta.

## O roteiro

1. É uma alternativa entre casos fixos? [Enum](/conceitos/enums-com-valores-associados-em-swift).
2. É dado: algo que se mostra, salva ou envia? **Struct.**
3. Várias telas precisam ver a mesma mudança? **Classe**, em geral com [`@Observable`](/conceitos/observable-e-environment-em-swift).
4. Várias tarefas mexem ao mesmo tempo? [Actor](/conceitos/actors-em-swift).
5. A biblioteca da Apple exige, como no UIKit e no SwiftData? **Classe.**

> [!nao] Não decida por velocidade
>
> “Struct é rápida, classe é lenta” é meia verdade. Uma struct com vinte campos de texto custa mais para copiar do que um endereço. Escolha pelo **significado** e, se houver lentidão, [meça](/conceitos/struct-classe-e-custo-de-copia-em-swift).

> [!atencao] Struct com classe dentro
>
> Copiar uma struct copia os campos. Se um deles é uma classe, o que se copia é o **endereço**, e as duas cópias passam a dividir aquele objeto. A struct parece independente, e não é. Se possível, faça os campos de uma struct serem valores também.
