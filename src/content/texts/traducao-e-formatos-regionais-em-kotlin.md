> [!definicao]
>
> **Traduzir** é trocar as palavras. **Regionalizar** é trocar também a forma: 10/03 ou 3/10, `1.234,56` ou `1,234.56`, semana que começa no domingo ou na segunda. O Android sabe as regras de centenas de regiões. O seu trabalho é **perguntar** a ele, em vez de escrever as do seu país no código.

> [!analogia] O sapato com número de cada país
>
> O **pé** é o mesmo. No Brasil, a caixa diz 38. Nos Estados Unidos, 7. Na Inglaterra, 5. O vendedor cuidadoso não muda o sapato: pergunta de onde é o cliente e lê a **etiqueta** certa. Quem anota “38” e manda pelo correio, sem dizer de qual tabela, faz alguém receber um sapato que **não cabe**.

```animacao
sapato-de-cada-pais-kt
```

## O mesmo passeio, quatro lugares

As palavras ficam em [recursos](/conceitos/recursos-telas-e-idiomas-em-kotlin), uma pasta por idioma. Os **formatos** saem do código, com o **`Locale`**, que junta idioma e região:

```kotlin Formatos.kt
import java.text.NumberFormat
import java.time.LocalDate
import java.time.LocalTime
import java.time.format.DateTimeFormatter
import java.time.format.FormatStyle
import java.util.Currency
import java.util.Locale

fun preco(valor: Double, moeda: String, regiao: Locale): String {
    val m = Currency.getInstance(moeda)
    return NumberFormat.getCurrencyInstance(regiao).apply {
        currency = m
        minimumFractionDigits = m.defaultFractionDigits
        maximumFractionDigits = m.defaultFractionDigits
    }.format(valor)
}

fun main() {
    val dia = LocalDate.of(2027, 3, 10)
    val hora = LocalTime.of(16, 30)
    for (etiqueta in listOf("pt-BR", "en-US", "de-DE", "ja-JP")) {
        val regiao = Locale.forLanguageTag(etiqueta)
        val data = dia.format(DateTimeFormatter.ofLocalizedDate(FormatStyle.SHORT).withLocale(regiao))
        val horario = hora.format(DateTimeFormatter.ofLocalizedTime(FormatStyle.SHORT).withLocale(regiao))
        println("$etiqueta | $data | $horario | ${preco(1234.5, "BRL", regiao)}")
    }
}
```

```text
pt-BR | 10/03/2027 | 16:30 | R$ 1.234,50
en-US | 3/10/27 | 4:30 PM | R$1,234.50
de-DE | 10.03.27 | 16:30 | 1.234,50 R$
ja-JP | 2027/03/10 | 16:30 | R$1,234.50
```

O detalhe pode variar um pouco entre versões do Android, porque as regras são atualizadas. Portanto, não escreva testes que esperem o texto exato, nem tente **ler de volta** um valor formatado.

Repare no dinheiro. O preço é em **reais** nos quatro. O alemão vê reais escritos do jeito dele. Quem troca a moeda junto com o idioma transforma R$ 1.234 em US$ 1.234, e dá prejuízo. **A moeda faz parte do preço**, e viaja com ele do servidor. As duas linhas de `FractionDigits` também importam: o iene não tem centavos, e sem elas o formato japonês cortaria os centavos do real. Veja [números grandes e dinheiro](/conceitos/numeros-grandes-e-dinheiro-em-kotlin).

## Frases inteiras

Montar uma frase aos pedaços funciona só no seu idioma:

```xml res/values/strings.xml
<resources>
    <!-- %1$s: nome do cão. %2$s: hora já formatada. Aparece na notificação. -->
    <string name="aviso_chegada">%1$s chega às %2$s</string>
    <plurals name="caes_na_fila">
        <item quantity="one">%d cão na fila</item>
        <item quantity="many">%d de cães na fila</item>
        <item quantity="other">%d cães na fila</item>
    </plurals>
</resources>
```

- **Lacunas numeradas.** `%1$s` e `%2$s` deixam o tradutor trocar a ordem. Em japonês, a hora viria antes.
- **Comentário para quem traduz.** “Passeio” é a caminhada ou a excursão? Quem traduz vê só a lista, sem a tela.
- **`plurals` para quantidade**, porque cada idioma tem a sua regra.
- **Nada de texto dentro de imagem.**

## O texto que cresce

Uma palavra curta em português pode dobrar em alemão. E há idiomas que se leem **da direita para a esquerda**, como o árabe. O Compose espelha a tela sozinho, desde que você fale em **começo** e **fim**, e não em esquerda e direita:

```kotlin Linha.kt
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.unit.dp

@Composable
fun Linha(nome: String, hora: String) {
    Row(Modifier.fillMaxWidth().padding(start = 24.dp)) {
        Text(nome, Modifier.weight(1f).testTag("nome"))
        Text(hora, Modifier.testTag("hora"))
    }
}
```

```text
lendo da esquerda: nome | hora
lendo da direita: hora | nome
```

A setinha de “próximo” também precisa virar. Num desenho vetorial, `android:autoMirrored="true"` cuida disso. Já o relógio e o logotipo **não** viram.

## Testar sem saber árabe

O Android tem dois idiomas de mentira, as **pseudolocales**:

```kotlin app/build.gradle.kts
android {
    buildTypes {
        debug {
            isPseudoLocalesEnabled = true
        }
    }
}
```

- **English (XA)** estica o texto e põe acentos e colchetes: `[Śţåŕţ ŵåļķ one two]`. O que aparecer **sem** colchetes está escrito direto no código.
- **AR (XB)** espelha tudo.

Escolha um deles nas configurações de idioma do aparelho, e em dois minutos aparecem os cortes e os textos esquecidos.

## O idioma só deste aplicativo

Desde o Android 13, a pessoa pode usar o celular em inglês e **um** aplicativo em português. Para aparecer nessa lista, basta o plugin gerar a relação dos seus idiomas:

```kotlin app/build.gradle.kts
android {
    androidResources {
        generateLocaleConfig = true
    }
}
```

Crie também `res/resources.properties`, com `unqualifiedResLocale=pt-BR`, que diz qual é o idioma da pasta sem sobrenome. Se quiser um seletor dentro do aplicativo:

```kotlin Idioma.kt
import androidx.appcompat.app.AppCompatDelegate
import androidx.core.os.LocaleListCompat

fun usarIdioma(etiqueta: String?) {
    val lista = if (etiqueta == null) LocaleListCompat.getEmptyLocaleList()
    else LocaleListCompat.forLanguageTags(etiqueta)
    AppCompatDelegate.setApplicationLocales(lista)
}
```

A escolha fica igual à das configurações do sistema. A lista vazia volta a seguir o aparelho. Nas versões antes do Android 13, isso exige que a tela seja uma `AppCompatActivity`.

## O que não é para gente

Data, número e texto que vão para o **servidor** ou para um arquivo não têm região. Aqui mora um erro que só aparece no celular dos outros:

```kotlin ParaOServidor.kt
import java.time.Instant
import java.time.ZoneId
import java.util.Locale

fun main() {
    Locale.setDefault(Locale.forLanguageTag("pt-BR"))
    val nota = 4.5
    println("""{"nota": ${"%.1f".format(nota)}}""")
    println("""{"nota": ${"%.1f".format(Locale.ROOT, nota)}}""")

    val inicio = Instant.parse("2027-03-10T19:30:00Z")
    println("guardar: $inicio")
    println("mostrar: ${inicio.atZone(ZoneId.of("America/Sao_Paulo")).toLocalTime()}")
}
```

```text
{"nota": 4,5}
{"nota": 4.5}
guardar: 2027-03-10T19:30:00Z
mostrar: 16:30
```

O primeiro JSON está **quebrado**: a vírgula veio da região do aparelho. No emulador em inglês, tudo passava. Use `Locale.ROOT`, que quer dizer “nenhuma região”, ou deixe a [serialização](/conceitos/kotlinx-serialization-em-kotlin) escrever.

Para a hora, guarde o **instante** (`Instant`, em UTC) e converta só ao mostrar. Um passeio acontece no fuso do **cão**: quem viaja e abre a agenda quer ver a hora de lá.

**Um idioma novo**

```fluxo
Procure textos no código com a pseudolocale
Mande os textos com comentários e fotos das telas
Confira as telas mais usadas com alguém que fale o idioma
Traduza também a página da loja
Publique e ouça quem usa
```

> [!nao] Traduzir com máquina
>
> Serve para começar e para o texto de apoio. Confira com uma pessoa o que envolve dinheiro, segurança ou exclusão. “Cancelar” ao lado de “Cancelar passeio” é confuso até em português.

> [!atencao] O idioma pela localização
>
> Quem está em Lisboa pode ler inglês, e quem lê português pode estar em Tóquio. O aparelho **já diz** o idioma e a região preferidos. Use os dele, e nunca adivinhe pelo mapa nem pela operadora.
