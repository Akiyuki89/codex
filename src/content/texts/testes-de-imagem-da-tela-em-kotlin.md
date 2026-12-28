> [!definicao]
>
> Um **teste de imagem** desenha um composable, tira uma **foto** e a compara com outra, guardada no projeto e aprovada por alguém: a **referência** (*golden*). Se um ponto mudou, o teste falha e mostra a diferença. Ele pega o que os outros não veem: a cor errada, o texto cortado, a margem que sumiu.

> [!analogia] O jogo dos sete erros
>
> No jornal há dois desenhos quase iguais, e você procura as diferenças. O olho cansa: acha cinco e desiste. Agora ponha um desenho **sobre** o outro, contra a luz da janela. O que mudou **salta**. Só que a janela não diz quem está certo. O chapéu do homem está maior porque alguém errou, ou porque a desenhista quis? Isso, só **ela** responde.

```animacao
sete-erros-kt
```

## Fotografar

O cartão do cão aparece em quatro telas do Passeador. Uma mudança nele mexe em todas:

```kotlin CartaoDoCao.kt
import androidx.compose.foundation.layout.*
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp

@Composable
fun CartaoDoCao(nome: String, detalhe: String, modifier: Modifier = Modifier) {
    Card(modifier.width(280.dp)) {
        Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
            Text(nome, style = MaterialTheme.typography.titleMedium)
            Text(detalhe, style = MaterialTheme.typography.bodyMedium, maxLines = 1)
        }
    }
}
```

Usamos aqui a **Roborazzi**, uma biblioteca aberta que fotografa por meio do [Robolectric](/conceitos/testes-com-robolectric-em-kotlin):

```kotlin CartaoDoCaoTest.kt
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.ui.test.*
import androidx.compose.ui.test.junit4.v2.createComposeRule
import androidx.test.ext.junit.runners.AndroidJUnit4
import com.github.takahirom.roborazzi.captureRoboImage
import kotlin.test.*
import org.junit.Rule
import org.junit.runner.RunWith
import org.robolectric.annotation.GraphicsMode

@RunWith(AndroidJUnit4::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
class CartaoDoCaoTest {
    @get:Rule val tela = createComposeRule()

    @Test
    fun `cartão comum`() {
        tela.setContent {
            MaterialTheme { Surface { CartaoDoCao("Rex", "Passeio às 9h, 45 minutos") } }
        }
        tela.onRoot().captureRoboImage("fotos/cartao-comum.png")
    }
}
```

O modo **NATIVE** faz o Robolectric desenhar com o mesmo motor gráfico do Android. A mesma linha faz três coisas, conforme o comando:

| Comando do Gradle | O que faz |
| --- | --- |
| `recordRoborazziDebug` | Tira a foto e a guarda como referência |
| `verifyRoborazziDebug` | Compara, e **falha** se mudou |
| `compareRoborazziDebug` | Compara e grava a diferença, sem falhar |

Gravamos a referência. Depois, alguém diminuiu a margem do cartão de 16 para 12 dp, “só para caber um texto maior”. Rodamos a verificação:



```text
CartaoDoCaoTest
  ✘ cartão comum
      Roborazzi: .../fotos/cartao-comum.png is changed.
      See the compare image at .../roborazzi/cartao-comum_compare.png
1 teste, 1 falha
```

A imagem apontada traz três quadros lado a lado: a referência, a **diferença** em vermelho e a foto nova. No vermelho, via-se cada texto em dobro, um pouco deslocado, e uma faixa embaixo, porque o cartão encolheu. Nenhum teste de texto notaria: “Rex” continua lá, e o toque funciona.

## A pergunta que só gente responde

**Uma foto diferente**

```fluxo
A verificação falhou | A imagem de comparação mostra o quê e onde.
Foi de propósito? | Quem mexeu olha, e quem revisa também.
Não foi | Conserte o código. A referência não muda.
Foi | Grave de novo e guarde a foto nova junto com a mudança.
```

