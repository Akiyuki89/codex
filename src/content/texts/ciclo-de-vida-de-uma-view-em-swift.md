> [!definicao]
>
> O **ciclo de vida** é o caminho de uma view: **aparecer**, **atualizar-se** e **sumir**. No SwiftUI, a struct que você escreve **não é** a tela. Ela é a descrição. Ela pode ser criada dezenas de vezes enquanto a tela, para o usuário, é a mesma.

> [!analogia] A planta de papel e a casa
>
> O arquiteto imprime a planta da casa **quantas vezes** for preciso: mudou uma porta, sai outra folha. Ninguém demole a casa por causa disso. Os pedreiros comparam a folha nova com a anterior e mexem **só na porta**. Os móveis continuam onde estavam. A struct é o papel. A tela é a casa, e o estado são os móveis.

```animacao
planta-e-casa-sw
```

## O papel e a casa, em código

Um modelo em Swift comum separa as duas coisas. A struct `Contador` nasce de novo a cada volta. O valor mora em outro lugar, e por isso não zera:

```swift main.swift
final class LugarNaTela { var regas = 0 }

struct Contador {
    let titulo: String
    let estado: LugarNaTela
    init(titulo: String, estado: LugarNaTela) {
        print("init    papel novo para \(titulo)")
        self.titulo = titulo
        self.estado = estado
    }
    func body() -> String { "\(titulo): \(estado.regas) regas" }
}

let lugar = LugarNaTela()
for titulo in ["Salsa", "Salsa", "Salsinha"] {
    let papel = Contador(titulo: titulo, estado: lugar)
    print("body   ", papel.body())
    lugar.regas += 1
}
```

```text
init    papel novo para Salsa
body    Salsa: 0 regas
init    papel novo para Salsa
body    Salsa: 1 regas
init    papel novo para Salsinha
body    Salsinha: 2 regas
```

Três papéis, e a contagem seguiu. No SwiftUI, quem faz o papel de `LugarNaTela` é o [`@State`](/conceitos/state-e-binding-em-swift).

## As fases

**Do nascimento ao fim**

```fluxo
Quem está em cima cria a struct: roda o init
O SwiftUI prepara o lugar e o estado inicial
Roda o body, e sai a descrição
Roda o onAppear, e o task começa
A tela aparece
Algo que o body leu mudou: struct nova, body de novo, só a diferença é aplicada
A view sai da tela: roda o onDisappear, e o task é cancelado
O lugar é descartado, junto com o estado
```

A documentação garante que o `onAppear` termina antes do primeiro quadro desenhado. O momento exato, segundo ela, **depende do tipo** de view.

## O que faz o body rodar de novo

- Um `@State` ou `@Binding` **lido** por ele mudou.
- Uma propriedade de um objeto [`@Observable`](/conceitos/observable-e-environment-em-swift) **lida** por ele mudou.
- Um valor do ambiente que ele usa mudou.
- Quem está em cima se refez e entregou **parâmetros diferentes**.

Rodar o `body` não é o mesmo que redesenhar. Se a descrição saiu igual, nada muda na tela.

## Trabalho dentro do body

O erro clássico é fazer conta cara, ou criar objetos, na descrição:

```swift ListaDeVasos.swift
import SwiftUI

struct ListaDeVasos: View {
    let vasos: [Planta]

    var body: some View {
        let ordenados = vasos.sorted { $0.nome < $1.nome }
        let leitor = DateFormatter()
        List(ordenados) { vaso in
            Text("\(vaso.nome), \(leitor.string(from: vaso.ultimaRega))")
        }
    }
}
```

A lista é ordenada, e o formatador é criado, a **cada** passada. Quanto isso pesa? Contando as chamadas em Swift comum:

```swift main.swift
struct Contagem {
    var vezes = 0
    mutating func ordenar(_ v: [String]) -> [String] {
        vezes += 1
        return v.sorted()
    }
}
let vasos = ["Tomate", "Alface", "Salsa"]

var noBody = Contagem()
for _ in 1...60 { _ = noBody.ordenar(vasos) }
print("dentro do body, 60 passadas:", noBody.vezes, "ordenações")

var guardada = Contagem()
let prontos = guardada.ordenar(vasos)
for _ in 1...60 { _ = prontos }
print("guardada ao mudar a lista:  ", guardada.vezes, "ordenação")
```

```text
dentro do body, 60 passadas: 60 ordenações
guardada ao mudar a lista:   1 ordenação
```

Com três vasos, tanto faz. Com três mil e uma [animação](/conceitos/animacoes-e-transicoes-em-swift) rodando, trava. Guarde a lista pronta no modelo e refaça só quando os vasos mudarem.

## Descobrir por que rodou

Para uma investigação rápida, a primeira linha do `body` pode ser `let _ = Self._printChanges()`. Ela escreve no console **o que mudou**. O sublinhado no nome avisa: é ferramenta de investigação, e deve sair antes de publicar. Para medir tempo, use o [Instruments](/conceitos/instruments-em-swift).

> [!sim] Quebre a view para refazer menos
>
> Se o relógio que muda a cada segundo está no mesmo `body` que a lista, a lista entra na conta a cada segundo. Tire o relógio para uma struct dele. Só ela se refaz.

> [!nao] Não comece trabalho no init
>
> A struct pode ser criada sem nunca aparecer. Um pedido de rede no `init` sai várias vezes, ou sai por uma tela que ninguém abriu. O lugar é o [`.task`](/conceitos/task-onappear-e-onchange-em-swift).

> [!atencao] Aparecer não acontece uma vez só
>
> Trocar de aba e voltar, ou abrir uma tela por cima e fechar, pode chamar `onAppear` de novo. Se o trabalho deve ser feito uma única vez, confira antes: “já carreguei?”.
