> [!definicao]
>
> **Animar** é levar um valor de um ponto a outro **aos poucos**, em vez de pular. No Compose você declara o **alvo**, e uma função `animate...` entrega, quadro a quadro, os valores do meio.

> [!analogia] A porta com mola
>
> Você empurra a porta do restaurante e solta. Ela não some e reaparece fechada: vai **voltando**, e a mola decide o ritmo. Se alguém a segura no meio, ela muda de rumo **dali mesmo**, sem voltar ao começo. Você só decidiu “fechada”. O caminho é da mola.

```animacao
porta-com-mola-kt
```

## Um valor que caminha

```kotlin Cartao.kt
import androidx.compose.animation.core.animateDpAsState
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.unit.dp

@Composable
fun CartaoDoCao() {
    var aberto by remember { mutableStateOf(false) }
    val altura by animateDpAsState(if (aberto) 200.dp else 80.dp, label = "altura do cartão")

    Card(Modifier.fillMaxWidth().height(altura).testTag("cartao").clickable { aberto = !aberto }) {
        Text("Rex")
    }
}
```

O estado mudou de uma vez: `aberto` virou `true`. A altura foi atrás. Parando o relógio a cada 50 milésimos:

```text
  0 ms: 80 dp
 50 ms: 165 dp
100 ms: 195 dp
150 ms: 199 dp
200 ms: 200 dp
250 ms: 200 dp
```

Rápido no começo, devagar no fim, como a porta.

Há uma função para cada tipo: `animateColorAsState`, `animateFloatAsState`, `animateIntAsState`. O `label` aparece nas ferramentas do Android Studio.

## Entrar e sair

Com um `if`, a peça some de um quadro para o outro. **`AnimatedVisibility`** a mantém na tela até a despedida acabar:

```kotlin Aviso.kt
import androidx.compose.animation.*
import androidx.compose.material3.*
import androidx.compose.runtime.*

@Composable
fun AvisoDeChuva(chove: Boolean) {
    AnimatedVisibility(
        visible = chove,
        enter = fadeIn() + expandVertically(),
        exit = fadeOut() + shrinkVertically(),
    ) {
        Text("Vai chover às 15h")
    }
}
```

```text
com chuva          : Vai chover às 15h
0,1 s depois       : Vai chover às 15h
no fim da animação : (nada)
```

O `+` junta efeitos: aparecer clareando **e** crescendo.

## Mola ou tempo marcado

| | `spring` | `tween` |
| --- | --- | --- |
| Você define | Dureza e balanço | Duração e curva |
| Quanto dura | Depende da distância | Sempre o mesmo |
| Se o alvo muda no meio | Segue na velocidade em que estava | Recomeça a contar |
| Boa para | Quase tudo, e sempre com o dedo | Sincronizar com outra coisa |

```kotlin Ritmos.kt
import androidx.compose.animation.core.*
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp

val comBalanco: AnimationSpec<Dp> = spring(dampingRatio = Spring.DampingRatioMediumBouncy)
val marcado: AnimationSpec<Dp> = tween(durationMillis = 300, easing = FastOutSlowInEasing)
```

A mola é o padrão. Passe outra em `animationSpec`.

## Qual usar

| Quero animar | Uso |
| --- | --- |
| Uma cor, um tamanho | `animate...AsState` |
| Peça que entra e sai | `AnimatedVisibility` |
| Um conteúdo que vira outro | `AnimatedContent`, ou `Crossfade` |
| O tamanho, quando o texto cresce | `Modifier.animateContentSize()` |
| Item de lista que muda de lugar | `Modifier.animateItem()`, com [key](/conceitos/lazycolumn-e-lazyrow-em-kotlin) |
| Vários valores juntos, pelo mesmo estado | `updateTransition` |
| Algo que não para, como um pulsar | `rememberInfiniteTransition` |
| Algo que o dedo comanda | `Animatable`, com os [gestos](/conceitos/gestos-no-compose) |

A foto que voa da lista para a ficha usa `SharedTransitionLayout` com `Modifier.sharedElement`: as duas telas marcam a mesma chave, e a biblioteca liga uma à outra.

## Sem travar

Uma animação muda um valor 60 vezes por segundo ou mais. Leia esse valor o **mais tarde** possível, nas fases de [posição ou de desenho](/conceitos/recomposicao-em-kotlin):

```kotlin Pulso.kt
import androidx.compose.animation.core.*
import androidx.compose.material3.Text
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.graphicsLayer

@Composable
fun Gravando() {
    val pulso = rememberInfiniteTransition(label = "pulso")
    val opacidade by pulso.animateFloat(
        initialValue = 1f,
        targetValue = 0.3f,
        animationSpec = infiniteRepeatable(tween(800), RepeatMode.Reverse),
        label = "opacidade",
    )
    Text("Gravando o passeio", Modifier.graphicsLayer { alpha = opacidade })
}
```

Dentro das chaves de `graphicsLayer { }`, o valor é lido no desenho, e nada é recomposto. Com `Modifier.alpha(opacidade)`, a função inteira rodaria a cada quadro.

> [!nao] Animar por enfeite
>
> Animação boa **explica**: de onde veio, para onde foi, o que mudou. A que só enfeita atrasa quem usa o aplicativo vinte vezes por dia. Se a pessoa precisa esperar por ela, corte.

> [!atencao] Quem desligou as animações
>
> Há pessoas que passam mal com movimento e o desligam nas configurações do aparelho. O Compose respeita a escala do sistema: as animações saltam para o fim. Por isso, nunca esconda informação **no meio** do caminho, e nunca use `delay(300)` para esperar uma animação acabar. O tempo dela não é fixo.
