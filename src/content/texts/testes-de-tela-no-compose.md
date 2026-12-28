> [!definicao]
>
> Um **teste de tela** monta um [composable](/conceitos/funcoes-composable-em-kotlin), toca nele como uma pessoa e confere o que mudou. Ele não olha pixels. Ele consulta a **árvore de semântica**, a descrição da tela que o Compose já monta para o leitor de tela: há um botão, ele se chama “Salvar” e está inativo.

> [!analogia] O cliente oculto
>
> Uma rede de lojas contrata uma pessoa para entrar **como cliente**. Ela não tem a planta da loja nem a chave do estoque. Procura a placa “Provadores”, pede um tamanho, paga e anota: “não achei a placa”, “o botão da senha não fez nada”. Se a loja muda a cor da parede ou a posição do caixa, o relatório continua igual. Se **some** a placa, ele reclama.

```animacao
cliente-oculto-kt
```

## A tela e o primeiro teste

A tela recebe tudo por parâmetro, sem ViewModel dentro. É o que a [elevação de estado](/conceitos/elevacao-de-estado-em-kotlin) já pedia, e aqui ela se paga:

```kotlin MarcarTela.kt
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.text.input.rememberTextFieldState
import androidx.compose.material3.*
import androidx.compose.runtime.Composable

@Composable
fun MarcarTela(marcados: List<String>, aoMarcar: (String) -> Unit) {
    val nome = rememberTextFieldState()
    Column {
        OutlinedTextField(state = nome, label = { Text("Nome do cão") })
        Button(onClick = { aoMarcar(nome.text.toString()) }, enabled = nome.text.isNotBlank()) {
            Text("Marcar")
        }
        if (marcados.isEmpty()) Text("Ninguém para passear")
        marcados.forEach { Text(it) }
    }
}
```

```kotlin MarcarTelaTest.kt
import androidx.compose.runtime.*
import androidx.compose.ui.test.*
import androidx.compose.ui.test.junit4.v2.createComposeRule
import androidx.test.ext.junit.runners.AndroidJUnit4
import kotlin.test.*
import org.junit.Rule
import org.junit.runner.RunWith

@RunWith(AndroidJUnit4::class)
class MarcarTelaTest {
    @get:Rule val tela = createComposeRule()

    @Test
    fun `sem nome, o botão fica inativo`() {
        tela.setContent { MarcarTela(marcados = emptyList(), aoMarcar = {}) }

        tela.onNodeWithText("Marcar").assertIsNotEnabled()
        tela.onNodeWithText("Ninguém para passear").assertIsDisplayed()
    }

    @Test
    fun `com nome, o cão entra na lista`() {
        var marcados by mutableStateOf(emptyList<String>())
        tela.setContent { MarcarTela(marcados, aoMarcar = { marcados += it }) }

        tela.onNodeWithText("Nome do cão").performTextInput("Rex")
        tela.onNodeWithText("Marcar").performClick()

        assertEquals(listOf("Rex"), marcados)
        tela.onNodeWithText("Ninguém para passear").assertDoesNotExist()
    }
}
```

```text
MarcarTelaTest
  ✔ sem nome, o botão fica inativo
  ✔ com nome, o cão entra na lista
2 testes, 0 falhas
```

- **`createComposeRule()`** é a tela vazia. Importe a do pacote **`v2`**: a antiga está obsoleta.
- **`setContent`** põe o seu composable nela, uma vez por teste.
- Entre uma linha e outra, a regra espera a tela **sossegar**. Não é preciso `delay`.

## Achar, agir, conferir

| Achar | Agir | Conferir |
| --- | --- | --- |
| `onNodeWithText("Marcar")` | `performClick()` | `assertIsDisplayed()` |
| `onNodeWithContentDescription("Foto do Rex")` | `performTextInput("Rex")` | `assertIsEnabled()` |
| `onNodeWithTag("lista")` | `performScrollTo()` | `assertTextEquals("Rex")` |
| `onAllNodesWithText("Rex")` | `performTouchInput { swipeLeft() }` | `assertCountEquals(2)` |
| `onNode(hasText("Rex") and hasClickAction())` | `performImeAction()` | `assertDoesNotExist()` |

Prefira texto e descrição. Se o teste só acha o botão por uma marca escondida, quem usa [TalkBack](/conceitos/talkback-e-semantica-no-compose) talvez também não o ache. A marca, `Modifier.testTag("lista")`, fica para o que não tem nome, como a própria lista.

`assertDoesNotExist` e `assertIsNotDisplayed` são diferentes. O primeiro diz que o item não está na árvore. O segundo, que está lá, mas fora da parte visível.

## Quando não acha

