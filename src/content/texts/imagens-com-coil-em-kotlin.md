> [!definicao]
>
> O **Coil** carrega imagens com coroutines: baixa, decodifica, **reduz** ao tamanho em que ela vai aparecer, guarda em dois caches e mostra. No Compose, é o componente **`AsyncImage`**. A redução é a parte que evita o aplicativo fechar por falta de memória.

> [!analogia] O moldureiro
>
> Você chega com um pôster de dois metros e um porta-retrato de dez centímetros. O bom **moldureiro** não enrola o pôster e enfia no quadrinho: ele **mede a moldura** e faz uma cópia daquele tamanho. O original volta para o **depósito**, porque amanhã podem pedir uma moldura maior. E as cópias mais pedidas ficam no **balcão**, à mão.

```animacao
moldureiro-na-medida-kt
```

## Mostrar

São duas bibliotecas: `coil-compose`, com o componente, e `coil-network-okhttp`, que sabe baixar. Sem a segunda, um endereço `https` falha calado.

```kotlin FotoDoCao.kt
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.painter.ColorPainter
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.unit.dp
import coil3.compose.AsyncImage

@Composable
fun FotoDoCao(endereco: String?, nome: String, modifier: Modifier = Modifier) {
    val cinza = ColorPainter(Color.LightGray)
    AsyncImage(
        model = endereco,
        contentDescription = "Foto de $nome",
        placeholder = cinza,
        error = cinza,
        fallback = cinza,
        contentScale = ContentScale.Crop,
        modifier = modifier.size(72.dp).clip(CircleShape),
    )
}
```

| Parâmetro | Aparece quando |
| --- | --- |
| `placeholder` | Está carregando |
| `error` | Não conseguiu |
| `fallback` | O endereço é `null`: o cão não tem foto |
| `contentScale = Crop` | Preenche a moldura e corta a sobra |

O **`size` fixo** faz dois serviços. Diz ao Coil o tamanho da redução e reserva o lugar, para a lista não pular quando a foto chegar.

## O tamanho que ninguém vê

Uma foto de celular tem 4000 por 3000 pontos. O arquivo pesa 3 MB, porque está comprimido. Para mostrar, ela é **aberta** na memória, com quatro bytes por ponto: 4000 × 3000 × 4 = **48 MB**. Dez delas numa lista passam do que muitos aparelhos dão ao aplicativo.

Pedimos a mesma foto de dois jeitos, e olhamos o que ficou na memória:

```kotlin Medir.kt
import android.content.Context
import android.graphics.Bitmap
import androidx.test.core.app.ApplicationProvider
import coil3.ImageLoader
import coil3.request.ImageRequest
import coil3.request.SuccessResult
import coil3.request.allowHardware
import coil3.size.Size
import coil3.toBitmap
import java.io.ByteArrayOutputStream
import kotlinx.coroutines.runBlocking
import mockwebserver3.*
import okio.Buffer

fun main() = runBlocking {
    val context: Context = ApplicationProvider.getApplicationContext()
    val foto = ByteArrayOutputStream().also {
        Bitmap.createBitmap(4000, 3000, Bitmap.Config.ARGB_8888).compress(Bitmap.CompressFormat.JPEG, 90, it)
    }.toByteArray()
    val servidor = MockWebServer()
    servidor.dispatcher = object : Dispatcher() {
        override fun dispatch(request: RecordedRequest) =
            MockResponse.Builder().addHeader("Content-Type", "image/jpeg").body(Buffer().write(foto)).build()
    }
    servidor.start()

    val carregador = ImageLoader(context)
    suspend fun pedir(rotulo: String, tamanho: Size) {
        val pedido = ImageRequest.Builder(context)
            .data(servidor.url("/rex.jpg").toString()).size(tamanho).allowHardware(false).build()
        val r = carregador.execute(pedido) as SuccessResult
        val b = r.image.toBitmap()
        println("$rotulo ${b.width}x${b.height}, ${b.allocationByteCount / 1024} KB, de ${r.dataSource}")
    }
    pedir("inteira:    ", Size.ORIGINAL)
    pedir("na moldura: ", Size(216, 216))
    pedir("outra vez:  ", Size(216, 216))
    println("baixou ${servidor.requestCount} vez")
    servidor.close()
}
```

```text
inteira:     4000x3000, 46875 KB, de NETWORK
na moldura:  216x162, 136 KB, de DISK
outra vez:   216x162, 136 KB, de MEMORY_CACHE
baixou 1 vez
```

O tamanho 216 é o de 72 dp num aparelho de densidade 3. E repare na origem: a segunda foto saiu do **disco**, sem baixar de novo, e a terceira, da **memória**.

## Os dois caches

| | Memória | Disco |
| --- | --- | --- |
| Guarda | A foto aberta, já reduzida | O arquivo original |
| Velocidade | Na hora | Precisa abrir e reduzir |
| Dura | Enquanto o aplicativo vive | Até encher ou o sistema limpar |

Rolar a lista para cima usa a memória. Abrir amanhã usa o disco.

## Um carregador só

O padrão já serve. Para ajustar, faça a sua [`Application`](/conceitos/manifesto-e-permissoes-em-kotlin) fabricar o único:

```kotlin PasseadorApp.kt
import android.app.Application
import coil3.ImageLoader
import coil3.PlatformContext
import coil3.SingletonImageLoader
import coil3.disk.DiskCache
import coil3.request.crossfade
import okio.Path.Companion.toOkioPath

class PasseadorApp : Application(), SingletonImageLoader.Factory {
    override fun newImageLoader(context: PlatformContext) = ImageLoader.Builder(context)
        .crossfade(true)
        .diskCache {
            DiskCache.Builder()
                .directory(cacheDir.resolve("fotos").toOkioPath())
                .maxSizeBytes(100L * 1024 * 1024)
                .build()
        }
        .build()
}
```

`crossfade` faz a foto surgir aos poucos, em vez de estalar na tela.

## A foto trocada que não troca

O cache é por **endereço**. A Ana trocou a foto do Rex, o servidor guardou no mesmo `caes/7/foto.jpg`, e o aplicativo segue com a antiga. O conserto bom é no servidor: um endereço novo a cada foto, como `foto-a81f.jpg`. Se não dá, ponha a versão no fim: `foto.jpg?v=3`.

> [!nao] Baixar a de 4000 para mostrar 72 dp
>
> O Coil reduz a **memória**, e não o **download**: os 3 MB vieram inteiros. Numa lista de cinquenta cães são 150 MB do plano de dados da pessoa. Peça ao servidor uma miniatura, com o tamanho no endereço, e deixe a grande para a tela de detalhe.

> [!atencao] SubcomposeAsyncImage em lista, não
>
> Ele permite pôr qualquer composable no lugar do carregamento, e custa caro por item. Em listas, use `AsyncImage` com `placeholder`. Para animar o carregamento, `rememberAsyncImagePainter` e o estado dele resolvem.
