> [!definicao]
>
> Um **`AsyncStream`** é uma [`AsyncSequence`](/conceitos/asyncsequence-em-swift) pronta, que você **alimenta de fora**. Quem tem a notícia chama `yield`. Quem espera faz `for await`. Os dois não precisam se conhecer nem andar no mesmo ritmo.

> [!analogia] A caixa de correio do portão
>
> O carteiro passa quando quer e **deixa** a carta. Você **recolhe** quando chega em casa. Se ele passar três vezes antes, haverá três cartas esperando. Dá para combinar outra coisa: “do jornal, só me interessa o de hoje; jogue o velho fora”. E a caixa é de **uma casa**: se duas pessoas recolherem, cada carta vai para uma só.

```animacao
caixa-do-portao-sw
```

## Deixar e recolher

`makeStream` devolve as duas pontas:

```swift main.swift
let (leituras, caixa) = AsyncStream.makeStream(of: Int.self)

caixa.yield(62)
caixa.yield(48)
caixa.finish()
caixa.yield(10)

for await umidade in leituras {
    print("umidade:", umidade)
}
print("caixa fechada")
```

```text
umidade: 62
umidade: 48
caixa fechada
```

- `yield` não espera e pode ser chamado de **qualquer lugar**, até de código comum, sem `async`.
- `finish` avisa que acabou. Sem ele, o laço espera para sempre.
- O 10 veio depois do `finish` e foi ignorado.

## Ligar um sensor

O caso real é uma peça que avisa **muitas vezes**. Uma [continuation](/conceitos/continuations-em-swift) não serve, porque só acorda uma vez. O padrão é este:

```swift main.swift
import Foundation

final class Sensor: @unchecked Sendable {
    var aoLer: (@Sendable (Int) -> Void)?
    private var ligado = false
    func ligar() {
        ligado = true
        for (i, valor) in [62, 48, 31, 20].enumerated() {
            DispatchQueue.main.asyncAfter(deadline: .now() + 0.03 * Double(i + 1)) {
                if self.ligado { self.aoLer?(valor) }
            }
        }
    }
    func desligar() { ligado = false; print("sensor desligado") }
}

func umidades(de sensor: Sensor) -> AsyncStream<Int> {
    AsyncStream { caixa in
        sensor.aoLer = { caixa.yield($0) }
        caixa.onTermination = { _ in sensor.desligar() }
        sensor.ligar()
    }
}

func acompanhar() async {
    for await valor in umidades(de: Sensor()) {
        print(valor)
        if valor < 40 { break }
    }
}

await acompanhar()
print("fim")
```

```text
62
48
31
sensor desligado
fim
```

`onTermination` roda quando o laço para, seja por `finish`, por `break` ou porque a [tarefa foi cancelada](/conceitos/task-e-cancelamento-em-swift). É o lugar de desligar o que você ligou. Sem ele, o sensor gasta bateria depois de a tela fechar.

## Quando a caixa enche

Se ninguém recolhe, os valores se acumulam. O padrão é guardar **todos**. A política de espera (*buffering policy*) muda isso:

```swift main.swift
func recolher(_ politica: AsyncStream<Int>.Continuation.BufferingPolicy) async -> [Int] {
    let (leituras, caixa) = AsyncStream.makeStream(of: Int.self, bufferingPolicy: politica)
    for valor in 1...6 { caixa.yield(valor) }
    caixa.finish()
    return await leituras.reduce(into: []) { $0.append($1) }
}

print("todas:     ", await recolher(.unbounded))
print("as novas 2:", await recolher(.bufferingNewest(2)))
print("as velhas 2:", await recolher(.bufferingOldest(2)))
```

```text
todas:      [1, 2, 3, 4, 5, 6]
as novas 2: [5, 6]
as velhas 2: [1, 2]
```

| Política | Joga fora | Bom para |
| --- | --- | --- |
| `.unbounded` | Nada | Poucos eventos, e todos importam |
| `.bufferingNewest(1)` | O antigo | Posição no mapa, umidade: só o agora interessa |
| `.bufferingOldest(n)` | O que chega com a caixa cheia | Raro: os primeiros é que valem |

Um sensor que mede cem vezes por segundo e uma tela lenta, com `.unbounded`, enchem a memória aos poucos.

## Quando pode dar errado

`AsyncThrowingStream` aceita um erro no fim: `caixa.finish(throwing: erro)`. O laço passa a ser `for try await`, e o erro sai por ele.

## Dois ouvintes, cartas divididas

```swift main.swift
let (leituras, caixa) = AsyncStream.makeStream(of: Int.self)

func ouvir() async -> Int {
    var total = 0
    for await _ in leituras { total += 1 }
    return total
}

async let tela = ouvir()
async let grafico = ouvir()
for valor in 1...100 { caixa.yield(valor) }
caixa.finish()
print("tela + gráfico =", await tela + grafico)
```

```text
tela + gráfico = 100
```

Foram cem leituras, e a **soma** dos dois ouvintes deu cem. Nenhum viu todas. Para ter dois ouvintes, crie um `AsyncStream` para cada um, ou guarde o valor em um objeto [`@Observable`](/conceitos/observable-e-environment-em-swift) e deixe as telas lerem dele.

> [!sim] Ligue dentro, desligue no onTermination
>
> Quem usa a sua função só escreve `for await`. Não precisa saber que há um sensor, nem lembrar de apagá-lo.

> [!nao] Não use para guardar estado
>
> “Qual é a umidade agora?” é uma pergunta para uma variável. A caixa entrega o que **chega**, e quem abriu a porta depois não vê o que já foi recolhido.

> [!atencao] O yield responde
>
> Ele devolve um valor que quase ninguém lê: `.enqueued(remaining:)`, `.dropped(…)` ou `.terminated`. Registrar os `.dropped` mostra, em produção, que a caixa está pequena.