```kotlin NaoAchou.kt
import androidx.compose.ui.test.*
import androidx.compose.ui.test.junit4.v2.createComposeRule
import androidx.test.ext.junit.runners.AndroidJUnit4
import kotlin.test.*
import org.junit.Rule
import org.junit.runner.RunWith

@RunWith(AndroidJUnit4::class)
class NaoAchouTest {
    @get:Rule val tela = createComposeRule()

    @Test
    fun `procuro pelo nome errado`() {
        tela.setContent { MarcarTela(listOf("Rex", "Rex"), aoMarcar = {}) }
        tela.onNodeWithText("Salvar").performClick()
    }

    @Test
    fun `há dois iguais`() {
        tela.setContent { MarcarTela(listOf("Rex", "Rex"), aoMarcar = {}) }
        tela.onNodeWithText("Rex").assertIsDisplayed()
    }
}
```

```text
NaoAchouTest
  ✘ procuro pelo nome errado
      Failed to inject touch input.
      Reason: Expected exactly '1' node but could not find any node that satisfies: (Text + InputText + EditableText contains 'Salvar' (ignoreCase: false)) (NaoAchou.kt:15)
  ✘ há dois iguais
      Failed to perform checkIsDisplayed check: Expected at most 1 node but found 2 nodes that satisfy (Text + InputText + EditableText contains 'Rex' (ignoreCase: false)) (NaoAchou.kt:21)
2 testes, 2 falhas
```

Para ver o que o teste está vendo, mande imprimir a árvore com `tela.onRoot().printToLog("Passeador")`:


```text Logcat (só o nó do botão, com linhas a menos)
Node #13 at (l=0.0, t=204.0, r=282.0, b=324.0)px
 | Role = 'Button'
 | Text = '[Marcar]'
 | [Disabled]
 | Actions = [OnClick, ...]
 | MergeDescendants = 'true'
```

O botão e o texto “Marcar” são **um** nó só. O Compose junta os dois, porque para a pessoa são uma coisa só. Se você precisar do texto de dentro, passe `useUnmergedTree = true`.

## Esperar o que demora

Com animação ou carga, há duas saídas. Uma é **esperar por uma condição**:

```kotlin
tela.waitUntil(timeoutMillis = 3_000) {
    tela.onAllNodesWithText("Rex").fetchSemanticsNodes().isNotEmpty()
}
```

A outra é segurar o relógio da tela com `autoAdvance = false`. É o que permite conferir o **meio** de uma animação. Depois, basta soltá-lo:

```kotlin RelogioTest.kt
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.core.tween
import androidx.compose.animation.fadeOut
import androidx.compose.material3.Text
import androidx.compose.runtime.*
import androidx.compose.ui.test.*
import androidx.compose.ui.test.junit4.v2.createComposeRule
import androidx.test.ext.junit.runners.AndroidJUnit4
import kotlin.test.*
import org.junit.Rule
import org.junit.runner.RunWith

@RunWith(AndroidJUnit4::class)
class RelogioTest {
    @get:Rule val tela = createComposeRule()

    @Test
    fun `no meio da saída, o aviso ainda está lá`() {
        var visivel by mutableStateOf(true)
        tela.setContent {
            AnimatedVisibility(visivel, exit = fadeOut(tween(500))) { Text("Passeio salvo") }
        }
        tela.mainClock.autoAdvance = false
        tela.runOnUiThread { visivel = false }

        tela.mainClock.advanceTimeBy(250)
        tela.onNodeWithText("Passeio salvo").assertExists()

        tela.mainClock.autoAdvance = true
        tela.onNodeWithText("Passeio salvo").assertDoesNotExist()
    }
}
```

```text
RelogioTest
  ✔ no meio da saída, o aviso ainda está lá
1 teste, 0 falhas
```

## O aplicativo ligado

Para testar a Activity inteira, com navegação e [injeção de dependência](/conceitos/injecao-de-dependencia-com-hilt), troque a regra por `createAndroidComposeRule<MainActivity>()`. Ela abre a Activity de verdade, e os textos podem vir de `tela.activity.getString(R.string.marcar)`. Tenha poucos desses: cada um depende de tudo.

| | Na pasta `test` | Na pasta `androidTest` |
| --- | --- | --- |
| Onde roda | Computador, com o [Robolectric](/conceitos/testes-com-robolectric-em-kotlin) | Aparelho ou emulador |
| Comando | `./gradlew testDebugUnitTest` | `./gradlew connectedDebugAndroidTest` |
| Fidelidade | Boa para comportamento | A do aparelho |

As dependências são `ui-test-junit4`, para escrever o teste, e `ui-test-manifest`, em `debugImplementation`, que declara a Activity vazia usada pela regra.

> [!nao] Testar a posição do botão
>
> “O botão está a 16 dp da borda” quebra em toda mudança de desenho e não protege ninguém. Aparência é assunto dos [testes de imagem](/conceitos/testes-de-imagem-da-tela-em-kotlin). Aqui, confira **comportamento**.

> [!atencao] O ViewModel de mentira nem é preciso
>
> Se a tela recebe o estado pronto, você testa “lista vazia”, “carregando” e “erro” só passando valores diferentes. Os mesmos valores já servem de [preview](/conceitos/previews-em-kotlin). Quem precisa de ViewModel na mão para testar um texto está com a tela grande demais.
