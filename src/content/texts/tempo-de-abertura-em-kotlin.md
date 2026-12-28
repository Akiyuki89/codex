> [!definicao]
>
> O **tempo de abertura** vai do toque no ícone até a pessoa poder **usar** a tela. Na abertura **a frio**, o processo ainda não existe: o Android o cria, carrega o código, monta a sua `Application`, a Activity e o primeiro quadro. O que você põe nesse caminho, todo mundo espera, todo dia.

> [!analogia] A barraca que vende enquanto monta
>
> Duas barracas chegam à feira às seis. A primeira só abre depois de pendurar a **faixa**, encher os **balões** e arrumar o **estoque**. A segunda põe a mesa, **uma** caixa de fruta e a balança, e já vende. A faixa sobe entre um cliente e outro. Às oito, as duas estão iguais. A segunda vendeu duas horas a mais.

```animacao
barraca-que-ja-vende-kt
```

## Três aberturas

| | O que já existe | Meta | O Android vitals reclama |
| --- | --- | --- | --- |
| **A frio** (*cold*) | Nada | Até 500 ms | A partir de 5 s |
| **Morna** (*warm*) | O processo, sem a Activity | Até 200 ms | A partir de 2 s |
| **Quente** (*hot*) | Tudo. É só trazer para a frente | Até 150 ms | A partir de 1,5 s |

As metas são da documentação do Android. Entre a meta e a reclamação há um deserto: um aplicativo que abre em 4 segundos não recebe aviso nenhum e irrita todo mundo.

E são dois relógios:

- **TTID** (*time to initial display*): até o **primeiro quadro**. O Android mede sozinho e escreve no [Logcat](/conceitos/logcat-e-depuracao-em-kotlin), numa linha com `Displayed`.
- **TTFD** (*time to full display*): até a tela **servir** para algo. Só você sabe quando é, e precisa avisar:

```kotlin AgendaScreen.kt
import androidx.activity.compose.ReportDrawnWhen
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable

@Composable
fun AgendaScreen(passeios: List<String>?) {
    ReportDrawnWhen { passeios != null }

    if (passeios == null) CircularProgressIndicator()
    else passeios.forEach { Text(it) }
}
```

Um TTID ótimo com um TTFD ruim é a tela que abre num instante e fica girando.

## O ladrão mais comum

A `Application` do Passeador cresceu. Cada biblioteca nova ganhou uma linha no `onCreate`. Aqui, cada peça demora um tempo inventado, para a conta ficar visível:

```kotlin Abertura.kt
import kotlinx.coroutines.*
import kotlinx.coroutines.test.currentTime
import kotlinx.coroutines.test.runTest

suspend fun banco() = delay(60)
suspend fun preferencias() = delay(30)
suspend fun mapas() = delay(180)
suspend fun estatisticas() = delay(90)

@OptIn(ExperimentalCoroutinesApi::class)
fun main() = runTest {
    var inicio = currentTime
    banco(); preferencias(); mapas(); estatisticas()
    println("tudo em fila: ${currentTime - inicio} ms")

    inicio = currentTime
    val resto = launch(start = CoroutineStart.LAZY) { estatisticas() }
    coroutineScope { launch { banco() }; launch { preferencias() } }
    println("só o necessário, junto: ${currentTime - inicio} ms")
    resto.join()
}
```

```text
tudo em fila: 360 ms
só o necessário, junto: 60 ms
```

De 360 para 60, sem deixar nenhuma peça mais rápida. Foram três perguntas, na ordem:

1. **A primeira tela precisa disso?** Mapas, não. Prepare quando a pessoa abrir o mapa, com [`by lazy`](/conceitos/lateinit-e-lazy-em-kotlin) ou com a [injeção de dependência](/conceitos/injecao-de-dependencia-com-hilt), que já cria só no uso.
2. **Pode ser depois do primeiro quadro?** Estatísticas, sim.
3. **O que sobrou precisa ser em fila?** Banco e preferências podem ir **ao mesmo tempo**, fora da thread principal.

## Quem entra sem ser convidado

Muitas bibliotecas se preparam sozinhas na abertura, por um `ContentProvider` escondido no [manifesto](/conceitos/manifesto-e-permissoes-em-kotlin) delas. Você não escreveu nada, e está pagando. Veja o manifesto final, no Android Studio, na aba **Merged Manifest**.

