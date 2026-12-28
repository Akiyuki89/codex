> [!definicao]
>
> Um **signpost** é uma marca que o seu código deixa no tempo: “a importação começou aqui”, “acabou aqui”. O Instruments desenha essas marcas ao lado do processador e da memória, com o **nome que você deu**. Em Swift, quem as escreve é o **`OSSignposter`**.

> [!analogia] Fitas amarradas na trilha
>
> A trilha no mato é longa, e o mapa só diz “três horas”. Você amarra **fitas** nas árvores: vermelha onde a subida começa, vermelha onde acaba; azul no riacho. Na volta, olhando o relógio, sabe que a subida levou uma hora e o riacho, dez minutos. A fita pesa quase nada, e não muda o caminho. Se dois grupos andam juntos, cada um leva **a sua cor**, ou ninguém sabe qual fita é de quem.

```animacao
fitas-na-trilha-sw
```

## Marcar um trecho

O Time Profiler mostra funções. Só que “importar a horta” não é uma função: são cinco, com esperas no meio. O signpost dá nome a esse conjunto.

```swift Importador.swift
import os

struct Importador {
    private let fitas = OSSignposter(subsystem: "br.com.exemplo.horta", category: .pointsOfInterest)

    func importar(_ arquivo: URL) async throws -> [Planta] {
        let id = fitas.makeSignpostID()
        let trecho = fitas.beginInterval("Importar horta", id: id)
        defer { fitas.endInterval("Importar horta", trecho) }

        let dados = try await ler(arquivo)
        fitas.emitEvent("Arquivo lido", id: id)
        return try decifrar(dados)
    }
}
```

- **`beginInterval`** abre o trecho e devolve um estado, que você entrega ao **`endInterval`**. O nome precisa ser **igual** nos dois.
- **`defer`** fecha na saída, com ou sem erro. Um trecho esquecido aberto aparece sem fim.
- **`emitEvent`** marca um **instante**, sem duração.
- O nome é um texto fixo, escrito ali. O que varia vai na mensagem: `beginInterval("Importar horta", id: id, "\(quantas) plantas")`.

A categoria **`.pointsOfInterest`** tem um prêmio: os trechos aparecem na trilha *Points of Interest*, que já vem em vários modelos do Instruments. Com outra categoria, acrescente o instrumento **os_signpost** pelo botão **+**.

Para um pedaço curto e síncrono, há a forma com closure:

```swift Curto.swift
let regas = fitas.withIntervalSignpost("Ordenar regas") {
    regasSoltas.sorted { $0.quando > $1.quando }
}
```

## Trechos que correm juntos

Cinco fotos baixando ao mesmo tempo são cinco começos e cinco fins misturados. Sem identificador, quem acabou? Este modelo em Swift comum mostra a confusão:

```swift Fitas.swift
struct Marca { let nome: String; let id: Int; let comeco: Bool; let ms: Int }

/// Junta cada fim ao último começo aberto com o mesmo nome e o mesmo id.
func trechos(_ marcas: [Marca]) -> [String] {
    var abertos: [String: [Marca]] = [:]
    var prontos: [String] = []
    for marca in marcas.sorted(by: { $0.ms < $1.ms }) {
        let chave = "\(marca.nome)#\(marca.id)"
        if marca.comeco {
            abertos[chave, default: []].append(marca)
        } else if let inicio = abertos[chave]?.popLast() {
            prontos.append("\(chave): \(marca.ms - inicio.ms) ms")
        }
    }
    return prontos + abertos.values.joined().map { "\($0.nome)#\($0.id): sem fim" }
}
```

```swift main.swift
// começo e fim de três fotos, em ms: a primeira é a mais demorada
let fotos = [(comeco: 0, fim: 90), (comeco: 10, fim: 30), (comeco: 20, fim: 60)]

func marcas(comId: Bool) -> [Marca] {
    fotos.enumerated().flatMap { numero, foto in
        let id = comId ? numero + 1 : 0
        return [Marca(nome: "Foto", id: id, comeco: true, ms: foto.comeco),
                Marca(nome: "Foto", id: id, comeco: false, ms: foto.fim)]
    }
}
print("mesmo id:  ", trechos(marcas(comId: false)))
print("um id cada:", trechos(marcas(comId: true)))
```

```text
mesmo id:   ["Foto#0: 10 ms", "Foto#0: 50 ms", "Foto#0: 90 ms"]
um id cada: ["Foto#2: 20 ms", "Foto#3: 40 ms", "Foto#1: 90 ms"]
```

Com o mesmo id, as durações saíram trocadas: nenhuma foto levou 10 ms. Com um id para cada, os três números são os verdadeiros. É para isso que serve o **`makeSignpostID()`**.

## O que dá para fazer com as fitas

| Uso | Como |
| --- | --- |
| Ver o trecho ao lado do processador | Instruments, trilha *Points of Interest* |
| Contar as chamadas, que o Time Profiler não conta | A tabela do instrumento traz quantidade, mínimo, média e máximo |
| Olhar só o gesto que interessa | Selecione o trecho: as outras tabelas passam a falar só dele |
| Comparar antes e depois | O mesmo trecho nas duas gravações |
| Impedir que piore | [`XCTOSSignpostMetric`](/conceitos/testes-de-performance-com-xctest-em-swift) no teste |
| Medir nos aparelhos das pessoas | [`mxSignpost`](/conceitos/metrickit-e-xcode-organizer), do MetricKit |

## Sem espalhar o Instruments pelo código

O caso de uso não precisa saber que existe um `OSSignposter`. Uma [porta](/conceitos/protocolos-como-portas-em-swift) pequena resolve, e o teste confere quem foi medido:

```swift Cronista.swift
protocol Cronista: Sendable {
    func medir<Valor>(_ nome: StaticString, _ trabalho: () throws -> Valor) rethrows -> Valor
}

struct SemCronista: Cronista {
    func medir<Valor>(_ nome: StaticString, _ trabalho: () throws -> Valor) rethrows -> Valor { try trabalho() }
}

struct ResumirHorta {
    var cronista: any Cronista = SemCronista()
    func callAsFunction(_ ml: [Int]) -> Int {
        cronista.medir("Resumir horta") { ml.reduce(0, +) }
    }
}
```

```swift main.swift
struct CronistaDeTeste: Cronista {
    func medir<Valor>(_ nome: StaticString, _ trabalho: () throws -> Valor) rethrows -> Valor {
        print("começou:", nome)
        defer { print("acabou:", nome) }
        return try trabalho()
    }
}

print("total:", ResumirHorta(cronista: CronistaDeTeste())([200, 350, 150]))
```

```text
começou: Resumir horta
acabou: Resumir horta
total: 700
```

No aplicativo, a versão de verdade chama `withIntervalSignpost`.

> [!sim] Marque o que a pessoa percebe
>
> “Abrir a planta”, “guardar a foto”, “importar”. Cinco trechos bem escolhidos contam a história. Duzentos viram ruído.

> [!nao] Nada de dado pessoal na fita
>
> A mensagem do signpost vai para o mesmo registro do sistema que o [Logger](/conceitos/registro-de-logs-com-oslog-em-swift). Escreva quantidades e tamanhos, nunca nomes ou e-mails.

> [!atencao] Você vai encontrar o jeito antigo
>
> A função `os_signpost(.begin, log:, name:)` é de 2018 e continua funcionando. O `OSSignposter`, do iOS 15, faz o mesmo e **cobra** o par: entregar o estado errado, ou duas vezes, é detectado durante a execução.
