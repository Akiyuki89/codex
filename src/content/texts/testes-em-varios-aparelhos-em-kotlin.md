> [!definicao]
>
> **Testar em vários aparelhos** é escolher um grupo **pequeno** que represente o grupo enorme de celulares dos seus usuários, e rodar nele os testes que dependem do aparelho. O que muda de um para outro é o **tamanho** da tela, a **versão** do Android, o **fabricante** e a **força** da máquina.

> [!analogia] O mesmo bolo em fornos diferentes
>
> A receita da confeiteira dá certo no forno dela. Ela vai vendê-la impressa. O forno da vizinha é a gás e esquenta de um lado, o da irmã é pequeno, o da tia é velho e demora. Ela não testa em todos os fornos da cidade. Assa em **quatro bem diferentes** e ajusta a receita. O resto da cidade se parece com um desses.

```animacao
bolo-em-fornos-kt
```

## Quatro degraus, do barato ao caro

| Degrau | O que ele muda | Onde roda | Quando |
| --- | --- | --- | --- |
| 1. Tamanho simulado | Largura, letra, idioma, tema | No seu computador | A cada mudança |
| 2. Emulador | Versão do Android de verdade | No computador ou servidor | Antes de juntar |
| 3. Aparelhos alugados | Fabricante, peças reais | Em um laboratório na nuvem | Antes de publicar |
| 4. Gente | Uso real | Nos [testes da loja](/conceitos/teste-interno-fechado-e-aberto-em-kotlin) | A cada versão |

Suba um degrau só quando o de baixo não responde à pergunta. A maior parte dos defeitos de tela já aparece no primeiro.

## Degrau 1: o tamanho, sem aparelho

A lista do Passeador mostra uma coluna no celular e duas na tela larga. O `DeviceConfigurationOverride` finge o tamanho para **um pedaço** da tela:

```kotlin GradeDeCaes.kt
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.grid.*
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.unit.dp

@Composable
fun GradeDeCaes(nomes: List<String>) {
    BoxWithConstraints(Modifier.fillMaxSize()) {
        val colunas = if (maxWidth >= 600.dp) 2 else 1
        LazyVerticalGrid(GridCells.Fixed(colunas), Modifier.testTag("grade de $colunas")) {
            items(nomes) { Text(it, Modifier.padding(16.dp)) }
        }
    }
}
```

```kotlin GradeDeCaesTest.kt
import androidx.compose.ui.test.*
import androidx.compose.ui.test.junit4.v2.createComposeRule
import androidx.compose.ui.unit.DpSize
import androidx.compose.ui.unit.dp
import androidx.test.ext.junit.runners.AndroidJUnit4
import kotlin.test.*
import org.junit.Rule
import org.junit.runner.RunWith

@RunWith(AndroidJUnit4::class)
class GradeDeCaesTest {
    @get:Rule val tela = createComposeRule()

    private fun em(largura: Int, altura: Int, letra: Float = 1f) = tela.setContent {
        DeviceConfigurationOverride(
            DeviceConfigurationOverride.ForcedSize(DpSize(largura.dp, altura.dp)) then
                DeviceConfigurationOverride.FontScale(letra)
        ) { GradeDeCaes(listOf("Rex", "Bia", "Thor")) }
    }

    @Test
    fun `celular em pé tem uma coluna`() {
        em(360, 740)
        tela.onNodeWithTag("grade de 1").assertExists()
    }

    @Test
    fun `tablet tem duas, e o segundo cão fica ao lado`() {
        em(840, 1100)
        val rex = tela.onNodeWithText("Rex").getBoundsInRoot()
        val bia = tela.onNodeWithText("Bia").getBoundsInRoot()
        assertEquals(rex.top, bia.top)
    }

    @Test
    fun `com a letra em 200 por cento, todos os cães aparecem`() {
        em(360, 740, letra = 2f)
        listOf("Rex", "Bia", "Thor").forEach { tela.onNodeWithText(it).assertIsDisplayed() }
    }
}
```