A biblioteca **App Startup** (`androidx.startup:startup-runtime`) junta todas numa entrada só e deixa você dizer a ordem:

```kotlin RelatorioInitializer.kt
import android.content.Context
import androidx.startup.AppInitializer
import androidx.startup.Initializer

class Relatorio(val pasta: String)

class RelatorioInitializer : Initializer<Relatorio> {
    override fun create(context: Context) = Relatorio(context.filesDir.path)
    override fun dependencies(): List<Class<out Initializer<*>>> = emptyList()
}

fun Context.relatorio(): Relatorio =
    AppInitializer.getInstance(this).initializeComponent(RelatorioInitializer::class.java)
```

A função `relatorio()` prepara a peça **na primeira vez** que alguém pede. Para isso, a entrada automática dela precisa sair do manifesto:

```xml AndroidManifest.xml
<manifest xmlns:android="http://schemas.android.com/apk/res/android"
    xmlns:tools="http://schemas.android.com/tools">
    <application>
        <provider
            android:name="androidx.startup.InitializationProvider"
            android:authorities="br.com.passeador.androidx-startup"
            android:exported="false"
            tools:node="merge">
            <meta-data
                android:name="br.com.passeador.RelatorioInitializer"
                tools:node="remove" />
        </provider>
    </application>
</manifest>
```

## A primeira tela

- **Desenhe a estrutura primeiro.** Barra, título e o lugar da lista não dependem de dado nenhum.
- **Mostre o que já está no aparelho.** A agenda de ontem, do [banco local](/conceitos/room), agora. A atualização da rede, quando chegar.
- **Uma imagem grande no topo** atrasa o primeiro quadro. Reserve o espaço e carregue depois.
- **Nada de `runBlocking`** no `onCreate`. Ele prende a thread que ia desenhar.

A janela com o ícone, que aparece antes de tudo, é a do sistema, do Android 12 em diante. Ela pode **esperar** um dado muito rápido, como saber se a pessoa está logada:

```kotlin MainActivity.kt
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.viewModels
import androidx.compose.material3.Text
import androidx.core.splashscreen.SplashScreen.Companion.installSplashScreen
import androidx.lifecycle.ViewModel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.asStateFlow

class SessaoViewModel : ViewModel() {
    private val _logado = MutableStateFlow<Boolean?>(null)
    val logado = _logado.asStateFlow()
}

class MainActivity : ComponentActivity() {
    private val sessao by viewModels<SessaoViewModel>()

    override fun onCreate(savedInstanceState: Bundle?) {
        installSplashScreen().setKeepOnScreenCondition { sessao.logado.value == null }
        super.onCreate(savedInstanceState)
        setContent { Text("Agenda") }
    }
}
```

Não use isso para esperar a **rede**. Uma pessoa sem sinal ficaria olhando o ícone.

## Ganhar sem mexer no código

Dois recursos aceleram o carregamento do próprio código e valem para quase todo aplicativo: o [R8](/conceitos/r8-e-reducao-do-aplicativo-em-kotlin), que o enxuga, e o [Baseline Profile](/conceitos/baseline-profiles-em-kotlin), que o deixa pronto antes da primeira abertura.

## Medir

O número de verdade vem do [Macrobenchmark](/conceitos/macrobenchmark-e-microbenchmark-em-kotlin), a frio, em dez repetições. Para uma olhada rápida, com o aparelho no cabo:

```bash Terminal
adb shell am start -S -W br.com.passeador/.MainActivity
```

O `-S` fecha o aplicativo antes, e o `-W` espera e mostra `TotalTime`, em milissegundos.

> [!nao] A tela de abertura com propaganda
>
> Uma Activity só com o logotipo, por dois segundos, “para dar tempo de carregar”, soma dois segundos a **toda** abertura, inclusive às que já estariam prontas. A janela do sistema já mostra o ícone, e sai sozinha.

> [!atencao] Abrir pela notificação também é abrir
>
> Muita gente entra pelo lembrete “passeio com o Rex em 10 minutos”, que leva direto à tela do passeio. Meça **esse** caminho também. Ele costuma carregar tudo o que a tela inicial carregaria, mais o passeio.
