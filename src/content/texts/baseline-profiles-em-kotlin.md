> [!definicao]
>
> Um **Baseline Profile** é um arquivo dentro do aplicativo com a lista das classes e funções usadas nos **caminhos mais importantes**: abrir, rolar a agenda, entrar num passeio. Na instalação, o Android **compila** essa lista antes. Sem ela, o código roda devagar nas primeiras vezes, até o aparelho descobrir sozinho o que é importante.

> [!analogia] Os ingredientes picados na véspera
>
> No restaurante, os pedidos começam ao meio-dia. O cozinheiro que **ainda vai picar** a cebola serve o primeiro prato à uma. O bom cozinheiro olha a lista dos pratos **mais pedidos** e pica **só** o que eles usam, na noite anterior. Não pica a geladeira inteira: daria trabalho, ocuparia espaço e metade iria para o lixo.

```animacao
picado-na-vespera-kt
```

## Por que a primeira vez é lenta

O aplicativo chega ao aparelho como **bytecode**, instruções para uma máquina virtual. O Android tem três jeitos de rodá-las:

| Jeito | Como é | Velocidade |
| --- | --- | --- |
| **Interpretar** | Lê e executa, uma instrução por vez | Lento |
| **JIT**, na hora | Percebe que uma função roda muito e a compila durante o uso | Rápido, depois de esquentar |
| **AOT**, antes | Já está compilada quando chega a vez dela | Rápido desde o começo |

A diferença entre as pontas é grande. Rodamos o mesmo cálculo na JVM de um computador com Linux, que também interpreta e compila: 25 microssegundos por vez com o JIT aquecido, e **1.150** com a máquina presa no modo de interpretar. No Android os números são outros. O princípio é esse.

Sem o perfil, o aparelho aprende aos poucos, e compila de madrugada, na tomada. Só que a **primeira** impressão já foi. E cada atualização recomeça a história.

## O gerador

O perfil é escrito por um teste, no módulo de medidas do [Macrobenchmark](/conceitos/macrobenchmark-e-microbenchmark-em-kotlin). Ele usa o aplicativo como uma pessoa usaria, e a biblioteca anota o que rodou:

```kotlin GerarPerfil.kt
import androidx.benchmark.macro.junit4.BaselineProfileRule
import androidx.test.ext.junit.runners.AndroidJUnit4
import androidx.test.uiautomator.By
import androidx.test.uiautomator.Direction
import androidx.test.uiautomator.Until
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith

@RunWith(AndroidJUnit4::class)
class GerarPerfil {
    @get:Rule
    val regra = BaselineProfileRule()

    @Test
    fun abertura() = regra.collect(packageName = "br.com.passeador", includeInStartupProfile = true) {
        pressHome()
        startActivityAndWait()
        device.wait(Until.hasObject(By.res("agenda")), 5_000)
    }

    @Test
    fun rolarEAbrirPasseio() = regra.collect(packageName = "br.com.passeador") {
        startActivityAndWait()
        val agenda = checkNotNull(device.wait(Until.findObject(By.res("agenda")), 5_000))
        agenda.setGestureMargin(device.displayWidth / 5)
        agenda.fling(Direction.DOWN)
        device.findObject(By.res("passeio"))?.click()
        device.waitForIdle()
    }
}
```

Percorra só o que **quase todo mundo** faz, em poucos minutos de uso. A tela de exportar relatório pode ficar de fora.

No Gradle do aplicativo:

```kotlin app/build.gradle.kts
plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.plugin.compose")
    id("androidx.baselineprofile")
}

baselineProfile {
    dexLayoutOptimization = true
}

dependencies {
    implementation("androidx.profileinstaller:profileinstaller:1.4.1")
    "baselineProfile"(project(":medidas"))
}
```

```bash Terminal
./gradlew :app:generateReleaseBaselineProfile
```

É preciso um aparelho com Android 13 ou mais novo, ou um emulador com acesso de administrador. Para **gerar** a lista, o emulador serve. Para **medir** o ganho, não.

## O que sai

