> [!definicao]
>
> O **Macrobenchmark** abre o seu aplicativo **de fora**, como faria uma pessoa, repete a mesma ação várias vezes e mede: tempo de abertura, tempo de cada quadro. O **Microbenchmark** roda **uma função** em laço e mede nanossegundos e objetos criados. Os dois são testes comuns, com `@Test`, que rodam num aparelho.

> [!analogia] O treinador com cronômetro
>
> O treinador de natação cronometra a **prova inteira**: do salto à batida na borda. Dez vezes, na mesma piscina. É o macro. Se a **virada** parece lenta, ele a treina **sozinha**, trinta vezes seguidas, com outro cronômetro. É o micro. Mas ninguém ganha medalha por uma virada: se a prova não melhorou, a virada não era o problema.

```animacao
treinador-com-cronometro-kt
```

## Qual usar

| | Macrobenchmark | Microbenchmark |
| --- | --- | --- |
| Mede | Uma ação da pessoa | Uma função sua |
| Unidade | Milissegundos | Nanossegundos, e objetos criados |
| Onde roda | Num processo à parte, que controla o aplicativo | Junto do código medido |
| Exemplo no Passeador | Abrir a agenda e rolar | Calcular o resumo do dia |
| Precisa de | Aplicativo instalado, quase igual ao final | Um módulo de biblioteca com a função |

## O módulo de medidas

O macro mora num módulo próprio, com o plugin `com.android.test`. O Android Studio cria um pronto em **New Module → Benchmark**. O essencial dele:

```kotlin medidas/build.gradle.kts
plugins {
    id("com.android.test")
    id("androidx.baselineprofile")
}

android {
    namespace = "br.com.passeador.medidas"
    compileSdk = 37
    targetProjectPath = ":app"

    defaultConfig {
        minSdk = 28
        testInstrumentationRunner = "androidx.test.runner.AndroidJUnitRunner"
    }
    experimentalProperties["android.experimental.self-instrumenting"] = true
}

dependencies {
    implementation("androidx.benchmark:benchmark-macro-junit4:1.5.0")
    implementation("androidx.test.ext:junit:1.3.0")
    implementation("androidx.test.uiautomator:uiautomator:2.4.1")
}
```

- **`targetProjectPath`** é o aplicativo que será medido.
- **`self-instrumenting`** faz o teste rodar no **próprio** processo, e não dentro do aplicativo. Assim ele pode fechá-lo e abri-lo de novo.
- O plugin **`androidx.baselineprofile`**, aplicado também no `:app`, cria a variante `benchmarkRelease`: igual à final, mas instalável pelo cabo. Ele serve também para gerar o [Baseline Profile](/conceitos/baseline-profiles-em-kotlin).

## Medir a abertura

```kotlin AberturaBenchmark.kt
import androidx.benchmark.macro.CompilationMode
import androidx.benchmark.macro.StartupMode
import androidx.benchmark.macro.StartupTimingMetric
import androidx.benchmark.macro.junit4.MacrobenchmarkRule
import androidx.test.ext.junit.runners.AndroidJUnit4
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith

@RunWith(AndroidJUnit4::class)
class AberturaBenchmark {
    @get:Rule
    val regra = MacrobenchmarkRule()

    @Test
    fun aFrio() = regra.measureRepeated(
        packageName = "br.com.passeador",
        metrics = listOf(StartupTimingMetric()),
        compilationMode = CompilationMode.Partial(),
        startupMode = StartupMode.COLD,
        iterations = 10,
        setupBlock = { pressHome() },
    ) {
        startActivityAndWait()
    }
}
```

- **`setupBlock`** arruma a cena e **não** é medido. O bloco final é.
- **`StartupMode.COLD`** mata o processo antes de cada repetição. É a [abertura a frio](/conceitos/tempo-de-abertura-em-kotlin).
- **`CompilationMode.Partial()`** imita quem acabou de instalar pela loja. Trocar por `None()` mostra o pior caso.
- **`StartupTimingMetric`** devolve `timeToInitialDisplayMs`, o primeiro quadro, e `timeToFullDisplayMs`, a tela pronta, se o aplicativo avisar.

## Medir a rolagem