```text
GradeDeCaesTest
  ✔ celular em pé tem uma coluna
  ✔ tablet tem duas, e o segundo cão fica ao lado
  ✔ com a letra em 200 por cento, todos os cães aparecem
3 testes, 0 falhas
```

Três aparelhos diferentes, e nenhum ligado. Existem trocas para idioma (`Locales`), tema escuro (`DarkMode`) e escrita da direita para a esquerda (`LayoutDirection`), que se juntam com `then`.

## Degrau 2: emuladores que o Gradle cuida

Você descreve os aparelhos no projeto. O Gradle baixa a imagem, liga o emulador, roda os testes e desliga:

```kotlin app/build.gradle.kts
android {
    testOptions {
        managedDevices {
            localDevices {
                create("celularAntigo") {
                    device = "Pixel 2"
                    apiLevel = 30
                    systemImageSource = "aosp-atd"
                }
                create("tablet") {
                    device = "Pixel C"
                    apiLevel = 35
                    systemImageSource = "aosp"
                }
            }
            groups {
                create("celularETablet") {
                    targetDevices.add(localDevices["celularAntigo"])
                    targetDevices.add(localDevices["tablet"])
                }
            }
        }
    }
}
```

O comando junta o nome do aparelho com o da [variante](/conceitos/build-types-e-flavors-em-kotlin):

```bash
./gradlew celularAntigoDebugAndroidTest
./gradlew celularETabletGroupDebugAndroidTest
```

A imagem **ATD** (*Automated Test Device*) é um Android enxuto, sem os aplicativos que o teste não usa, e por isso gasta menos máquina. O recurso aceita do Android 8.1 (API 27) em diante. Como cada execução parte do **mesmo estado**, some o “no meu emulador funciona”.

Rode aqui só o que precisa do Android de verdade. Uma anotação sua separa esses testes:

```bash
./gradlew celularAntigoDebugAndroidTest \
  -Pandroid.testInstrumentationRunnerArguments.annotation=br.com.passeador.PrecisaDeAparelho
```

## Degrau 3: a prateleira alugada

O **Firebase Test Lab** roda o seu aplicativo em celulares físicos e virtuais nos centros do Google e devolve vídeo, registros e fotos. No plano sem custo, a página de preços dá, por dia, **10 execuções** em aparelhos virtuais e **5** em físicos. No plano pago, há uma parte grátis diária, e depois a cobrança é por **hora de aparelho**: 1 dólar o virtual, 5 o físico.

O teste **Robo** dispensa código: ele abre o aplicativo e sai tocando em tudo. Serve para achar quedas na primeira semana de um projeto.

## Que aparelhos escolher

Comece por quatro, cada um por um motivo:

1. **O mais comum** entre os seus usuários. O [Play Console](/conceitos/google-play-console-em-kotlin) mostra quais são.
2. **O mais velho** que você aceita: o do seu `minSdk`.
3. **O mais fraco**: pouca memória e processador lento. É ali que o aplicativo é [encerrado em segundo plano](/conceitos/mudanca-de-configuracao-e-morte-do-processo-em-kotlin).
4. **O mais diferente**: tablet ou dobrável.

Some um quinto quando um [relatório de falhas](/conceitos/relatorio-de-falhas-em-producao-em-kotlin) apontar um modelo. Se 9 em cada 10 quedas vêm dele, ele ganhou o lugar.

> [!nao] Todos os testes em todos os aparelhos
>
> Com 200 testes em 8 aparelhos são 1.600 execuções, e a chance de uma falhar por acaso cresce junto. Mande para lá os poucos **caminhos principais**: entrar, marcar um passeio, receber o aviso.

> [!atencao] O emulador é forte demais
>
> Ele usa o processador e a memória do seu computador. O que voa nele pode engasgar num celular barato. Para velocidade, só vale a [medida em aparelho físico](/conceitos/medir-em-aparelho-fraco-e-em-modo-release-em-kotlin).
