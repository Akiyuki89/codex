> [!definicao]
>
> O **tema** é o lugar onde o aplicativo decide as suas **cores**, as suas **letras** e as suas **formas**. As telas não escrevem “verde”: pedem “a cor principal”, e o tema responde. Troque a resposta num arquivo, e o aplicativo inteiro muda.

> [!analogia] As cores da escola de samba
>
> A escola decide as cores **uma vez**, no começo do ano. Daí em diante, cada ala pergunta “qual é a cor principal? e a do detalhe?”, e costura. Ninguém na ala dos passistas inventa um azul. No ano seguinte, muda a decisão, e as três mil fantasias mudam junto, **sem** redesenhar cada uma.

```animacao
cores-da-escola-kt
```

## O tema do Passeador

```kotlin Tema.kt
import android.os.Build
import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext

private val Claro = lightColorScheme(
    primary = Color(0xFF2E6B3F),
    onPrimary = Color.White,
    secondaryContainer = Color(0xFFD3E8D3),
    onSecondaryContainer = Color(0xFF0E1F12),
)

private val Escuro = darkColorScheme(
    primary = Color(0xFF9BD4A6),
    onPrimary = Color(0xFF003917),
    secondaryContainer = Color(0xFF384B3A),
    onSecondaryContainer = Color(0xFFD3E8D3),
)

@Composable
fun TemaPasseador(
    escuro: Boolean = isSystemInDarkTheme(),
    coresDoAparelho: Boolean = false,
    conteudo: @Composable () -> Unit,
) {
    val cores = when {
        coresDoAparelho && Build.VERSION.SDK_INT >= Build.VERSION_CODES.S -> {
            val contexto = LocalContext.current
            if (escuro) dynamicDarkColorScheme(contexto) else dynamicLightColorScheme(contexto)
        }
        escuro -> Escuro
        else -> Claro
    }
    MaterialTheme(colorScheme = cores, content = conteudo)
}
```

Envolva o aplicativo todo: `setContent { TemaPasseador { ... } }`. A mesma peça, nos dois modos do aparelho:

```text
claro : primary=#2E6B3F  contraste com onPrimary=6,4
escuro: primary=#9BD4A6  contraste com onPrimary=7,7
```

Nenhuma tela perguntou se está escuro. Só o tema sabe.

## Os papéis

| Papel | Onde aparece |
| --- | --- |
| `primary` | A ação principal |
| `secondaryContainer` | Destaque leve: uma etiqueta, um item escolhido |
| `surface` | O fundo |
| `surfaceContainer` | Cartões e barras, um tom ao lado do fundo |
| `error` | Problema |

Cada um tem o seu par **`on...`**, a cor para escrever **em cima**. A saída acima mediu o contraste: o mínimo recomendado para texto comum é **4,5**. Misturar pares diferentes é a causa de quase todo texto ilegível.

Você não precisa escolher as trinta cores na mão. O **Material Theme Builder**, no site do Material, recebe uma cor e devolve o arquivo pronto, com os pares calculados.

> [!nao] Color.White solto na tela
>
> `Text("Rex", color = Color.White)` some no modo claro, e `background(Color.White)` cega no escuro. Se uma cor está escrita dentro de uma tela, ela não vai obedecer ao tema. Procure por `Color(` fora do arquivo do tema de vez em quando.

## No escuro, não é só inverter

- O fundo é cinza bem escuro, e não preto puro.
- A cor principal fica **mais clara** e menos viva, para não vibrar.
- Sombra não aparece. Quem mostra que um cartão está na frente é um tom mais claro.

## As cores da pessoa

Com `dynamicLightColorScheme`, as cores vêm do **papel de parede**. É simpático, e some com a sua marca. Um meio-termo comum: deixar como opção nas configurações.

## Letras

O tema também guarda quinze estilos de texto, com nomes de função: `display`, `headline`, `title`, `body` e `label`, cada um em três tamanhos.

```kotlin Letras.kt
import androidx.compose.material3.Typography
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.sp

val LetrasDoPasseador = Typography(
    titleLarge = TextStyle(
        fontFamily = FontFamily.Serif,
        fontWeight = FontWeight.SemiBold,
        fontSize = 22.sp,
        lineHeight = 28.sp,
    ),
)
```

Entregue com `MaterialTheme(typography = LetrasDoPasseador, ...)`. Os que você não mudar continuam no padrão. Para uma fonte sua, ponha o arquivo em `res/font` e use `FontFamily(Font(R.font.nome))`.

O tamanho sempre em **`sp`**: ele cresce com a [preferência da pessoa](/conceitos/tamanho-de-fonte-e-contraste-em-kotlin).

## Formas

`Shapes(medium = RoundedCornerShape(20.dp))` muda o canto dos cartões em todo lugar. É a mudança que mais transforma a cara do aplicativo com menos linhas.

> [!atencao] Quando faltar um papel
>
> O Passeador quer uma cor para “passeio em andamento”, e o Material não tem esse papel. Não use `tertiary` fingindo que é isso. Crie um pequeno conjunto seu, com claro e escuro, e entregue-o ao lado do `MaterialTheme` com um [CompositionLocal](/conceitos/compositionlocal-em-kotlin).