Um arquivo de texto, em `src/release/generated/baselineProfiles/`, que vai para o Git junto com o código. São milhares de linhas. Estas quatro, inventadas, mostram o formato:

```text baseline-prof.txt
HSPLbr/com/passeador/AgendaViewModel;->carregar()V
SPLbr/com/passeador/MainActivity;->onCreate(Landroid/os/Bundle;)V
PLbr/com/passeador/PasseioKt;->Mapa(Landroidx/compose/runtime/Composer;I)V
Lbr/com/passeador/Passeio;
```

As letras do começo dizem **quando** a função foi usada: **H** é quente, chamada muitas vezes. **S** é da abertura. **P** é depois dela. Uma linha só com o nome da classe manda deixá-la pronta. A parte depois de `->` é a assinatura, escrita do jeito do Android.

Repare nos nomes: estão **inteiros**. O perfil é gerado de uma versão sem o [R8](/conceitos/r8-e-reducao-do-aplicativo-em-kotlin), e o R8 traduz a lista ao montar a final. O plugin cuida disso sozinho.

## O perfil de abertura

O `includeInStartupProfile = true` gera uma segunda lista, o **Startup Profile**. Ela tem outro uso: ao montar o aplicativo, põe o código da abertura **junto**, no começo do arquivo. O aparelho lê menos pedaços do disco. A documentação fala em 15% a 30% a mais de ganho na abertura, sobre o Baseline Profile sozinho.

| | Baseline Profile | Startup Profile |
| --- | --- | --- |
| Usado por | O aparelho, na instalação | O seu computador, ao montar |
| Faz | Compila antes | Arruma a ordem do código |
| Quanto incluir | Os caminhos principais | **Só** a abertura |

## Valeu a pena?

Compare com o [Macrobenchmark](/conceitos/macrobenchmark-e-microbenchmark-em-kotlin): a mesma abertura, com e sem.

```kotlin ComparaPerfil.kt
import androidx.benchmark.macro.BaselineProfileMode
import androidx.benchmark.macro.CompilationMode
import androidx.benchmark.macro.StartupMode
import androidx.benchmark.macro.StartupTimingMetric
import androidx.benchmark.macro.junit4.MacrobenchmarkRule
import androidx.test.ext.junit.runners.AndroidJUnit4
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith

@RunWith(AndroidJUnit4::class)
class ComparaPerfil {
    @get:Rule
    val regra = MacrobenchmarkRule()

    @Test
    fun semPerfil() = abrir(CompilationMode.None())

    @Test
    fun comPerfil() = abrir(CompilationMode.Partial(BaselineProfileMode.Require))

    private fun abrir(modo: CompilationMode) = regra.measureRepeated(
        packageName = "br.com.passeador",
        metrics = listOf(StartupTimingMetric()),
        compilationMode = modo,
        startupMode = StartupMode.COLD,
        iterations = 10,
        setupBlock = { pressHome() },
    ) { startActivityAndWait() }
}
```

`Require` faz o teste **falhar** se o perfil não estiver lá. É um bom alarme: um erro de configuração costuma passar meses sem ser notado. O Google mostra, no aplicativo de exemplo *Now in Android* num Pixel 7, 324,8 ms sem compilação e 229,0 ms com o perfil. O seu número será outro.

## O que você já tem de graça

O Compose e muitas bibliotecas do Android trazem os perfis delas, que se somam ao montar. E a Play Store aprende com quem já instalou e distribui um perfil aos próximos. Ele demora alguns dias a cada versão, e não alcança quem instala no primeiro dia.

> [!nao] Percorrer o aplicativo inteiro
>
> Um perfil com tudo deixa a instalação mais demorada, ocupa mais espaço e ajuda menos: o que é importante se perde no meio. Se tudo é prioridade, nada é.

> [!atencao] Perfil velho
>
> O código muda, as funções mudam de nome, e o perfil continua apontando para as antigas. Nada quebra, e o ganho **evapora** em silêncio. Gere de novo antes de cada versão grande, de preferência no [servidor de integração](/conceitos/ci-cd-para-android).
