> [!definicao]
>
> Um **gesto** é a sequência que vai do dedo encostar até ele sair da tela: tocar, segurar, arrastar, abrir com dois dedos. O Compose oferece **modificadores** que reconhecem os gestos comuns e avisam o seu código, e um nível mais baixo para os que você inventar.

> [!analogia] O maestro
>
> O maestro levanta a mão, e a orquestra espera. Movimento curto: um acento. Mão que sobe devagar: mais forte. Fechou o punho: silêncio. O braço é um só, e o que muda é **a forma e o tempo** do movimento. A orquestra não reage a cada milímetro. Ela espera o movimento **fazer sentido**, e então toca.

```animacao
gesto-do-maestro-kt
```

## Do mais alto ao mais baixo

| Nível | Exemplo | Já vem com |
| --- | --- | --- |
| Peça pronta | `Button`, `Slider`, `SwipeToDismissBox` | Aparência, leitor de tela, teclado |
| Modificador de gesto | `clickable`, `combinedClickable`, `draggable`, `transformable` | O reconhecimento |
| O dedo cru | `pointerInput` | Nada |

Desça só o quanto precisar. `Modifier.clickable` avisa o leitor de tela, aceita teclado e mostra a onda do toque. Um `pointerInput` com `detectTapGestures` não faz nada disso.

## Toque longo

```kotlin Cartao.kt
import androidx.compose.foundation.combinedClickable
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier

@Composable
fun CartaoDoCao(nome: String, aoAbrir: () -> Unit, aoSelecionar: () -> Unit) {
    Card(
        Modifier.combinedClickable(
            onClick = aoAbrir,
            onLongClickLabel = "Selecionar $nome",
            onLongClick = aoSelecionar,
        )
    ) {
        Text(nome)
    }
}
```

O `onLongClickLabel` é lido em voz alta para quem usa leitor de tela. Sem ele, a pessoa nem sabe que o toque longo existe.

## Arrastar num sentido

A peça “deslize para começar o passeio”. O detector entrega **quanto o dedo andou**. Guardar a posição e mostrá-la é com você:

```kotlin Deslize.kt
import androidx.compose.animation.core.Animatable
import androidx.compose.foundation.gestures.*
import androidx.compose.foundation.layout.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.unit.IntOffset
import androidx.compose.ui.unit.dp
import kotlinx.coroutines.launch
import kotlin.math.roundToInt

@Composable
fun DeslizeParaComecar(aoComecar: () -> Unit) {
    val fim = with(LocalDensity.current) { 200.dp.toPx() }
    val posicao = remember { Animatable(0f) }
    val escopo = rememberCoroutineScope()

    Box(Modifier.width(260.dp)) {
        Text(
            "Rex",
            Modifier
                .offset { IntOffset(posicao.value.roundToInt(), 0) }
                .testTag("puxador")
                .draggable(
                    orientation = Orientation.Horizontal,
                    state = rememberDraggableState { andou ->
                        escopo.launch { posicao.snapTo((posicao.value + andou).coerceIn(0f, fim)) }
                    },
                    onDragStopped = {
                        if (posicao.value > fim * 0.8f) aoComecar() else posicao.animateTo(0f)
                    },
                ),
        )
    }
}
```

Dois arrastos: um que desiste na metade, e um até o fim.

```text
arrastou 100 dp, ainda segurando: x=84
  soltou: x=0
arrastou 240 dp, ainda segurando: x=200
  começou o passeio!
  soltou: x=200
```

No primeiro, o Rex voltou ao começo com uma [animação](/conceitos/animacoes-no-compose). A posição é lida dentro de `offset { }`, na fase de layout, e arrastar não recompõe nada.

Repare que 100 dp de dedo viraram um pouco menos de Rex. O primeiro pedaço é a **folga do toque** (*touch slop*): o sistema espera o dedo andar alguns dp antes de decidir que é um arrasto, e não um toque tremido.

## Deslizar para apagar

Para itens de lista, existe a peça pronta:

```kotlin Apagar.kt
import androidx.compose.material3.*
import androidx.compose.runtime.*

@Composable
fun PasseioApagavel(texto: String, aoApagar: () -> Unit) {
    SwipeToDismissBox(
        state = rememberSwipeToDismissBoxState(),
        backgroundContent = { Text("Apagar") },
        onDismiss = { aoApagar() },
    ) {
        ListItem { Text(texto) }
    }
}
```

Combine com um aviso que tenha [Desfazer](/conceitos/scaffold-barras-e-menus-em-kotlin). Deslizar sem querer é comum.

## Dois dedos

```kotlin Mapa.kt
import androidx.compose.foundation.gestures.*
import androidx.compose.foundation.layout.*
import androidx.compose.material3.Text
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.graphicsLayer

@Composable
fun FotoComZoom(conteudo: @Composable () -> Unit) {
    var zoom by remember { mutableFloatStateOf(1f) }
    val pinca = rememberTransformableState { _, mudanca, _, _ ->
        zoom = (zoom * mudanca).coerceIn(1f, 5f)
    }
    Box(Modifier.transformable(pinca).graphicsLayer { scaleX = zoom; scaleY = zoom }) {
        conteudo()
    }
}
```

A mudança é uma **multiplicação**: 1,1 quer dizer “dez por cento maior que agora”. O `coerceIn` impede que a foto suma ou vire um borrão.

## O dedo cru

O `pointerInput` abre um bloco que roda enquanto a peça existe, como um [LaunchedEffect](/conceitos/efeitos-colaterais-no-compose), com chave e tudo. Dentro dele há detectores prontos, como `detectDragGestures`, para os dois sentidos, e `awaitEachGesture`, para gestos que ninguém previu.

```kotlin Rabisco.kt
import androidx.compose.foundation.gestures.detectDragGestures
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.input.pointer.pointerInput

@Composable
fun Modifier.rabiscar(pontos: MutableList<Offset>): Modifier = pointerInput(pontos) {
    detectDragGestures { evento, _ ->
        evento.consume()
        pontos += evento.position
    }
}
```

**`consume()`** avisa: “este movimento é meu”. Sem isso, a lista em volta pode rolar junto.

> [!nao] O gesto como único caminho
>
> Deslizar para apagar é invisível para quem não o conhece, e difícil para quem tem tremor ou usa leitor de tela. Ofereça também um botão no menu. No leitor de tela, `Modifier.semantics { customActions = ... }` põe a ação na lista dele.

> [!atencao] As bordas não são suas
>
> No Android com navegação por gestos, puxar da borda lateral é **voltar**. Um menu ou um controle que se arrasta a partir da beirada disputa com o sistema, e costuma perder. Afaste a peça da borda, ou reserve a área com `Modifier.systemGestureExclusion()`, que tem limite de tamanho.
