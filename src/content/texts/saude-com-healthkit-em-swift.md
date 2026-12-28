> [!definicao]
>
> O **HealthKit** é o cofre de saúde do iPhone e do Apple Watch. Nele moram passos, batimentos, sono, treinos e muito mais, vindos de vários aplicativos. Com a permissão da pessoa, o seu aplicativo **lê** e **grava** nesse cofre, um tipo de dado por vez.

> [!analogia] O prontuário liberado folha a folha
>
> O prontuário fica com o paciente, e não com o médico. Ao novo dentista, ele mostra **só a folha da alergia**. Ao treinador, só a do coração. E há uma delicadeza: se o treinador pede a folha dos remédios e o paciente não quer mostrar, ele não diz “não deixo”. Ele diz **“não há nada aqui”**. O segredo de que existe algo a esconder também é dele.

```animacao
folha-a-folha-sw
```

## Faz sentido usar?

A Apple só aceita o HealthKit em aplicativos com **propósito de saúde ou exercício**, claro na tela e na descrição da loja. Um diário de plantas, sozinho, não tem esse propósito. A Minha Horta ganhou uma área chamada **Horta em movimento**, que registra o trabalho no jardim como atividade física. É essa área, e só ela, que usa o HealthKit.

Há outras regras duras: os dados não servem para anúncio, não podem ser vendidos, e o aplicativo precisa de uma política de privacidade.

## Pedir, tipo por tipo

Ligue a capacidade **HealthKit** e escreva os dois motivos: `NSHealthShareUsageDescription`, para ler, e `NSHealthUpdateUsageDescription`, para gravar. Sem eles, o pedido **encerra** o aplicativo.

```swift CofreDeSaude.swift
import HealthKit

struct CofreDeSaude {
    let cofre: HKHealthStore

    static var existe: Bool { HKHealthStore.isHealthDataAvailable() }

    func pedir() async throws {
        try await cofre.requestAuthorization(
            toShare: [HKObjectType.workoutType()],
            read: [HKQuantityType(.stepCount)]
        )
    }
}
```

Peça **só** o que a tela usa. Uma folha com vinte interruptores assusta, e com razão.

## O silêncio não é um não

Esta é a parte que mais confunde. Se a pessoa nega a **leitura**, o HealthKit não conta. Ele devolve **nada**, como se o dado não existisse. Para **gravar**, você consegue saber, com `authorizationStatus(for:)`.

| O que a consulta devolveu | O que pode ter acontecido |
| --- | --- |
| Um valor | Há dados, e você pode ver |
| Vazio | A pessoa negou, **ou** não há dados. Não dá para saber |

O texto da tela precisa caber nos dois casos:

```swift main.swift
enum Leitura { case semCofre, vazia, passos(Int) }

func recado(_ leitura: Leitura) -> String {
    switch leitura {
    case .semCofre:
        "Este aparelho não guarda dados de saúde."
    case .vazia:
        "Nenhum passo por aqui. Se você esperava ver algo, confira em Ajustes o acesso da Minha Horta à Saúde."
    case .passos(let total):
        "\(total) passos hoje. Boa caminhada entre os vasos!"
    }
}

for leitura in [Leitura.passos(3480), .vazia, .semCofre] { print(recado(leitura)) }
```

```text
3480 passos hoje. Boa caminhada entre os vasos!
Nenhum passo por aqui. Se você esperava ver algo, confira em Ajustes o acesso da Minha Horta à Saúde.
Este aparelho não guarda dados de saúde.
```

Escrever “você negou o acesso” seria um chute, e muitas vezes errado.

## Somar os passos de hoje

O iPhone conta passos. O relógio também. Somar tudo na mão contaria a **mesma** caminhada duas vezes. A consulta de estatística junta as fontes direito:

```swift PassosDeHoje.swift
extension CofreDeSaude {
    func passosDeHoje() async throws -> Int? {
        let inicio = Calendar.current.startOfDay(for: .now)
        let hoje = HKQuery.predicateForSamples(withStart: inicio, end: .now)
        let consulta = HKStatisticsQueryDescriptor(
            predicate: .quantitySample(type: HKQuantityType(.stepCount), predicate: hoje),
            options: .cumulativeSum
        )
        let resultado = try await consulta.result(for: cofre)
        return resultado?.sumQuantity().map { Int($0.doubleValue(for: .count())) }
    }
}
```

- **`HKQuantityType(.stepCount)`** é o tipo: passos.
- **`.cumulativeSum`** pede a soma. Para batimentos, seria a média: somar batimentos não quer dizer nada.
- **`doubleValue(for: .count())`** pede a unidade. Todo valor de saúde tem uma, e pedir a errada, como metros para passos, derruba o aplicativo.

Para um [gráfico](/conceitos/graficos-com-swift-charts) da semana, a irmã `HKStatisticsCollectionQueryDescriptor` devolve um total por dia numa consulta só.

## Gravar uma manhã de trabalho

```swift MutiraoNaHorta.swift
extension CofreDeSaude {
    func gravarMutirao(de inicio: Date, ate fim: Date) async throws {
        let configuracao = HKWorkoutConfiguration()
        configuracao.activityType = .other
        configuracao.locationType = .outdoor

        let registro = HKWorkoutBuilder(healthStore: cofre, configuration: configuracao, device: .local())
        try await registro.beginCollection(at: inicio)
        try await registro.addMetadata([HKMetadataKeyWorkoutBrandName: "Horta em movimento"])
        try await registro.endCollection(at: fim)
        _ = try await registro.finishWorkout()
    }
}
```

O treino aparece no aplicativo Saúde com o nome da Minha Horta. Grave só o que **aconteceu**. Uma estimativa inventada de calorias entra na mesma conta que o médico da pessoa pode ler.

## O que mais muda o plano

| Situação | O que fazer |
| --- | --- |
| Aparelho bloqueado | O cofre está cifrado. Ler em segundo plano pode falhar, e gravar funciona |
| Acesso só aos dados recentes | A pessoa pode limitar o período. No iOS 27, `getEarliestAuthorizedSampleDate(for:completion:)` diz desde quando |
| Dados novos enquanto o app está fechado | `HKObserverQuery` com `enableBackgroundDelivery` |
| Treino ao vivo, com batimentos | `HKWorkoutSession`, no [Apple Watch](/conceitos/apple-watch-em-swift) e, desde o iOS 26, também no iPhone |

> [!sim] Não copie o cofre
>
> Leia quando precisar mostrar. Se guardar os passos no seu banco ou no servidor, você passa a responder por um dado de saúde: proteção, exclusão e consentimento.

> [!nao] Nada de diagnóstico
>
> “Você andou 3 mil passos” é um fato. “Seu coração está fraco” é um diagnóstico, exige outra responsabilidade e pode assustar alguém à toa.

> [!atencao] Peça com contexto e siga em frente
>
> Mostre primeiro a área, com um exemplo do gráfico, e um botão “Conectar à Saúde”. E deixe o registro manual sempre ali: quem não quer abrir o prontuário também cuida da horta.
