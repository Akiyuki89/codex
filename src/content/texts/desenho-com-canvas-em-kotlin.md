> [!definicao]
>
> **`Canvas`** é um composable vazio em que você **desenha**: retângulos, círculos, linhas, caminhos e texto. Serve para o que não existe pronto: um gráfico, um medidor, a rota do passeio. O desenho acontece num **`DrawScope`**, que sabe o tamanho da folha e a densidade da tela.

> [!analogia] Batalha naval no papel
>
> No papel quadriculado, ninguém diz “ponha o navio mais ou menos ali”. Diz **B4**: tantos quadradinhos para o lado, tantos para baixo, contando **do canto de cima**. Para um navio de três casas, diz também o tamanho. Quem ouve pinta exatamente aquilo, no lugar exato. O `Canvas` é essa folha, com quadradinhos do tamanho de um pixel.

```animacao
batalha-naval-kt
```

## O gráfico da semana

Quantos minutos o Rex andou em cada dia:

```kotlin Semana.kt
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.layout.*
import androidx.compose.material3.MaterialTheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.unit.dp

@Composable
fun GraficoDaSemana(minutos: List<Int>, modifier: Modifier = Modifier) {
    val cor = MaterialTheme.colorScheme.primary
    val maior = minutos.maxOrNull()?.coerceAtLeast(1) ?: 1

    Canvas(
        modifier
            .fillMaxWidth()
            .height(120.dp)
            .testTag("grafico")
            .semantics { contentDescription = "Minutos por dia: ${minutos.joinToString()}" }
    ) {
        val vao = 8.dp.toPx()
        val largura = (size.width - vao * (minutos.size - 1)) / minutos.size

        minutos.forEachIndexed { i, valor ->
            val altura = size.height * valor / maior
            drawRoundRect(
                color = cor,
                topLeft = Offset(x = i * (largura + vao), y = size.height - altura),
                size = Size(largura, altura),
                cornerRadius = CornerRadius(4.dp.toPx()),
            )
        }
    }
}
```

Três contas, e o resto é repetição:

1. A **largura** de cada barra: o espaço todo, menos os vãos, dividido pelos dias.
2. A **altura**: proporcional ao maior dia.
3. O **y**: como a folha começa em cima, a barra de altura 30 numa folha de 100 começa no **70**.

Fotografamos a tela e lemos os pixels, coluna por coluna, para conferir a altura das barras:

```text
dia 1: 30 min  ████████ 40 dp
dia 2: 45 min  ████████████ 60 dp
dia 3:  0 min   0 dp
dia 4: 60 min  ████████████████ 80 dp
dia 5: 15 min  ████ 20 dp
dia 6: 90 min  ████████████████████████ 120 dp
dia 7: 75 min  ████████████████████ 100 dp
```

## As ferramentas

| Função | Desenha |
| --- | --- |
| `drawRect`, `drawRoundRect` | Retângulo |
| `drawCircle`, `drawArc` | Círculo, fatia ou anel |
| `drawLine` | Linha reta |
| `drawPath` | Qualquer forma, ponto a ponto |
| `drawText` | Texto, com um `TextMeasurer` |
| `rotate { }`, `translate { }`, `clipRect { }` | Mudam a folha para o que está dentro das chaves |

A rota do passeio é um **caminho**: vá até o primeiro ponto, risque até o próximo.

```kotlin Rota.kt
import androidx.compose.foundation.layout.*
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.drawWithCache
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.*
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.unit.dp

/** Pontos de 0 a 1, para caber em qualquer tamanho. */
@Composable
fun Rota(pontos: List<Offset>, cor: Color, modifier: Modifier = Modifier) {
    Spacer(modifier.fillMaxWidth().height(160.dp).drawWithCache {
        val caminho = Path().apply {
            pontos.forEachIndexed { i, p ->
                val x = p.x * size.width
                val y = p.y * size.height
                if (i == 0) moveTo(x, y) else lineTo(x, y)
            }
        }
        val traco = Stroke(width = 4.dp.toPx(), cap = StrokeCap.Round, join = StrokeJoin.Round)

        onDrawBehind { drawPath(caminho, cor, style = traco) }
    })
}
```

**`drawWithCache`** monta o caminho uma vez, e só o refaz se o tamanho ou um estado lido ali mudar. Desenhar acontece até 120 vezes por segundo, e **criar objetos** a cada vez dá trabalho ao [coletor de lixo](/conceitos/alocacoes-e-coletor-de-lixo-em-kotlin).

## Atrás e na frente de outra peça

Nem sempre é preciso um `Canvas`. Um modificador desenha sobre a peça que já existe:

- **`drawBehind`**: atrás do conteúdo. Um grifo sob o texto.
- **`drawWithContent`**: você decide quando `drawContent()` acontece, e desenha antes ou depois.

## Desenho não tem botão nem texto

Para o Compose, o gráfico inteiro é **uma peça só**. Três consequências:

- O leitor de tela não vê barras. O `contentDescription` do exemplo faz esse papel.
- Tocar numa barra exige que **você** descubra qual, pela posição, com um [gesto](/conceitos/gestos-no-compose).
- `drawText` não segue o tamanho de letra sozinho se você medir em dp. Use **sp**.

> [!nao] Medir em pixel
>
> `drawCircle(radius = 20f)` parece bom no seu celular e vira um pontinho num mais denso. Toda medida fixa passa por `20.dp.toPx()`.

> [!atencao] Quando não desenhar
>
> Um cartão com canto redondo e sombra é um `Card`. Uma barra de progresso é um `LinearProgressIndicator`. Um gráfico com eixos, zoom e legenda é uma **biblioteca**. O `Canvas` brilha no meio: desenhos pequenos, seus, que ninguém fez igual.
