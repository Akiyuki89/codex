> [!definicao]
>
> Um **`Modifier`** (modificador) é uma corrente de ajustes para uma peça: tamanho, espaço em volta, fundo, borda, toque. Cada ponto acrescenta uma **camada**, e a ordem das camadas **muda o resultado**.

> [!analogia] O embrulho de presente
>
> Você tem uma caneca. Enrola em plástico-bolha, depois põe na caixa, depois no papel colorido. Quem recebe vê o **papel**. Agora troque a ordem: papel colorido primeiro, caixa por fora. As camadas são as mesmas, e o presente parece **outro**. Modifier é embrulho: o primeiro escrito é a camada de **fora**.

```animacao
embrulho-de-presente-kt
```

## A ordem, medida

As mesmas duas palavras, trocadas de lugar:

```kotlin Ordem.kt
import androidx.compose.foundation.layout.*
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.unit.dp

@Composable
fun Ordem() {
    Column {
        Box(Modifier.testTag("fora1").size(100.dp).padding(10.dp))
        Box(Modifier.testTag("fora2").padding(10.dp).size(100.dp))
    }
}
```

```text
fora1: x=0 y=0 largura=100 altura=100
fora2: x=0 y=100 largura=120 altura=120
```

- `size(100).padding(10)`: a caixa tem 100, e o recheio come por dentro. Sobram 80 para o conteúdo.
- `padding(10).size(100)`: primeiro 10 de espaço em volta, depois uma caixa de 100. No total, 120.

Leia da esquerda para a direita como **de fora para dentro**.

## Não existe margin

Outras tecnologias têm duas palavras, margem e recheio. Aqui há só `padding`, e a **posição** decide:

```kotlin Etiqueta.kt
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.unit.dp

@Composable
fun Etiqueta(texto: String, aoTocar: () -> Unit, modifier: Modifier = Modifier) {
    Text(
        texto,
        modifier
            .padding(4.dp)
            .clip(RoundedCornerShape(12.dp))
            .background(MaterialTheme.colorScheme.secondaryContainer)
            .clickable(onClick = aoTocar)
            .padding(horizontal = 12.dp, vertical = 6.dp),
    )
}
```

Camada por camada:

**De fora para dentro**

```fluxo
padding 4: espaço entre uma etiqueta e outra
clip: recorta os cantos de tudo o que vem depois
background: pinta o que já foi recortado
clickable: o toque vale na área pintada
padding 12 e 6: recheio, também tocável
```

Se `clickable` viesse **antes** do primeiro `padding`, o toque pegaria também o espaço vazio entre as etiquetas. Se `clip` viesse depois de `background`, os cantos ficariam quadrados.

## Os mais usados

| Para | Modifier |
| --- | --- |
| Tamanho | `size`, `width`, `height`, `fillMaxWidth`, `heightIn(min = 48.dp)` |
| Espaço | `padding`, `safeDrawingPadding` |
| Aparência | `background`, `clip`, `border`, `alpha` |
| Toque e rolagem | `clickable`, `verticalScroll`, `draggable` |
| Acessibilidade e teste | `semantics`, `testTag` |

Alguns só existem **dentro** de certas caixas: `weight` numa `Row` ou `Column`, `align` numa `Box`. Fora delas, não compila.

## O parâmetro modifier

Todo composable seu que desenha algo deve aceitar um, assim:

- com o nome `modifier` e o valor padrão `Modifier`;
- como o **primeiro parâmetro opcional**;
- aplicado **uma vez só**, na peça **de fora**.

Quem usa a `Etiqueta` decide onde ela fica e quanto espaço ocupa. Ela só decide como é por dentro.

> [!nao] Usar o modifier recebido em duas peças
>
> Se você o passa para a `Column` **e** para o `Text` de dentro, um `padding(16.dp)` pedido de fora entra **duas vezes**. O compilador não avisa.

## Reaproveitar

Um Modifier é um valor comum, que não muda depois de criado. Guarde numa variável, ou crie uma [função de extensão](/conceitos/funcoes-de-extensao-em-kotlin):

```kotlin Cartao.kt
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.dp

fun Modifier.moldura(cor: Color): Modifier = this
    .fillMaxWidth()
    .border(1.dp, cor, RoundedCornerShape(12.dp))
    .padding(16.dp)
```

> [!atencao] O tamanho pedido pode ser recusado
>
> `Modifier.size(500.dp)` dentro de uma caixa de 300 vira **300**. Quem está fora manda, e quem está dentro escolhe só entre o mínimo e o máximo que recebeu. Pelo mesmo motivo, em `size(100.dp).size(50.dp)` vale o **primeiro**. Para desobedecer, existe `requiredSize`, e o resultado costuma vazar da caixa.
