> [!definicao]
>
> O Android separa o armazenamento em dois. O **específico do aplicativo** é uma pasta sua, que os outros não leem, e que some ao desinstalar. O **compartilhado** é o que a pessoa vê como dela: fotos, vídeos, músicas, documentos. Nele, você entra por portas próprias, e não por caminho de pasta.

> [!analogia] O diário e o mural
>
> O seu **diário** fica na gaveta do quarto. Ninguém mais abre, e, se você se muda, vai junto. O **rascunho** fica na mesa, e quem faz a faxina pode jogar fora. Já a foto da festa vai para o **mural da sala**: todos veem, e continua lá depois que você sai de casa. Para ver uma foto do quarto do seu irmão, você não entra: **pede**, e ele traz.

```animacao
diario-e-mural-kt
```

## Onde pôr

| O que é | Lugar | Some ao desinstalar | O sistema pode apagar |
| --- | --- | --- | --- |
| Recibo que só o aplicativo usa | `context.filesDir` | Sim | Não |
| Miniatura, download refeito à toa | `context.cacheDir` | Sim | **Sim** |
| Arquivo grande só do aplicativo | `context.getExternalFilesDir(...)` | Sim | Não |
| Foto do passeio para a galeria | `MediaStore` | **Não** | Não |
| PDF que a pessoa quer guardar | Seletor de documentos | **Não** | Não |

Nenhuma dessas linhas pede permissão.

## O diário

```kotlin Recibos.kt
import android.content.Context
import androidx.test.core.app.ApplicationProvider
import java.io.File
import kotlinx.coroutines.*

class Recibos(private val context: Context) {
    private val pasta get() = File(context.filesDir, "recibos").apply { mkdirs() }

    suspend fun salvar(nome: String, texto: String) = withContext(Dispatchers.IO) {
        val novo = File(pasta, "$nome.tmp")
        novo.writeText(texto)
        check(novo.renameTo(File(pasta, nome))) { "não deu para gravar $nome" }
    }

    suspend fun ler(nome: String): String? = withContext(Dispatchers.IO) {
        File(pasta, nome).takeIf { it.exists() }?.readText()
    }
}

fun main() = runBlocking {
    val recibos = Recibos(ApplicationProvider.getApplicationContext())
    recibos.salvar("rex-0312.txt", "Rex, 30 min, R$ 25,00")
    println(recibos.ler("rex-0312.txt"))
    println(recibos.ler("bia-0312.txt"))
}
```

```text
Rex, 30 min, R$ 25,00
null
```

São os arquivos comuns do Kotlin. Duas atenções: disco é lento, então vá para `Dispatchers.IO`. E gravar num nome temporário e **renomear** no fim evita um recibo pela metade, se o aparelho desligar no meio.

## O mural

Para uma foto aparecer na galeria, você não grava num caminho. Pede ao **MediaStore** um lugar, recebe um endereço e escreve nele:

```kotlin Galeria.kt
import android.content.ContentValues
import android.content.Context
import android.graphics.Bitmap
import android.net.Uri
import android.os.Environment
import android.provider.MediaStore
import java.io.IOException
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext

suspend fun salvarNaGaleria(context: Context, foto: Bitmap, nome: String): Uri = withContext(Dispatchers.IO) {
    val ficha = ContentValues().apply {
        put(MediaStore.Images.Media.DISPLAY_NAME, "$nome.jpg")
        put(MediaStore.Images.Media.MIME_TYPE, "image/jpeg")
        put(MediaStore.Images.Media.RELATIVE_PATH, Environment.DIRECTORY_PICTURES + "/Passeador")
        put(MediaStore.Images.Media.IS_PENDING, 1)
    }
    val resolver = context.contentResolver
    val endereco = resolver.insert(MediaStore.Images.Media.EXTERNAL_CONTENT_URI, ficha)
        ?: throw IOException("a galeria recusou")

    resolver.openOutputStream(endereco)!!.use { foto.compress(Bitmap.CompressFormat.JPEG, 90, it) }

    ficha.clear()
    ficha.put(MediaStore.Images.Media.IS_PENDING, 0)
    resolver.update(endereco, ficha, null, null)
    endereco
}
```

`IS_PENDING` é a cortina: enquanto vale 1, os outros aplicativos não veem a foto pela metade. Este trecho vale do Android 10 em diante. Nos anteriores, era preciso pedir permissão para gravar.

## Pedir uma foto

O caminho antigo era pedir acesso a **todas** as fotos para usar uma. O **seletor de fotos** inverte: quem abre a galeria é o sistema, a pessoa escolhe, e o aplicativo recebe **só aquela**:

```kotlin EscolherFoto.kt
import android.net.Uri
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.PickVisualMediaRequest
import androidx.activity.result.contract.ActivityResultContracts.PickVisualMedia
import androidx.compose.material3.Button
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable

@Composable
fun EscolherFoto(aoEscolher: (Uri) -> Unit) {
    val seletor = rememberLauncherForActivityResult(PickVisualMedia()) { foto ->
        if (foto != null) aoEscolher(foto)
    }
    Button(onClick = { seletor.launch(PickVisualMediaRequest(PickVisualMedia.ImageOnly)) }) {
        Text("Escolher foto do cão")
    }
}
```

Desistiu? Vem `null`. Para documentos, troque por `OpenDocument`, e, para salvar um PDF onde a pessoa quiser, `CreateDocument`.

O que volta é um **`Uri`**, como `content://...`. Não é um caminho, e `File(uri.path)` não funciona. Abra com `contentResolver.openInputStream(uri)`. O [Coil](/conceitos/imagens-com-coil-em-kotlin) aceita o `Uri` direto.

## Copie o que for seu

O acesso àquela foto é **emprestado**: em geral, termina quando o aplicativo fecha. Se ela vai ser a foto do Rex, **copie** para `filesDir`, já reduzida, e guarde no [banco](/conceitos/room) o nome do arquivo.

## As permissões que você não deve pedir

- `READ_MEDIA_IMAGES` dá acesso às fotos todas. A Google Play só aceita em aplicativos que precisam disso o tempo inteiro, como uma galeria.
- `MANAGE_EXTERNAL_STORAGE` abre quase tudo. É para gerenciadores de arquivos e antivírus.
- `WRITE_EXTERNAL_STORAGE` não faz mais nada em aplicativos atuais, embora apareça em muito tutorial.

> [!nao] Guardar o caminho inteiro no banco
>
> A pasta do aplicativo muda se a pessoa o move para o cartão ou restaura num aparelho novo. Guarde só `rex-0312.jpg`, e monte o caminho com `filesDir` ao ler.

> [!atencao] O que vai na cópia de segurança
>
> O `filesDir` entra na cópia automática da conta Google da pessoa, com limite de 25 MB. O `cacheDir` não entra. Arquivos grandes ou que não devem sair do aparelho podem ir para `noBackupFilesDir`, uma pasta igual, só que fora da cópia.
