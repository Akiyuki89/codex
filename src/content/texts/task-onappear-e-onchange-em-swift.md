> [!definicao]
>
> São os lugares para o **trabalho** de uma tela, aquilo que não é descrição. **`.task`** roda código [assíncrono](/conceitos/funcoes-assincronas-em-swift) enquanto a view existe. **`.onAppear`** roda algo rápido ao aparecer. **`.onChange`** roda quando um valor muda.

> [!analogia] A luz da geladeira
>
> Você abre a porta, e a luz **acende**. Fecha, e ela **apaga**. Ninguém precisa se lembrar de apagar, porque a luz está presa à porta. O `.task` é essa luz: começa com a tela e **para com ela**. Uma lanterna ligada e esquecida lá dentro gastaria a pilha até o fim, com a porta fechada.

```animacao
luz-da-geladeira-sw
```

## Carregar ao abrir

```swift TelaDaHorta.swift
import SwiftUI

struct TelaDaHorta: View {
    @State private var plantas: [Planta] = []
    let servidor: Servidor

    var body: some View {
        List(plantas) { Text($0.nome) }
            .task {
                do {
                    plantas = try await servidor.plantas()
                } catch {
                    // mostrar o erro
                }
            }
    }
}
```

O trabalho começa **antes de a view aparecer**. Se a pessoa volta antes de terminar, o SwiftUI pede o [cancelamento](/conceitos/task-e-cancelamento-em-swift). Você não guarda a tarefa em variável nenhuma.

O `.task` existe desde o iOS 15.

## Recomeçar quando algo muda

A pessoa digita “to”, “tom”, “toma”. Cada letra pede uma busca, e a anterior perdeu o sentido. O `.task(id:)` **cancela a antiga e começa outra**:

```swift Busca.swift
struct Busca: View {
    @State private var texto = ""
    @State private var achados: [String] = []

    var body: some View {
        List(achados, id: \.self) { Text($0) }
            .searchable(text: $texto)
            .task(id: texto) {
                do {
                    try await Task.sleep(for: .milliseconds(300))
                    achados = try await procurar(texto)
                } catch {}
            }
    }
}
```

O campo de busca só aparece quando a lista está dentro de uma [`NavigationStack`](/conceitos/navigationstack-em-swift), que ficou de fora do exemplo. A espera no começo é o truque: enquanto a pessoa digita, cada tarefa morre **dormindo**, antes de incomodar o servidor. O mesmo mecanismo em Swift comum:

```swift main.swift
func procurar(_ texto: String) async {
    do {
        try await Task.sleep(for: .milliseconds(200))
        print("servidor: busco “\(texto)”")
    } catch {
        print("cancelada: “\(texto)”")
    }
}

var atual: Task<Void, Never>?
for texto in ["to", "tom", "toma"] {
    atual?.cancel()
    atual = Task { await procurar(texto) }
    try await Task.sleep(for: .milliseconds(50))
}
await atual?.value
```

```text
cancelada: “to”
cancelada: “tom”
servidor: busco “toma”
```

Três letras, **um** pedido. Mais sobre isso em [busca na lista](/conceitos/busca-na-lista-em-swift).

## Reagir a uma mudança

```swift Rega.swift
struct Rega: View {
    @State private var mililitros = 200

    var body: some View {
        Stepper("\(mililitros) ml", value: $mililitros, step: 50)
            .onChange(of: mililitros) { antes, agora in
                print("de \(antes) para \(agora)")
            }
    }
}
```

A closure pode receber o valor **antigo e o novo**, ou nada. É a forma do iOS 17. A anterior, com um parâmetro só, está obsoleta. Com `initial: true`, ela roda também na primeira vez.

## Qual usar

| Situação | Use |
| --- | --- |
| Baixar, ler do banco, esperar | `.task` |
| Refazer a busca quando o texto muda | `.task(id:)` |
| Ajuste imediato ao aparecer | `.onAppear` |
| Largar algo ao sair | `.onDisappear` |
| Um valor mudou e outro lugar precisa saber | `.onChange` |
| O aplicativo foi para o fundo | `.onChange(of: fase)` |

O último usa o ambiente. A fase da cena é `active`, `inactive` ou `background`:

```swift GuardarAoSair.swift
struct TelaPrincipal: View {
    @Environment(\.scenePhase) private var fase
    let guardar: () -> Void

    var body: some View {
        Text("Minha Horta")
            .onChange(of: fase) {
                if fase == .background { guardar() }
            }
    }
}
```

Em `background`, conte com o fim próximo: o sistema pode encerrar o aplicativo logo depois. Guarde **nessa hora**.

> [!sim] Prefira task a onAppear com Task
>
> `.onAppear { Task { await carregar() } }` cria uma tarefa solta, que ninguém cancela quando a tela some. O `.task` faz o mesmo e cancela sozinho.

> [!nao] Não use onChange para calcular
>
> “Quando a lista mudar, atualize o total” é um estado a mais e um atraso a mais. O total é uma [propriedade calculada](/conceitos/propriedades-e-observadores-em-swift). Deixe o `onChange` para efeitos: tocar um som, gravar, avisar o servidor.

> [!atencao] Cancelamento chega como erro
>
> Quando a tela some, o `await` em andamento costuma lançar um erro. Se o seu `catch` mostra “Falha na rede”, a pessoa pode ver a mensagem só por ter voltado depressa. Trate o cancelamento à parte, como em [Task e cancelamento](/conceitos/task-e-cancelamento-em-swift).
