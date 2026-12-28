> [!definicao]
>
> Muita gente aumenta a letra do celular, e quase ninguém conta. Do Android 14 em diante, ela pode chegar ao **dobro**. O **contraste** é a diferença de claridade entre a letra e o fundo. As duas coisas têm números combinados, e dá para **medir** as duas antes de publicar.

> [!analogia] O cardápio à luz de vela
>
> O restaurante é lindo: luz baixa, cardápio cinza-claro em papel creme, letra fininha. Na mesa ao lado, alguém acende a **lanterna do celular**. Outro estica o braço. Uma senhora pede ao garçom que leia, e escolhe **o primeiro** prato. Ninguém reclamou do cardápio. Só pediram menos coisas.

```animacao
cardapio-a-vela-kt
```

## A letra no dobro

Um botão com altura fixa parece correto no seu aparelho:

```kotlin Botoes.kt
import androidx.compose.foundation.layout.*
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp

@Composable
fun Fixo(texto: String, aoMedir: (cortou: Boolean) -> Unit) {
    Box(Modifier.width(160.dp).height(48.dp).padding(8.dp)) {
        Text(texto, fontSize = 16.sp, onTextLayout = { aoMedir(it.hasVisualOverflow) })
    }
}

@Composable
fun Flexivel(texto: String, aoMedir: (cortou: Boolean) -> Unit) {
    Box(Modifier.width(160.dp).heightIn(min = 48.dp).padding(8.dp)) {
        Text(texto, fontSize = 16.sp, onTextLayout = { aoMedir(it.hasVisualOverflow) })
    }
}
```


Desenhamos os dois com três preferências de letra:

```text
letra x1.0: altura fixa cabe, altura mínima cabe
letra x1.3: altura fixa cabe, altura mínima cabe
letra x2.0: altura fixa corta, altura mínima cabe
```

A troca é de uma palavra: **`heightIn(min = 48.dp)`** no lugar de `height(48.dp)`. O botão cresce com o texto. Vale o mesmo para cartões, barras e linhas de lista.

O que mais costuma quebrar:

- **`maxLines = 1`** num texto importante. Com a letra grande, sobra “Iniciar pa…”. Deixe quebrar a linha.
- **Tela sem rolagem.** O que cabia passa do fim, e o botão de confirmar some. Ponha `verticalScroll`.
- **Tudo numa linha só.** Com letra grande, uma `Row` apertada deve virar coluna. O `FlowRow` faz isso sozinho.
- **Letra em `dp`.** Ignora a preferência da pessoa. É quase sempre um erro.

O Android 14 trouxe ainda uma escala **não linear**: a letra miúda cresce mais que o título, que já era grande. Por isso, não multiplique tamanhos você mesmo.

## Contraste é uma conta

A fórmula é pública, do guia internacional de acessibilidade, o WCAG. Ela dá um número de **1** (cores iguais) a **21** (preto no branco):

```kotlin Contraste.kt
import kotlin.math.pow

fun claridade(cor: Int): Double {
    fun canal(deslocar: Int): Double {
        val c = (cor shr deslocar and 0xFF) / 255.0
        return if (c <= 0.04045) c / 12.92 else ((c + 0.055) / 1.055).pow(2.4)
    }
    return 0.2126 * canal(16) + 0.7152 * canal(8) + 0.0722 * canal(0)
}

fun contraste(a: Int, b: Int): Double {
    val (clara, escura) = listOf(claridade(a), claridade(b)).sortedDescending()
    return (clara + 0.05) / (escura + 0.05)
}

fun main() {
    val branco = 0xFFFFFF
    for ((nome, cor) in listOf("cinza-claro" to 0xAAAAAA, "cinza médio" to 0x767676, "verde vivo" to 0x34C759, "verde escuro" to 0x1B7F3B)) {
        val c = contraste(cor, branco)
        val serve = when { c >= 4.5 -> "qualquer texto"; c >= 3 -> "só texto grande"; else -> "não serve" }
        println("$nome no branco: %.1f, $serve".format(java.util.Locale.of("pt", "BR"), c))
    }
}
```

```text
cinza-claro no branco: 2,3, não serve
cinza médio no branco: 4,5, qualquer texto
verde vivo no branco: 2,2, não serve
verde escuro no branco: 5,1, qualquer texto
```

A regra: **4,5** para texto comum, e **3** para texto grande, a partir de 18sp, ou 14sp em negrito. Ícones que significam algo também pedem 3.

Verde vivo com letra branca é um erro clássico de botão. Some-se o **sol** na rua, que lava a tela, e o aplicativo de quem passeia com cães vira um espelho. As cores do [Material 3](/conceitos/temas-cores-e-tipografia-em-kotlin) vêm em pares, como `primary` e `onPrimary`, já com contraste. Use os pares, e confira só as cores que você inventou.

## Um alvo para o dedo

Um dedo não é uma ponta de lápis. A medida mínima é **48 por 48 dp**. Os componentes do Material já reservam esse espaço. Nos seus, a figura pode ser pequena, desde que a **área** não seja:

```kotlin Fechar.kt
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.size
import androidx.compose.material3.Icon
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.unit.dp
import br.com.passeador.R

@Composable
fun Fechar(aoTocar: () -> Unit) {
    Box(
        Modifier.size(48.dp).clickable(role = Role.Button, onClick = aoTocar),
        contentAlignment = Alignment.Center,
    ) {
        Icon(painterResource(R.drawable.pata), contentDescription = "Fechar", Modifier.size(20.dp))
    }
}
```

O Compose até estica a área de um alvo pequeno. Mas dois deles colados disputam o mesmo espaço, e a pessoa apaga quando queria editar.

## Não só pela cor

Passeio feito em verde, atrasado em vermelho. Para muita gente, **as duas são a mesma cor**. Acrescente uma palavra, um ícone ou uma forma. O teste é simples: tire uma foto da tela e deixe em **preto e branco**. O que deixou de fazer sentido?

E respeite quem desligou as animações nas configurações. As [animações do Compose](/conceitos/animacoes-no-compose) já obedecem a essa escolha.

## Conferir enquanto escreve

```kotlin Previas.kt
import androidx.compose.runtime.Composable
import androidx.compose.ui.tooling.preview.Preview
import androidx.compose.ui.tooling.preview.PreviewFontScale

@PreviewFontScale
@Preview(name = "escuro", uiMode = android.content.res.Configuration.UI_MODE_NIGHT_YES)
@Composable
fun PreviaDoBotao() {
    Flexivel("Iniciar passeio") {}
}
```

O **`@PreviewFontScale`** mostra a mesma peça em vários tamanhos de letra, lado a lado. No aparelho, o aplicativo **Accessibility Scanner**, do Google, aponta alvos pequenos e contraste baixo na tela aberta.

> [!nao] O ícone também cresce?
>
> Uma medida em `dp` não acompanha a letra. Um ícone ao lado de um texto grande parece encolhido. Se ele faz parte da frase, meça em `sp` e converta: `with(LocalDensity.current) { 20.sp.toDp() }`.

> [!atencao] Travar a escala em 1
>
> Existe código que força `fontScale = 1f` para “o layout não quebrar”. É como tirar os óculos de quem entra. O layout está dizendo que tem altura fixa em algum lugar. Procure-a.
