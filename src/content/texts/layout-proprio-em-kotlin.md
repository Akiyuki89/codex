> [!definicao]
>
> Um **layout próprio** é uma função que decide onde cada peça fica. O Compose entrega os filhos ainda sem tamanho, e você faz três passos: **medir** cada um, **decidir** o seu próprio tamanho e **colocar** cada um numa posição.

> [!analogia] O fotógrafo e a turma
>
> O fotógrafo da escola tem uma parede de três metros: é o limite. Primeiro ele **olha a altura** de cada criança. Depois decide quantas filas cabem. Por fim, diz “você aqui, você ali”. Ele não mede a mesma criança duas vezes, e ninguém escolhe o próprio lugar. Se decidisse o lugar antes de olhar as alturas, alguém ficaria escondido.

```animacao
fotografo-e-a-turma-kt
```

## Precisa mesmo?

[Row, Column e Box](/conceitos/column-row-e-box-em-kotlin) resolvem quase tudo. `FlowRow` quebra em linhas. Crie um layout quando a posição de uma peça **depende do tamanho de outra** de um jeito que essas não sabem fazer.

## O exemplo: uma escadinha

Cada passeio do dia aparece um degrau à direita do anterior:

```kotlin Escadinha.kt
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.layout.Layout
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.constrainHeight
import androidx.compose.ui.unit.constrainWidth

@Composable
fun Escadinha(
    degrau: Dp,
    modifier: Modifier = Modifier,
    conteudo: @Composable () -> Unit,
) {
    Layout(conteudo, modifier) { filhos, limites ->
        val recuo = degrau.roundToPx()

        // 1. medir
        val medidos = filhos.mapIndexed { i, filho ->
            val sobra = (limites.maxWidth - recuo * i).coerceAtLeast(0)
            filho.measure(limites.copy(minWidth = 0, minHeight = 0, maxWidth = sobra))
        }

        // 2. decidir o próprio tamanho
        val largura = medidos.withIndex().maxOfOrNull { (i, m) -> recuo * i + m.width } ?: 0
        val altura = medidos.sumOf { it.height }

        // 3. colocar
        layout(
            limites.constrainWidth(largura),
            limites.constrainHeight(altura),
        ) {
            var y = 0
            medidos.forEachIndexed { i, medido ->
                medido.placeRelative(x = recuo * i, y = y)
                y += medido.height
            }
        }
    }
}
```


Três peças, com 120, 80 e 100dp de largura:

```text
peça1: x=0 y=0 largura=120 altura=40
peça2: x=24 y=40 largura=80 altura=40
peça3: x=48 y=80 largura=100 altura=40
escada: x=0 y=0 largura=148 altura=120
```

A escada ficou com 148: a última peça começa em 48 e tem 100.

## As restrições

**`Constraints`** são quatro números, que vêm de fora para dentro: largura mínima e máxima, altura mínima e máxima. O tamanho volta de dentro para fora:

**Uma passada só**

```fluxo
Quem está fora diz os limites
O filho escolhe um tamanho dentro deles
O pai decide o próprio tamanho
O pai diz onde o filho fica
```

- `placeRelative` espelha a posição em idiomas escritos da direita para a esquerda, como o árabe. `place` não espelha.
- `constrainWidth` garante que você não devolva um tamanho proibido.

## Uma medida por filho

Medir a mesma peça duas vezes é proibido:

```kotlin Duas.kt
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.layout.Layout

@Composable
fun MedeDuasVezes() {
    Layout({ Text("Rex") }) { filhos, limites ->
        filhos[0].measure(limites)
        val medido = filhos[0].measure(limites)
        layout(medido.width, medido.height) { medido.place(0, 0) }
    }
}
```

```text
measure() may not be called multiple times on the same Measurable
```

Parece rigor à toa. É o que garante a velocidade: se cada nível medisse os filhos duas vezes, dez níveis dariam **mil** medições na peça do fundo. Com uma só, o custo cresce junto com o número de peças.

Precisa saber um tamanho **antes** de medir? Pergunte com as **medidas intrínsecas**: `filho.maxIntrinsicWidth(altura)`. É uma estimativa, sem gastar a medição.

## Mexer numa peça só

Para ajustar uma peça, `Modifier.layout` basta. Este sobrepõe um cartão ao de cima:

```kotlin Sobe.kt
import androidx.compose.ui.Modifier
import androidx.compose.ui.layout.layout
import androidx.compose.ui.unit.Dp

fun Modifier.subir(quanto: Dp): Modifier = layout { filho, limites ->
    val medido = filho.measure(limites)
    val y = quanto.roundToPx()
    layout(medido.width, (medido.height - y).coerceAtLeast(0)) { medido.place(0, -y) }
}
```

## Mudar conforme o espaço

`BoxWithConstraints` conta quanto espaço há e deixa você escolher **o que** mostrar. Ela é mais cara, porque só descobre o conteúdo no meio da medição. Dentro de cada item de uma lista comprida, evite. Para adaptar a tela inteira, prefira as [classes de tamanho](/conceitos/telas-grandes-e-dobraveis-em-kotlin).

> [!nao] Guardar tamanho em estado e usar no desenho seguinte
>
> `onSizeChanged { altura = it.height }` e, em outra peça, `Modifier.height(altura)`. A tela aparece errada num quadro e certa no próximo: dá uma piscada. Se uma peça depende do tamanho da outra, as duas são filhas do **mesmo** layout.

> [!atencao] Posição que muda todo quadro vai no passo 3
>
> Numa animação, leia o valor **dentro** do bloco `layout { }` de posicionamento, ou use `Modifier.offset { }`, com chaves. Assim o Compose refaz só a colocação, sem medir nem chamar os composables de novo. Com `Modifier.offset(x)`, sem chaves, ele refaz tudo a cada quadro.
