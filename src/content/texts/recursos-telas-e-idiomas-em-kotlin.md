> [!definicao]
>
> **Recurso** é tudo o que o aplicativo usa e que não é código: textos, cores, medidas, imagens. Cada um pode ter **várias versões**, em pastas com um sobrenome: idioma, tamanho de tela, modo escuro. O Android olha o aparelho e escolhe.

> [!analogia] O guarda-roupa conforme o tempo
>
> No armário há a gaveta de **verão**, a de **frio** e a de **chuva**. De manhã, você olha pela janela e abre a gaveta certa. Faltou capa de chuva? Pega o casaco comum, que serve para quase tudo. O Android faz isso toda vez que abre uma tela: olha o tempo, isto é, o aparelho, e abre a gaveta com o nome mais parecido.

```animacao
guarda-roupa-do-tempo-kt
```

## Duas gavetas de texto

```xml res/values/strings.xml
<resources>
    <string name="passear">Walk</string>
    <string name="saudacao">Hi, %1$s!</string>
    <plurals name="passeios">
        <item quantity="one">%d walk</item>
        <item quantity="other">%d walks</item>
    </plurals>
</resources>
```

```xml res/values-pt-rBR/strings.xml
<resources>
    <string name="passear">Passear</string>
    <string name="saudacao">Oi, %1$s!</string>
    <plurals name="passeios">
        <item quantity="one">%d passeio</item>
        <item quantity="many">%d de passeios</item>
        <item quantity="other">%d passeios</item>
    </plurals>
</resources>
```

A pasta **sem sobrenome** é a padrão, e precisa ter tudo. `%1$s` é a lacuna para o primeiro texto, e `%d`, para um número.

```kotlin Cabecalho.kt
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.res.pluralStringResource
import androidx.compose.ui.res.stringResource
import br.com.passeador.R

@Composable
fun Cabecalho(cao: String, passeios: Int) {
    Text(stringResource(R.string.saudacao, cao))
    Text(pluralStringResource(R.plurals.passeios, passeios, passeios))
}
```

O **mesmo código**, em três aparelhos:

```text
pt-rBR: Oi, Rex! | 2 passeios
en-rUS: Hi, Rex! | 2 walks
ja-rJP: Hi, Rex! | 2 walks
```

Em japonês, não havia pasta. Ele usou a padrão, sem quebrar.

## Plural não é um if

Escrever `if (n == 1) "passeio" else "passeios"` parece bastar. Só que cada idioma tem a sua regra: o russo tem três formas, e o árabe, seis. O `plurals` conhece todas. Em português do Brasil:

```text
0 passeio
1 passeio
2 passeios
1000000 de passeios
```

Repare no **zero**: para o Android, em português ele usa a forma do singular. Se você quer “Nenhum passeio”, trate o zero antes, com outro texto. E, a partir do milhão, entra a forma `many`, porque dizemos “1 milhão **de** passeios”.

## Os sobrenomes mais usados

| Pasta | Vale quando |
| --- | --- |
| `values-pt-rBR` | Português do Brasil |
| `values-night` | Modo escuro ligado |
| `values-sw600dp` | O lado **menor** da tela tem 600dp ou mais: um tablet |
| `drawable-xxhdpi` | Tela com muitos pontos por centímetro |
| `values-v31` | Android 12 ou mais novo |

## dp e sp

Dois celulares do mesmo tamanho podem ter o dobro de pontos (pixels) um do outro. Se você mede em pixels, o botão sai pequenino no mais nítido. Por isso existem medidas que não dependem do aparelho:

- **`dp`** para tamanhos e espaços. Vale mais ou menos o mesmo comprimento em qualquer tela.
- **`sp`** para letras. É o dp **mais** a preferência de quem aumentou a fonte nas configurações.

```kotlin Medidas.kt
import androidx.compose.ui.unit.Density
import androidx.compose.ui.unit.dp

fun main() {
    for (densidade in listOf(1f, 2f, 3f)) {
        val tela = Density(densidade)
        println("densidade $densidade: 48dp = ${with(tela) { 48.dp.toPx() }} px")
    }
}
```

```text
densidade 1.0: 48dp = 48.0 px
densidade 2.0: 48dp = 96.0 px
densidade 3.0: 48dp = 144.0 px
```

E a letra, para quem dobrou o tamanho da fonte nas configurações:

```kotlin Letras.kt
import androidx.compose.ui.unit.Density
import androidx.compose.ui.unit.sp

fun main() {
    val comum = Density(density = 1f, fontScale = 1f)
    val dobrada = Density(density = 1f, fontScale = 2f)
    for (letra in listOf(14.sp, 30.sp)) {
        println("$letra: ${with(comum) { letra.toPx() }} px vira ${with(dobrada) { letra.toPx() }} px")
    }
}
```

```text
14.0.sp: 14.0 px vira 26.0 px
30.0.sp: 30.0 px vira 38.0 px
```

A letra pequena quase dobrou, e o título cresceu bem menos. Desde o Android 14, a letra que já é grande aumenta menos, para a tela continuar cabendo.

Área de toque: **48dp** de lado, no mínimo. É a largura confortável de um polegar.

## Imagens

Ícone vai em **vetor** (`res/drawable/pata.xml`): é um desenho descrito em linhas, que cresce sem embaçar e ocupa pouco. O Android Studio converte um SVG em **New > Vector Asset**. Foto vai em WebP, e foto que vem da internet passa por uma [biblioteca de imagens](/conceitos/imagens-com-coil-em-kotlin).

> [!nao] Texto colado com +
>
> `"Oi, " + nome + "!"` prende a ordem das palavras do português. Noutro idioma, o nome pode vir antes. Use a lacuna `%1$s`, e o tradutor a põe onde precisar.

> [!atencao] O texto guardado envelhece
>
> Se o ViewModel guarda `contexto.getString(...)`, a pessoa troca o idioma do celular e a tela continua no antigo. Guarde o **número** do recurso, `R.string.saudacao`, e só vire texto dentro do composable, com `stringResource`. Ele é lido de novo quando o idioma muda.