As fotos vão para o [Git](/conceitos/o-que-e-git) com o código. Assim, a revisão mostra **antes e depois** da tela, e não só linhas. Quando elas pesarem, o Git LFS guarda os arquivos grandes à parte.

## O que fotografar

Cada foto nova é mais uma para alguém revisar. Com 10 componentes, 2 temas, 3 tamanhos e 4 idiomas já são **240** imagens, e uma cor trocada reprova todas de uma vez. Escolha:

- **Componentes do seu conjunto**: o cartão, o botão, a etiqueta. Uma foto de cada estado que muda o desenho.
- **O caso que costuma quebrar**: nome comprido, [letra em 200%](/conceitos/tamanho-de-fonte-e-contraste-em-kotlin), tema escuro.
- **Poucas telas inteiras**: as que mais importam, com dados fixos.

Data de hoje, foto baixada da internet e animação no meio do caminho mudam a cada execução. Passe **valores fixos** para o composable, como nas [previews](/conceitos/previews-em-kotlin).

## A máquina também aparece na foto

O mesmo código gera imagens um pouco diferentes no Linux, no Mac e no Windows, por causa do desenho das letras. Duas saídas:

- **Uma máquina só tira as fotos**: o [servidor de integração](/conceitos/ci-cd-para-android) grava e verifica. É a saída mais firme.
- **Uma tolerância pequena**: a comparação aceita, por exemplo, 1% de pontos diferentes. Grande demais, ela deixa passar o ícone que sumiu.

```kotlin Tolerancia.kt
import com.github.takahirom.roborazzi.ExperimentalRoborazziApi
import com.github.takahirom.roborazzi.RoborazziOptions

@OptIn(ExperimentalRoborazziApi::class)
val tolerante = RoborazziOptions(
    compareOptions = RoborazziOptions.CompareOptions(changeThreshold = 0.01f), // 1%
)
// tela.onRoot().captureRoboImage("fotos/cartao.png", roborazziOptions = tolerante)
```

## As ferramentas

| Ferramenta | Como desenha | Quando escolher |
| --- | --- | --- |
| **Roborazzi** | No Robolectric, com a tela viva | Fotografar depois de um clique, ou uma tela inteira |
| **Paparazzi** | Com o motor de prévias do Android Studio | Componentes parados |
| **Teste de imagem do Google** | A partir das suas `@Preview` | Aproveitar as prévias, com o que é oficial |

A do Google mudou de forma. O plugin separado `com.android.compose.screenshot` **não é mais mantido**, e o recurso passou para dentro do plugin do Android, a partir da versão 9.5, ainda como **experimental**. Você marca a prévia com `@PreviewTest`, e o Gradle ganha uma tarefa que grava e outra que compara:

```kotlin src/screenshotTest/kotlin/CartaoPreviews.kt
@PreviewTest
@Preview(name = "claro")
@Preview(name = "escuro", uiMode = Configuration.UI_MODE_NIGHT_YES)
@Composable
fun CartaoComum() = PasseadorTheme { CartaoDoCao("Rex", "Passeio às 9h, 45 minutos") }
```

Como os nomes das tarefas e das opções ainda mudam, siga a página “Compose Preview Screenshot Testing” do dia em que for ligar.

> [!nao] Regravar tudo para o verde voltar
>
> Rodar o comando de gravar sem olhar transforma o erro em referência. Daí em diante, o teste **defende** o defeito. Grave só o que você viu e aprovou, e mostre as fotos na revisão.

> [!atencao] Foto não testa comportamento
>
> Um botão perfeito na imagem pode não fazer nada. E uma tela pode estar bonita e muda para o [TalkBack](/conceitos/talkback-e-semantica-no-compose). O teste de imagem fica **ao lado** do [teste de tela](/conceitos/testes-de-tela-no-compose), nunca no lugar dele.
