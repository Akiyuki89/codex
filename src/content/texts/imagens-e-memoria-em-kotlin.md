> [!definicao]
>
> Para ser desenhada, uma imagem precisa ser **aberta** na memória, ponto por ponto. Esse objeto é o **Bitmap**. O peso dele depende das **dimensões**, e não do tamanho do arquivo. Imagens são a maior causa de memória cheia no Android, e quase sempre porque foram abertas maiores do que aparecem.

> [!analogia] O outdoor dobrado na gaveta
>
> Um outdoor chega **dobrado**, num pacote do tamanho de um travesseiro. Você quer pô-lo num porta-retrato. Para ver a figura, é preciso **desdobrar**, e aí ele ocupa a sala. Melhor pedir à gráfica uma cópia de **dez centímetros**. Ela sai do mesmo original, cabe na mesa e ninguém nota a diferença.

```animacao
outdoor-na-gaveta-kt
```

## A conta

São 4 bytes por ponto: vermelho, verde, azul e transparência.

```kotlin Conta.kt
fun megas(largura: Int, altura: Int, bytesPorPonto: Int = 4) =
    "%.1f MB".format(largura.toLong() * altura * bytesPorPonto / 1024.0 / 1024.0)

fun main() {
    println("foto da câmera, 4000x3000: ${megas(4000, 3000)}")
    println("a mesma, com cores ampliadas: ${megas(4000, 3000, 8)}")
    println("tela cheia, 1080x2400: ${megas(1080, 2400)}")
    println("miniatura de 72 dp, 216x216: ${megas(216, 216)}")
}
```

```text
foto da câmera, 4000x3000: 45,8 MB
a mesma, com cores ampliadas: 91,6 MB
tela cheia, 1080x2400: 9,9 MB
miniatura de 72 dp, 216x216: 0,2 MB
```

O desperdício cresce ao **quadrado**. O dobro da largura necessária custa quatro vezes a memória. E a compressão do arquivo não ajuda em nada: um JPEG de 120 KB e um de 3 MB, com as mesmas dimensões, ocupam o mesmo.

## Pedir pequeno

Com o [Coil](/conceitos/imagens-com-coil-em-kotlin), basta dar um tamanho ao componente, e ele reduz. O cuidado é não deixar a imagem **sem** limite, porque aí ela vem inteira.

À mão, para um arquivo do aparelho, use o **`ImageDecoder`**, do Android 9 em diante. Ele conta as medidas **antes** de abrir:

```kotlin Abrir.kt
import android.graphics.Bitmap
import android.graphics.ImageDecoder
import java.io.File
import kotlin.math.roundToInt

fun abrir(arquivo: File, largura: Int, altura: Int): Bitmap =
    ImageDecoder.decodeBitmap(ImageDecoder.createSource(arquivo)) { decoder, info, _ ->
        val escala = minOf(largura.toFloat() / info.size.width, altura.toFloat() / info.size.height, 1f)
        decoder.setTargetSize(
            (info.size.width * escala).roundToInt().coerceAtLeast(1),
            (info.size.height * escala).roundToInt().coerceAtLeast(1),
        )
    }
```

O `1f` no `minOf` impede de **aumentar** uma foto pequena. E chame de dentro de `withContext(Dispatchers.IO)`: abrir imagem é lento.

No Android 8, o caminho é o `BitmapFactory`, em dois passos: ler as medidas com `inJustDecodeBounds`, e abrir com **`inSampleSize`**, que pula pontos. Ele só aceita potências de 2:

```kotlin Amostra.kt
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import java.io.ByteArrayOutputStream

fun amostra(largura: Int, altura: Int, querLargura: Int, querAltura: Int): Int {
    var n = 1
    while (largura / (n * 2) >= querLargura && altura / (n * 2) >= querAltura) n *= 2
    return n
}

fun main() {
    val arquivo = ByteArrayOutputStream()
    Bitmap.createBitmap(4000, 3000, Bitmap.Config.ARGB_8888).compress(Bitmap.CompressFormat.JPEG, 90, arquivo)
    val bytes = arquivo.toByteArray()

    val n = amostra(4000, 3000, 216, 216)
    val opcoes = BitmapFactory.Options().apply { inSampleSize = n }
    val foto = BitmapFactory.decodeByteArray(bytes, 0, bytes.size, opcoes)
    println("um ponto a cada $n: ${foto.width}x${foto.height}, ${foto.allocationByteCount / 1024} KB")
}
```

```text
um ponto a cada 8: 500x375, 732 KB
```

Saiu um pouco maior que o pedido, de propósito: pular mais uma vez deixaria a foto menor que a moldura, e borrada.

## A pasta errada

As figuras do próprio aplicativo ficam em pastas por [densidade](/conceitos/recursos-telas-e-idiomas-em-kotlin). A pasta diz ao Android **para que tela** a figura foi feita, e ele a aumenta para caber na sua:

```kotlin Pasta.kt
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import java.io.ByteArrayOutputStream

fun main() {
    val png = ByteArrayOutputStream()
    Bitmap.createBitmap(600, 400, Bitmap.Config.ARGB_8888).compress(Bitmap.CompressFormat.PNG, 100, png)
    val bytes = png.toByteArray()

    for ((pasta, densidade) in listOf("drawable-xxhdpi" to 480, "drawable" to 160)) {
        val opcoes = BitmapFactory.Options().apply { inDensity = densidade; inTargetDensity = 480 }
        val b = BitmapFactory.decodeByteArray(bytes, 0, bytes.size, opcoes)
        println("$pasta: ${b.width}x${b.height}, ${b.allocationByteCount / 1024} KB")
    }
}
```

```text
drawable-xxhdpi: 600x400, 937 KB
drawable: 1800x1200, 8437 KB
```

É a mesma figura de 600 por 400, num aparelho de densidade 480. Na pasta `drawable`, sem sobrenome, o Android entende que ela foi feita para uma tela de densidade 160 e a **triplica** em cada lado. São **nove** vezes a memória, por uma pasta. Fotos vão em `drawable-nodpi`, que não aumenta nada, ou na pasta da densidade certa. Ícones, em vetor.

## Um limite para guardar

Guardar imagens abertas evita refazer o trabalho ao rolar para trás. Sem limite, vira acúmulo. O `LruCache` joga fora a **usada há mais tempo**:

```kotlin Guardar.kt
import android.util.LruCache

fun main() {
    val cache = object : LruCache<String, ByteArray>(10_000) {
        override fun sizeOf(chave: String, foto: ByteArray) = foto.size
        override fun entryRemoved(cheio: Boolean, chave: String, velha: ByteArray, nova: ByteArray?) = println("saiu $chave")
    }
    cache.put("rex", ByteArray(4_000))
    cache.put("bia", ByteArray(4_000))
    cache.get("rex")
    cache.put("thor", ByteArray(4_000))
    println("ficaram: ${cache.snapshot().keys}")
}
```

```text
saiu bia
ficaram: [rex, thor]
```

A Bia saiu, e não o Rex, porque alguém tinha acabado de olhar o Rex. O Coil já faz isso por você. O limite razoável é o de umas **duas telas** cheias: num aparelho de 1080 por 2400, uns 20 MB. Mais que isso raramente deixa a rolagem melhor.

Dois carregadores no mesmo aplicativo, como Glide nas telas antigas e Coil nas novas, são **dois** caches. Escolha um.

## Devolver ao sair

Com o aplicativo escondido, ninguém vê as fotos, e elas seguem ocupando memória. Quando falta, o Android fecha primeiro quem ocupa mais, e a próxima abertura será [a frio](/conceitos/tempo-de-abertura-em-kotlin).

```kotlin PasseadorApp.kt
import android.app.Application
import androidx.lifecycle.DefaultLifecycleObserver
import androidx.lifecycle.LifecycleOwner
import androidx.lifecycle.ProcessLifecycleOwner
import coil3.ImageLoader
import coil3.PlatformContext
import coil3.SingletonImageLoader
import coil3.memoryCacheMaxSizePercentWhileInBackground

class PasseadorApp : Application(), SingletonImageLoader.Factory {
    override fun newImageLoader(context: PlatformContext): ImageLoader =
        ImageLoader.Builder(context).memoryCacheMaxSizePercentWhileInBackground(0.0).build()

    override fun onCreate() {
        super.onCreate()
        ProcessLifecycleOwner.get().lifecycle.addObserver(object : DefaultLifecycleObserver {
            override fun onStop(owner: LifecycleOwner) {
                SingletonImageLoader.get(this@PasseadorApp).memoryCache?.clear()
            }
        })
    }
}
```

São duas portas para o mesmo fim. A primeira linha pede ao Coil que esvazie o cache quando o sistema avisa que a tela sumiu. Por padrão, na versão 3.7, ele **não** esvazia. A segunda cobre um caso escondido: com um [serviço em primeiro plano](/conceitos/servicos-em-primeiro-plano-em-kotlin) ligado, como o do passeio, esse aviso **não vem**. O `ProcessLifecycleOwner` percebe assim mesmo que não há mais tela.

As imagens continuam no disco. Ao voltar, reaparecem num instante.

## O que a loja mede

O [Android vitals](/conceitos/android-vitals) passou a contar a memória de imagens. O limite é de **200 MB** com o aplicativo em segundo plano ou num serviço, e de **400 MB** guardado pelo sistema para reabrir. A partir de fevereiro de 2027, passar disso pode reduzir a visibilidade na Play Store.

> [!nao] `largeHeap="true"`
>
> Pedir mais memória no manifesto não conserta a foto gigante: só adia a queda, e deixa cada limpeza do coletor mais demorada. Descubra **qual** imagem está grande.

> [!atencao] Achar as repetidas
>
> No [Profiler](/conceitos/android-studio-profiler), o retrato da memória tem o filtro **Duplicate Bitmaps**: a mesma imagem aberta várias vezes. O culpado costuma ser um ícone aberto de novo em cada item da lista.
