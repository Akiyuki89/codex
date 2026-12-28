> [!definicao]
>
> O **Compose Multiplatform**, da JetBrains, leva o Compose do Android para o **iPhone**, o **computador** e a **web**. Você escreve a tela uma vez, em Kotlin, e ela abre em todos. Ele se apoia no [Kotlin Multiplatform](/conceitos/kotlin-multiplatform), que já compartilha a lógica.

> [!analogia] O estêncil
>
> Quem pinta faixas de bichinhos na parede faz **um estêncil** e o leva para cada quarto. Reboco, madeira, azulejo: o desenho sai igual. Só que **igual** não é **perfeito** em todo lugar. No azulejo a tinta escorre, e é preciso ajeitar. E o morador que quer a parede com cara de azulejo português talvez não queira o bichinho.

```animacao
estencil-na-parede-kt
```

## A tela comum

```kotlin commonMain/TelaDoDia.kt
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp

@Composable
fun TelaDoDia(passeios: List<Passeio>) {
    val cobranca = remember { Cobranca(centavosPorMinuto = 150) }
    var feitos by remember { mutableStateOf(emptySet<Passeio>()) }

    MaterialTheme {
        Surface(Modifier.fillMaxSize()) {
            Column(Modifier.safeContentPadding().padding(16.dp)) {
                Text("Hoje", style = MaterialTheme.typography.headlineMedium)
                LazyColumn(Modifier.weight(1f)) {
                    items(passeios) { passeio ->
                        val marca = if (passeio in feitos) "feito" else "falta"
                        ListItem(
                            onClick = { feitos += passeio },
                            supportingContent = { Text("${passeio.minutos} min, $marca") },
                        ) { Text(passeio.cao) }
                    }
                }
                Text("A receber: ${reais(feitos.sumOf(cobranca::valor))}")
            }
        }
    }
}
```

É Compose comum: os mesmos `import`, o mesmo `remember`, o mesmo `LazyColumn`. A `Cobranca` e a função `reais` vêm do módulo de regras.

## Cada um abre do seu jeito

No **Android**, dentro de uma Activity, com `setContent { TelaDoDia(passeios) }`.

No **computador**, numa janela:

```kotlin jvmMain/Janela.kt
import androidx.compose.ui.window.singleWindowApplication

fun main() = singleWindowApplication(title = "Passeador") {
    TelaDoDia(listOf(Passeio("Rex", 40), Passeio("Bia", 25)))
}
```

No **iPhone**, como um `UIViewController`, a peça de tela que o iOS conhece:

```kotlin iosMain/MainViewController.kt
import androidx.compose.ui.window.ComposeUIViewController
import platform.UIKit.UIViewController

fun MainViewController(): UIViewController = ComposeUIViewController {
    TelaDoDia(listOf(Passeio("Rex", 40), Passeio("Bia", 25)))
}
```

E o Swift a encaixa no aplicativo:

```swift ComposeView.swift
import SwiftUI
import Telas

struct ComposeView: UIViewControllerRepresentable {
    func makeUIViewController(context: Context) -> UIViewController {
        MainViewControllerKt.MainViewController()
    }

    func updateUIViewController(_ uiViewController: UIViewController, context: Context) {}
}
```

No `Info.plist` do aplicativo do iPhone é preciso pôr a chave **`CADisableMinimumFrameDurationOnPhone`** como verdadeira. Sem ela, o aplicativo fecha ao abrir a tela.

## Montar

```kotlin build.gradle.kts
plugins {
    kotlin("multiplatform") version "2.5.0"
    kotlin("plugin.compose") version "2.5.0"
    id("org.jetbrains.compose") version "1.13.0"
}

kotlin {
    jvm()
    listOf(iosArm64(), iosSimulatorArm64()).forEach {
        it.binaries.framework {
            baseName = "Telas"
            isStatic = true
        }
    }

    sourceSets {
        commonMain.dependencies {
            implementation(project(":compartilhado"))
            implementation("org.jetbrains.compose.foundation:foundation:1.13.0")
            implementation("org.jetbrains.compose.material3:material3:1.13.0")
        }
        commonTest.dependencies {
            implementation(kotlin("test"))
            implementation("org.jetbrains.compose.ui:ui-test:1.13.0")
        }
    }
}

compose.desktop.application.mainClass = "passeador.JanelaKt"
```

Os artefatos começam com `org.jetbrains.compose`, mas os pacotes no código são `androidx.compose`. No Android, eles apontam para o Jetpack Compose oficial, e por isso o aplicativo Android não ganha um segundo Compose.

`./gradlew :telas:run` abre a janela no computador. Para experimentar layouts, é bem mais rápido que um emulador.

## Como ele desenha

| Plataforma | Quem desenha | Estado |
| --- | --- | --- |
| Android | O próprio Android | Estável |
| iPhone | **Skia**, uma biblioteca de desenho, dentro do aplicativo | Estável |
| Computador | Skia, sobre a JVM | Estável |
| Web | Skia, em WebAssembly, numa área de desenho da página | Beta |

Fora do Android, os botões **não são** os do sistema. São desenhados iguais aos do Material. A rolagem e a seleção de texto imitam o iPhone, mas um usuário atento percebe diferenças. Na web, há mais um custo: só o motor de desenho tem 7,4 MB, segundo as notas da versão 1.13, e o texto não é HTML comum, o que atrapalha buscadores.

## Textos e imagens

As pastas `res` do Android não existem no iPhone. A biblioteca `components-resources` faz o papel delas: os arquivos ficam em `commonMain/composeResources`, e o código usa `Res.string.hoje` e `Res.drawable.rex`, com tradução e tudo.

## Testar

```kotlin commonTest/TelaDoDiaTest.kt
import androidx.compose.ui.test.ExperimentalTestApi
import androidx.compose.ui.test.assertIsDisplayed
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.performClick
import androidx.compose.ui.test.v2.runComposeUiTest
import kotlin.test.Test

@OptIn(ExperimentalTestApi::class)
class TelaDoDiaTest {
    @Test
    fun marcarUmPasseioSomaOValor() = runComposeUiTest {
        setContent { TelaDoDia(listOf(Passeio("Rex", 40), Passeio("Bia", 25))) }

        onNodeWithText("Rex").performClick()

        onNodeWithText("40 min, feito").assertIsDisplayed()
        onNodeWithText("60,00", substring = true).assertIsDisplayed()
    }
}
```

Rodamos esse teste no alvo `jvm`, e ele passou. Num Mac, o mesmo arquivo roda no simulador do iPhone, com `iosSimulatorArm64Test`.

## Misturar com o nativo

- **Uma tela Compose dentro do SwiftUI**: o `ComposeView` de cima.
- **Um componente do iPhone dentro do Compose**: `UIKitView { }`, útil para o mapa da Apple, a câmera ou um anúncio.

Isso permite um caminho do meio: telas de cadastro em Compose para os dois, e as que são a vitrine do aplicativo, nativas.

> [!nao] Copiar o Android para o iPhone
>
> Botão de voltar embaixo, menu de três pontos, janela de Material: o usuário do iPhone estranha tudo isso. Ajuste a **navegação** e os **gestos** por plataforma. Quem usa não sabe que é Compose, e nem deveria perceber.

> [!atencao] Acessibilidade e texto primeiro
>
> Antes de decidir pelo Compose no iPhone, monte **uma** tela com formulário e use o VoiceOver, o teclado, o preenchimento de senha e a letra grande. São os pontos em que uma tela desenhada mais se afasta da nativa.
