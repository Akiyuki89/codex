> [!definicao]
>
> **`Column`**, **`Row`** e **`Box`** são caixas invisíveis que **arrumam** as peças que você põe dentro. A primeira faz uma coluna, a segunda, uma fila, e a terceira, uma pilha vista de cima.

> [!analogia] Os livros da estante
>
> Você tem três jeitos de guardar livros. **Deitados**, um em cima do outro, fazendo uma torre: é a coluna. **Em pé**, lado a lado: é a fila. E há o **marcador** que você põe sobre a capa: os dois ocupam o mesmo lugar, e o de cima esconde o de baixo. É a caixa. Com esses três jeitos se arruma uma estante inteira.

```animacao
livros-da-estante-kt
```

## Os três

```kotlin Estante.kt
import androidx.compose.foundation.layout.*
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp

@Composable
fun LinhaDoCao(nome: String, hora: String) {
    Row(
        modifier = Modifier.fillMaxWidth().padding(16.dp),
        horizontalArrangement = Arrangement.spacedBy(12.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Box(Modifier.size(56.dp)) {
            Text("foto")
            Text("★", Modifier.align(Alignment.BottomEnd))
        }
        Column(Modifier.weight(1f)) {
            Text(nome)
            Text("Vila das Flores")
        }
        Text(hora)
    }
}
```

Uma linha com **três** peças: a caixa da foto, com uma estrela por cima, a coluna com dois textos, e a hora. Telas reais são isso, uma arrumação dentro da outra.

## Dois eixos, duas palavras

Cada caixa tem um eixo **principal**, por onde as peças vão, e o outro, **cruzado**:

| | `Column` | `Row` | `Box` |
| --- | --- | --- | --- |
| Eixo principal | De cima para baixo | Da esquerda para a direita | Não tem |
| Distribuir no principal | `verticalArrangement` | `horizontalArrangement` | |
| Alinhar no outro | `horizontalAlignment` | `verticalAlignment` | `contentAlignment` |

**Arrangement** é a **distribuição** ao longo do caminho. **Alignment** é o **encosto** no outro sentido.

Três peças de 50dp numa fila de 300dp. Onde cada uma começa:

```kotlin Distribuir.kt
import androidx.compose.foundation.layout.*
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.unit.dp

val jeitos = listOf(
    "Start" to Arrangement.Start,
    "Center" to Arrangement.Center,
    "SpaceBetween" to Arrangement.SpaceBetween,
    "SpaceEvenly" to Arrangement.SpaceEvenly,
    "spacedBy(10.dp)" to Arrangement.spacedBy(10.dp),
)

@Composable
fun Fila(nome: String, jeito: Arrangement.Horizontal) {
    Row(Modifier.width(300.dp), horizontalArrangement = jeito) {
        repeat(3) { Box(Modifier.size(50.dp).testTag("$nome$it")) }
    }
}
```

```text
Start           x=0  x=50  x=100
Center          x=75  x=125  x=175
SpaceBetween    x=0  x=125  x=250
SpaceEvenly     x=37  x=125  x=212
spacedBy(10.dp) x=0  x=60  x=120
```

## weight: repartir a sobra

O **`weight`** diz: “primeiro acomode quem tem tamanho próprio, depois me dê a **sobra**”. É o que faz a hora ir para o canto na `LinhaDoCao`. A mesma linha, medida numa tela de 411dp:

```kotlin Sobra.kt
import androidx.compose.foundation.layout.*
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.unit.dp

@Composable
fun Sobra() {
    Row(Modifier.fillMaxWidth()) {
        Box(Modifier.size(56.dp).testTag("foto"))
        Box(Modifier.weight(2f).height(56.dp).testTag("nome"))
        Box(Modifier.weight(1f).height(56.dp).testTag("rota"))
    }
}
```

```text
foto: x=0 y=0 largura=56 altura=56
nome: x=56 y=0 largura=237 altura=56
rota: x=293 y=0 largura=118 altura=56
```

Sobraram 355dp depois da foto. O peso 2 levou dois terços, e o peso 1, um terço.

## Box: um por cima do outro

O **último** escrito fica na frente. Use para selo sobre foto, texto sobre imagem, indicador de carregamento no meio da tela:

```kotlin Carregando.kt
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier

@Composable
fun Carregando() {
    Box(Modifier.fillMaxSize(), contentAlignment = Alignment.Center) {
        CircularProgressIndicator()
    }
}
```

## Por que não centraliza?

É a dúvida mais comum. Uma `Column` é, por padrão, do **tamanho do conteúdo**. Pedir o centro não muda nada, porque não há sobra. Dê espaço primeiro: `Modifier.fillMaxSize()` e depois `Arrangement.Center`.

> [!nao] Column com cem itens
>
> Ela cria e mede **todos**, mesmo os que ninguém vê. E, sem `verticalScroll`, os que passam da tela somem. Para lista, use [LazyColumn](/conceitos/lazycolumn-e-lazyrow-em-kotlin).

> [!atencao] Aninhar não custa caro aqui
>
> No sistema antigo, muitas caixas dentro de caixas deixavam a tela lenta, porque cada nível podia medir os filhos duas vezes. No Compose, cada filho é medido **uma vez** por passada. Pode combinar `Row` e `Column` à vontade. Se quebrar em linhas quando não couber, há o `FlowRow`.
