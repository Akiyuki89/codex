> [!definicao]
>
> O código Kotlin compartilhado é compilado para o iPhone como um **framework**, o formato de biblioteca da Apple. O projeto do **Xcode** o inclui, e o **Swift** o usa com um `import`. Entre as duas linguagens há uma tradução, e ela perde alguns detalhes. Este artigo mostra quais.

> [!analogia] O brinquedo importado
>
> O brinquedo é ótimo, e o **manual** veio em outra língua, **traduzido**. Dá para montar. Só que o passo 4 diz “aperte a orelha”, que na língua original era “a **borda**”. A peça está certa, a tradução é que tropeçou. Uma fábrica cuidadosa **revisa** a tradução antes de pôr na caixa, para a criança não travar no passo 4.

```animacao
manual-traduzido-kt
```

## O caminho até o Xcode

**Do Kotlin ao aplicativo**

```fluxo
O Gradle compila o commonMain e o iosMain
Sai um framework chamado Compartilhado
O Xcode chama o Gradle antes de compilar o Swift
O Swift faz import Compartilhado
```

No Xcode, em *Build Phases*, há um passo de script **antes** da compilação do Swift:

```bash Run Script
cd "$SRCROOT/.."
./gradlew :compartilhado:embedAndSignAppleFrameworkForXcode
```

É preciso também **desligar** a opção *User Script Sandboxing*, que impede o script de ler a pasta do projeto. O assistente do Kotlin Multiplatform já cria os dois.

Isso é a **integração direta**: mudou o Kotlin, o próximo *Run* do Xcode já traz. A outra opção é publicar o framework como um pacote do **Swift Package Manager**. O time do iPhone só atualiza a versão e nem instala o Gradle.

## Como aparece no Swift

Do lado do Kotlin, a `Cobranca`, do [recibo](/conceitos/kotlin-multiplatform), e uma agenda:

```kotlin commonMain/Agenda.kt
import kotlin.coroutines.cancellation.CancellationException
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow

class SemRede : Exception("sem internet")

class Agenda {
    private val _passeios = MutableStateFlow(emptyList<Passeio>())
    val passeios: StateFlow<List<Passeio>> = _passeios.asStateFlow()

    @Throws(SemRede::class, CancellationException::class)
    suspend fun sincronizar(comRede: Boolean = true) {
        delay(50)
        if (!comRede) throw SemRede()
        _passeios.value = listOf(Passeio("Rex", 40), Passeio("Bia", 25))
    }
}
```

Do lado do Swift, pelo caminho clássico:

```swift Uso.swift
import Compartilhado

let cobranca = Cobranca(centavosPorMinuto: 150)
let rex = Passeio(cao: "Rex", minutos: 40)
print(ReaisKt.reais(centavos: cobranca.valor(passeio: rex)))

let agenda = Agenda()
do {
    try await agenda.sincronizar(comRede: true)
} catch {
    print("não deu: \(error.localizedDescription)")
}
```

Classe vira classe, `suspend` vira `async`, e os nomes dos parâmetros aparecem na chamada, como é costume em Swift. Os tropeços da tradução:

| Kotlin | No Swift | O que fazer |
| --- | --- | --- |
| Função fora de classe, em `Reais.kt` | `ReaisKt.reais(...)` | Aceitar, ou pôr numa classe |
| Valor padrão de parâmetro | **Some**: é preciso passar todos | Oferecer uma versão curta |
| `Int` | `Int32`, e `Long` vira `Int64` | Converter na borda |
| `Int?` | `KotlinInt?`, um objeto | Evitar nulo em número |
| `sealed interface` | O `switch` não sabe se cobriu tudo | Swift export ou a ferramenta SKIE |
| `Flow` | Um objeto difícil de usar | Uma ponte, logo abaixo |

## O erro que derruba

Em Kotlin, qualquer função pode lançar exceção, sem avisar. Em Swift, a função **declara** que pode falhar. Se uma exceção chega ao Swift sem declaração, o aplicativo **fecha**.

Por isso o **`@Throws(SemRede::class, CancellationException::class)`** na `sincronizar`. Só as listadas viram um erro que o `catch` do Swift pega. Uma função `suspend` sem `@Throws` entrega só o cancelamento. Qualquer outra derruba tudo.

Uma saída melhor, em regra de negócio, é não lançar: devolva um resultado com [`sealed class`](/conceitos/erros-com-sealed-class-em-kotlin), e o Swift trata os casos.

## A ponte para o Flow

Um [`StateFlow`](/conceitos/stateflow-e-sharedflow-em-kotlin) não tem equivalente em Objective-C. Uma função pequena, no `iosMain`, resolve:

```kotlin iosMain/ParaOSwift.kt
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.cancel
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.launch

class Assinatura internal constructor(private val escopo: CoroutineScope) {
    fun cancelar() = escopo.cancel()
}

fun <T : Any> observar(fluxo: Flow<T>, aCadaValor: (T) -> Unit): Assinatura {
    val escopo = CoroutineScope(SupervisorJob() + Dispatchers.Main)
    escopo.launch { fluxo.collect(aCadaValor) }
    return Assinatura(escopo)
}
```

O Swift passa uma função e guarda a `Assinatura`. Ao fechar a tela, chama `cancelar()`. Se esquecer, a coleta continua viva, e a tela não sai da memória.

A ferramenta **SKIE**, da Touchlab, gera isso sozinha: `Flow` vira `AsyncSequence`, e `sealed` vira um `enum` que o `switch` confere.

## Swift export: sem a escala

O caminho clássico passa pelo **Objective-C**, a linguagem anterior da Apple, e é nessa escala que os detalhes se perdem. O **Swift export** gera Swift direto. Entrou em **Beta** no Kotlin 2.5:

```kotlin build.gradle.kts
kotlin {
    iosArm64()
    iosSimulatorArm64()

    export {
        @OptIn(ExperimentalSwiftExportDsl::class)
        swift {
            moduleName = "Compartilhado"
            rootPackage = "passeador"
            xcodeIntegration { }
        }
    }
}
```

No script do Xcode, a tarefa passa a ser `embedSwiftExportForXcode`. Com ele, `reais(centavos:)` fica sem o `ReaisKt`, `Int?` é `Int32?`, e `Flow` já chega como `AsyncSequence`.

| Fique no clássico se | Vá para o Swift export se |
| --- | --- |
| O aplicativo atende iOS anterior ao 18 | O mínimo já é o iOS 18 |
| Há código em Objective-C ou CocoaPods | É tudo Swift |
| Não dá para mexer nas chamadas agora | O projeto está começando |

Não ligue os dois no mesmo aplicativo: iriam **duas cópias** do Kotlin.

## O que fazer sem um Mac

Num Linux ou Windows, dá para escrever o `iosMain` e **conferir os tipos**: o compilador conhece o `UIKit` e o `Foundation`. Os trechos em Kotlin daqui passaram por essa conferência num Linux. Montar o framework, abrir o simulador e assinar só acontecem no macOS com processador da Apple. Desde o Kotlin 2.5, os Macs com processador Intel não servem mais.

> [!nao] Mostrar tudo ao Swift
>
> Cada classe `public` entra no framework e na lista de sugestões do Xcode. Marque com `internal` o que é só do Kotlin. O time do iPhone agradece uma lista curta, e o pacote fica menor.

> [!atencao] Revise do lado de lá
>
> Abra o cabeçalho gerado, ou escreva dez linhas de Swift que usem a sua biblioteca, **antes** de dar a tarefa por feita. É o equivalente a ler o manual traduzido. E convide alguém do time do iPhone para dizer o que soa estranho.
