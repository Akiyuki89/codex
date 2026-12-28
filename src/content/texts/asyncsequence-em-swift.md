> [!definicao]
>
> Uma **`AsyncSequence`** é uma sequência em que os itens **chegam com o tempo**: linhas de um arquivo, avisos do sistema, leituras de um sensor. Você a percorre com **`for await`**, um laço que espera cada item.

> [!analogia] A esteira de malas
>
> No aeroporto, você para em frente à esteira. Vem uma mala, você olha, não é a sua, e **espera a próxima**. Ninguém pede que todas as malas do voo cheguem antes para mostrar a primeira. Quando a sua aparece, você **vai embora**, mesmo com a esteira girando. E quando a luz apaga, acabou.

```animacao
esteira-de-malas-sw
```

## O laço que espera

O sensor do vaso manda uma leitura de vez em quando:

```swift main.swift
struct Leituras: AsyncSequence, AsyncIteratorProtocol {
    var restantes: [Int]

    mutating func next() async throws -> Int? {
        guard !restantes.isEmpty else { return nil }
        try await Task.sleep(for: .milliseconds(30))
        return restantes.removeFirst()
    }

    func makeAsyncIterator() -> Leituras { self }
}

for try await umidade in Leituras(restantes: [62, 48, 31]) {
    print("umidade:", umidade)
}
print("sensor desligado")
```

```text
umidade: 62
umidade: 48
umidade: 31
sensor desligado
```

O tipo parece com uma [sequência comum](/conceitos/criar-a-sua-propria-sequencia-em-swift). A diferença está em `next()`: ele é `async`. Devolver `nil` quer dizer “acabou”.

O `try` aparece porque esta sequência **pode falhar**. Se `next()` lançar um erro, o laço termina na hora, e o erro sai por ele.

## Três jeitos de sair

1. A sequência devolve `nil`: o laço termina.
2. Você encontra o que queria e escreve `break`.
3. Vem um erro, ou a [tarefa é cancelada](/conceitos/task-e-cancelamento-em-swift) e a sequência respeita isso.

```swift main.swift
for try await umidade in Leituras(restantes: [62, 48, 31, 90]) {
    if umidade < 40 {
        print("regar agora:", umidade)
        break
    }
}
```

```text
regar agora: 31
```

A leitura 90 nunca foi pedida. A mala apareceu, e o passageiro foi embora.

## Filtrar sem esperar tudo

```swift main.swift
let secas = Leituras(restantes: [62, 31, 48, 25, 12])
    .filter { $0 < 40 }
    .map { "vaso seco: \($0)%" }
    .prefix(2)

for try await aviso in secas { print(aviso) }
```

```text
vaso seco: 31%
vaso seco: 25%
```

Nada roda até o `for` começar. Cada item passa por toda a fila de ajustes e só então vem o próximo. É a ideia das [coleções preguiçosas](/conceitos/colecoes-preguicosas-em-swift), com espera no meio.

Para juntar tudo em uma lista, some os itens com `reduce`:

```swift main.swift
let todas = try await Leituras(restantes: [62, 48, 31]).reduce(into: [Int]()) { $0.append($1) }
print(todas)
```

```text
[62, 48, 31]
```

Só faça isso com sequências que **acabam**.

## As que a Apple já entrega

| Sequência | Entrega | Desde |
| --- | --- | --- |
| `url.lines` | As linhas de um arquivo ou de uma resposta da rede | iOS 15 |
| `URLSession.shared.bytes(from:)` | Os bytes, conforme chegam | iOS 15 |
| `NotificationCenter.default.notifications(named:)` | Avisos do sistema | iOS 15 |
| `Observations { }` | As mudanças de um objeto [`@Observable`](/conceitos/observable-e-environment-em-swift) | iOS 26 |

Com um arquivo de regas de muitos megabytes, `lines` lê aos poucos em vez de carregar tudo na memória:

```swift Importar.swift
func importar(_ arquivo: URL) async throws {
    for try await linha in arquivo.lines {
        let campos = linha.split(separator: ";")
        guard campos.count == 2 else { continue }
        horta.registrar(planta: String(campos[0]), data: String(campos[1]))
    }
}
```

`Observations` acompanha uma conta feita com dados observáveis. Ela entrega o valor de agora e depois um novo a cada mudança:

```swift main.swift
import Observation

@MainActor @Observable final class Horta { var secas = 0 }

let horta = Horta()
let ouvinte = Task {
    for await quantas in Observations({ horta.secas }) {
        print("vasos secos:", quantas)
        if quantas == 2 { break }
    }
}

for novo in 1...2 {
    try await Task.sleep(for: .milliseconds(50))
    horta.secas = novo
}
await ouvinte.value
```

```text
vasos secos: 0
vasos secos: 1
vasos secos: 2
```

## O laço sem fim

Avisos do sistema **não acabam**. O código depois de um `for await` desses só roda se houver `break` ou cancelamento:

```swift Avisos.swift
func acompanhar() async {
    for await _ in NotificationCenter.default.notifications(named: .NSCalendarDayChanged) {
        await horta.atualizarRegasDoDia()
    }
    print("só chega aqui se a tarefa for cancelada")
}
```

Chame-o em um [`.task`](/conceitos/task-onappear-e-onchange-em-swift) da tela, que cancela sozinho ao fechar. Dois laços sem fim não cabem na mesma função, um depois do outro: o segundo nunca começaria. Dê uma tarefa a cada um.

> [!sim] Use quando os itens importam um a um
>
> Barra de progresso, conversa que chega aos pedaços, leituras de sensor. O código se lê como um laço comum.

> [!nao] Não use para uma resposta só
>
> Se vem um valor e acabou, é uma [função assíncrona](/conceitos/funcoes-assincronas-em-swift). A sequência só acrescentaria um laço de uma volta.

> [!atencao] O laço é uma fila de um
>
> Enquanto o corpo do `for` trabalha, o próximo item não é pedido. Se tratar cada leitura leva dois segundos e elas chegam a cada um, o atraso cresce. Quem decide o que fazer com o acúmulo é a origem. No [`AsyncStream`](/conceitos/asyncstream-em-swift), essa escolha é sua.
