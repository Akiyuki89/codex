> [!definicao]
>
> A tela é redesenhada muitas vezes por segundo, e cada desenho é um **quadro**. Para o movimento parecer contínuo, o aplicativo precisa entregar cada quadro **dentro do prazo**: 16,7 milissegundos numa tela de 60 por segundo. Quando perde o prazo, a tela repete o quadro anterior, e a pessoa vê um soluço, chamado de **jank**.

> [!analogia] O desenho no canto do caderno
>
> Você desenha um bonequinho no canto de cada folha e solta as folhas com o polegar: ele **corre**. O polegar não espera ninguém. Se a folha 12 ficou em **branco** porque não deu tempo de desenhar, o boneco dá um **tranco** ali. Não adianta a folha 13 estar linda: quem olha reparou no tranco.

```animacao
boneco-no-caderno-kt
```

## Quanto tempo há

A conta é 1.000 milissegundos divididos pela quantidade de quadros. E um quadro que passou do prazo por **um** milissegundo não aparece um milissegundo depois. Ele espera a próxima vez da tela:

```kotlin Quadros.kt
import kotlin.math.ceil

/** Quantos quadros se perdem quando um deles leva [ms] para ficar pronto. */
fun perdidos(ms: Double, porSegundo: Int): Int =
    (ceil(ms * porSegundo / 1000) - 1).toInt().coerceAtLeast(0)

fun main() {
    val rolagem = listOf(7.0, 7.5, 17.5, 8.0, 48.0, 7.0)

    for (porSegundo in listOf(60, 90, 120)) {
        val prazo = 1000.0 / porSegundo
        val total = rolagem.sumOf { perdidos(it, porSegundo) }
        println("%3d por segundo: prazo de %4.1f ms, %d perdidos".format(porSegundo, prazo, total))
    }
    println("média: %.1f ms".format(rolagem.average()))
}
```

```text
 60 por segundo: prazo de 16,7 ms, 3 perdidos
 90 por segundo: prazo de 11,1 ms, 5 perdidos
120 por segundo: prazo de  8,3 ms, 7 perdidos
média: 15,8 ms
```

Repare em duas coisas. A média, 15,8 ms, cabe no prazo de 60 e **esconde** o quadro de 48. E o mesmo código que quase passa numa tela de 60 engasga mais na de 120, que é a dos aparelhos mais novos.

## Quem trabalha num quadro

**Dentro do prazo**

```fluxo
A thread principal recebe o toque e atualiza as animações
O Compose recompõe, mede e posiciona o que mudou
A lista de desenhos vai para a RenderThread
A RenderThread e a GPU pintam os pontos
Na vez da tela, o quadro aparece
```

- **Thread principal** é onde rodam os toques, o ciclo de vida, o Compose e tudo o que você não mandou para outro lugar.
- **RenderThread** é uma segunda thread, do próprio Android, que conversa com a **GPU**, o chip que pinta.

O seu código quase sempre pesa na primeira. Ler um arquivo, ordenar mil passeios ou montar um JSON ali **come** o tempo do quadro. A regra curta: na thread principal, só o que serve para desenhar. O resto vai para [outro dispatcher](/conceitos/dispatchers-em-kotlin).

## Lento, congelado, travado

| Nome | Quanto dura | O que a pessoa percebe |
| --- | --- | --- |
| Quadro lento | De 16 a 700 ms | A rolagem dá soluços |
| Quadro congelado | De 700 ms a 5 s | A tela parou, e o toque não responde |
| [ANR](/conceitos/anr-quando-o-aplicativo-trava-em-kotlin) | Mais de 5 s | O Android oferece fechar o aplicativo |

É o mesmo problema em três tamanhos. Comece pelos maiores.

## Achar os quadros lentos na mão de quem usa

O seu aparelho é bom, e o do cliente talvez não seja. A biblioteca **JankStats** (`androidx.metrics:metrics-performance`) avisa a cada quadro, no aparelho de verdade, e diz **em que tela** a pessoa estava:

```kotlin MainActivity.kt
import android.os.Bundle
import android.util.Log
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.material3.Text
import androidx.metrics.performance.JankStats
import androidx.metrics.performance.PerformanceMetricsState

class MainActivity : ComponentActivity() {
    private lateinit var medidor: JankStats

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContent { Text("Agenda") }

        val situacao = PerformanceMetricsState.getHolderForHierarchy(window.decorView)
        situacao.state?.putState("tela", "agenda")

        medidor = JankStats.createAndTrack(window) { quadro ->
            if (quadro.isJank) {
                val ms = quadro.frameDurationUiNanos / 1_000_000
                Log.d("Quadros", "$ms ms em ${quadro.states}")
            }
        }
    }

    override fun onResume() { super.onResume(); medidor.isTrackingEnabled = true }
    override fun onPause() { super.onPause(); medidor.isTrackingEnabled = false }
}
```

- **`isJank`** é a decisão da biblioteca. Por padrão, ela marca o quadro que levou o **dobro** do prazo.
- **`putState`** é o que torna o dado útil. “Perdemos 40 quadros” não ajuda. “Na agenda, rolando” ajuda.
- A função é chamada a **cada** quadro. Dentro dela, só some números. Mande o resumo ao sair da tela.

## Quando engasgar é aceitável

Nem todo quadro precisa ser perfeito. Uma tela que só troca um texto pode perder um quadro sem ninguém notar. Preocupe-se onde há **movimento**: rolar uma lista, arrastar, a transição entre telas, uma animação.

> [!nao] “No meu celular está liso”
>
> O seu aparelho é novo, está frio, na tomada e com pouca coisa aberta. Meça num [aparelho fraco](/conceitos/medir-em-aparelho-fraco-e-em-modo-release-em-kotlin), com a versão final. É lá que o soluço aparece.

> [!atencao] Ver sem instalar nada
>
> Nas opções do desenvolvedor do Android, a análise da renderização mostra uma **barra por quadro** em cima da tela, com uma linha no limite de 16 ms. Role a lista e veja quais barras passam da linha.