```kotlin RolagemBenchmark.kt
import androidx.benchmark.macro.FrameTimingMetric
import androidx.benchmark.macro.StartupMode
import androidx.benchmark.macro.junit4.MacrobenchmarkRule
import androidx.test.ext.junit.runners.AndroidJUnit4
import androidx.test.uiautomator.By
import androidx.test.uiautomator.Direction
import androidx.test.uiautomator.Until
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith

@RunWith(AndroidJUnit4::class)
class RolagemBenchmark {
    @get:Rule
    val regra = MacrobenchmarkRule()

    @Test
    fun rolarAgenda() = regra.measureRepeated(
        packageName = "br.com.passeador",
        metrics = listOf(FrameTimingMetric()),
        startupMode = StartupMode.WARM,
        iterations = 10,
        setupBlock = { startActivityAndWait() },
    ) {
        val agenda = checkNotNull(device.wait(Until.findObject(By.res("agenda")), 5_000))
        agenda.setGestureMargin(device.displayWidth / 5)
        agenda.fling(Direction.DOWN)
        agenda.fling(Direction.UP)
    }
}
```

O **UI Automator** é quem mexe na tela, de fora. Para ele achar a lista pelo nome, o aplicativo precisa mostrar as marcas de teste do Compose:

```kotlin AgendaScreen.kt
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.semantics.testTagsAsResourceId

@Composable
fun AgendaScreen(passeios: List<String>) {
    LazyColumn(Modifier.semantics { testTagsAsResourceId = true }.testTag("agenda")) {
        items(passeios) { Text(it) }
    }
}
```

`setGestureMargin` afasta o dedo da borda, para o gesto não virar o “voltar” do Android.

## Ler o resultado

A `FrameTimingMetric` entrega duas medidas, em percentis:

- **`frameDurationCpuMs`** é quanto o processador trabalhou em cada quadro.
- **`frameOverrunMs`**, do Android 12 em diante, é quanto **passou** do prazo. Negativo é folga. Positivo é soluço. Um P99 de `-1,2` quer dizer que 99 em cada 100 quadros ficaram prontos com pelo menos 1,2 ms de sobra.

Cada repetição guarda também uma gravação do sistema. Clique na **pior** e veja o porquê no [Profiler](/conceitos/android-studio-profiler) ou no [Perfetto](/conceitos/perfetto-em-kotlin).

```bash Terminal
./gradlew :medidas:connectedBenchmarkReleaseAndroidTest
```

A biblioteca **se recusa** a medir uma versão `debuggable`, um emulador ou um aparelho com pouca bateria. Não desligue esse aviso: ele existe para o número não mentir.

## O micro

Para uma função que roda muito, como a que resume os minutos por cão:

```kotlin ResumoBenchmark.kt
import androidx.benchmark.junit4.BenchmarkRule
import androidx.benchmark.junit4.measureRepeated
import androidx.test.ext.junit.runners.AndroidJUnit4
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith

fun resumo(minutosPorCao: List<Pair<String, Int>>): Map<String, Int> =
    minutosPorCao.groupingBy { it.first }.fold(0) { soma, (_, minutos) -> soma + minutos }

@RunWith(AndroidJUnit4::class)
class ResumoBenchmark {
    @get:Rule
    val regra = BenchmarkRule()

    @Test
    fun mesInteiro() {
        val passeios = List(2_000) { "cão ${it % 50}" to 10 + it % 60 }
        regra.measureRepeated { resumo(passeios) }
    }
}
```

A biblioteca cuida do que derruba quem mede à mão com `measureTime`: aquece o código antes, repete até o número assentar e **para** se o aparelho esquentar. Os dados ficam **fora** do laço, para não medir a criação deles.

> [!nao] Um micro ótimo e nada mudou
>
> Deixar `resumo` três vezes mais rápida é divertido. Se ela roda uma vez por dia e custa um décimo de milissegundo, ninguém ganhou nada. Só faça um micro de algo que o macro ou o Profiler **apontou**.

> [!atencao] Meça o caminho, não a tela vazia
>
> A agenda recém-instalada abre num instante, porque não tem passeios. Prepare no `setupBlock` a conta de exemplo com um ano de histórico. É nessa que o cliente antigo entra todo dia.
