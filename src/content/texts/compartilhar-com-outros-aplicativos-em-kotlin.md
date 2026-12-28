> [!definicao]
>
> Para mandar algo a outro aplicativo, você descreve o conteúdo num [Intent](/conceitos/intents-em-kotlin), e o Android abre a **Sharesheet**, a janela com quem pode receber. Um **arquivo** seu vai por um **`FileProvider`**, que empresta aquele arquivo sem abrir a sua pasta.

> [!analogia] Emprestar a bicicleta
>
> O vizinho pede a **bicicleta**. Você não entrega a chave da **casa** para ele ir buscar: leva a bicicleta até o portão, e só ela. Ele usa, não pode vender, e depois ela volta. Dar a chave seria mais rápido, e deixaria o resto da casa aberto.

```animacao
bicicleta-no-portao-kt
```

## Texto

```kotlin CompartilharTexto.kt
import android.content.Context
import android.content.Intent

fun convite(caes: List<String>, link: String): Intent {
    val envio = Intent(Intent.ACTION_SEND).apply {
        type = "text/plain"
        putExtra(Intent.EXTRA_TEXT, "Passeio com ${caes.joinToString(" e ")}: $link")
        putExtra(Intent.EXTRA_TITLE, "Convite para o passeio")
    }
    return Intent.createChooser(envio, null)
}

fun Context.compartilharConvite(caes: List<String>, link: String) =
    startActivity(convite(caes, link))
```

- **`ACTION_SEND`** quer dizer “tenho algo para entregar”.
- **`type`** decide quem aparece na lista. Seja específico: `image/jpeg`, e não `*/*`.
- **`EXTRA_TITLE`** é o título da prévia, na própria janela.
- **`createChooser`** abre a Sharesheet, igual em todos os aplicativos, com os contatos mais usados na frente. Não monte uma lista própria: ela fica desatualizada e não tem os contatos.

```kotlin Conferir.kt
import android.content.Intent

@Suppress("DEPRECATION")
fun main() {
    val janela = convite(listOf("Rex", "Bia"), "https://passeador.exemplo/passeio/7")
    val dentro = janela.getParcelableExtra<Intent>(Intent.EXTRA_INTENT)!!
    println(janela.action)
    println("${dentro.action} ${dentro.type}")
    println(dentro.getStringExtra(Intent.EXTRA_TEXT))
}
```

```text
android.intent.action.CHOOSER
android.intent.action.SEND text/plain
Passeio com Rex e Bia: https://passeador.exemplo/passeio/7
```

Um Intent **dentro** do outro: o de fora pede a janela, e o de dentro é o que será entregue ao escolhido.

## Uma foto

O caminho `/data/user/0/…/rex.jpg` só abre para o **seu** aplicativo. Mandá-lo assim resulta em `FileUriExposedException`. O `FileProvider` dá ao arquivo um endereço que outro aplicativo pode abrir.

Primeiro, declare-o no manifesto:

```xml AndroidManifest.xml
<manifest xmlns:android="http://schemas.android.com/apk/res/android">
    <application>
        <provider
            android:name="androidx.core.content.FileProvider"
            android:authorities="exemplo.passeador.arquivos"
            android:exported="false"
            android:grantUriPermissions="true">
            <meta-data
                android:name="android.support.FILE_PROVIDER_PATHS"
                android:resource="@xml/pastas" />
        </provider>
    </application>
</manifest>
```

Depois, diga **qual pasta** pode ser emprestada:

```xml res/xml/pastas.xml
<paths>
    <cache-path name="fotos" path="compartilhar/" />
</paths>
```

Só `compartilhar/`, dentro do cache. É o portão de casa: copie para lá o que vai emprestar. Um `path="."` abriria a casa toda.

```kotlin CompartilharFoto.kt
import android.content.ClipData
import android.content.Context
import android.content.Intent
import androidx.core.content.FileProvider
import java.io.File
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext

suspend fun Context.compartilharFoto(original: File) {
    val copia = withContext(Dispatchers.IO) {
        original.copyTo(File(cacheDir, "compartilhar/${original.name}"), overwrite = true)
    }
    val uri = FileProvider.getUriForFile(this, "exemplo.passeador.arquivos", copia)
    val envio = Intent(Intent.ACTION_SEND).apply {
        type = "image/jpeg"
        putExtra(Intent.EXTRA_STREAM, uri)
        clipData = ClipData.newRawUri(null, uri)
        addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
    }
    startActivity(Intent.createChooser(envio, null))
}
```

- O endereço fica assim: `content://exemplo.passeador.arquivos/fotos/rex.jpg`. O caminho verdadeiro não aparece.
- **`FLAG_GRANT_READ_URI_PERMISSION`** é o empréstimo: só leitura, só este arquivo, só para quem a pessoa escolher.
- **`clipData`** faz a permissão valer também para a prévia da própria janela.

Para várias fotos, use `ACTION_SEND_MULTIPLE` e uma lista de endereços.

## Receber

Para o Passeador aparecer na lista quando alguém compartilha uma foto do cachorro:

```xml AndroidManifest.xml
<manifest xmlns:android="http://schemas.android.com/apk/res/android">
    <application>
        <activity android:name=".ReceberFotoActivity" android:exported="true">
            <intent-filter>
                <action android:name="android.intent.action.SEND" />
                <category android:name="android.intent.category.DEFAULT" />
                <data android:mimeType="image/*" />
            </intent-filter>
        </activity>
    </application>
</manifest>
```

```kotlin Receber.kt
import android.content.Context
import android.content.Intent
import android.graphics.BitmapFactory
import android.net.Uri
import androidx.core.content.IntentCompat
import java.io.File
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext

private const val LIMITE = 10L * 1024 * 1024

suspend fun Context.guardarFotoRecebida(intent: Intent): File? = withContext(Dispatchers.IO) {
    if (intent.action != Intent.ACTION_SEND) return@withContext null
    val uri = IntentCompat.getParcelableExtra(intent, Intent.EXTRA_STREAM, Uri::class.java)
    if (uri?.scheme != "content") return@withContext null

    val destino = File.createTempFile("recebida", ".jpg", cacheDir)
    val copiou = runCatching {
        contentResolver.openInputStream(uri)?.use { entrada ->
            destino.outputStream().use { saida ->
                val bloco = ByteArray(8192)
                var total = 0L
                while (true) {
                    val lidos = entrada.read(bloco)
                    if (lidos < 0) break
                    total += lidos
                    check(total <= LIMITE) { "arquivo grande demais" }
                    saida.write(bloco, 0, lidos)
                }
            }
        }
    }.getOrNull() != null

    val medidas = BitmapFactory.Options().apply { inJustDecodeBounds = true }
    BitmapFactory.decodeFile(destino.path, medidas)
    if (copiou && medidas.outWidth > 0) destino else null.also { destino.delete() }
}
```

Quatro cuidados num bloco só:

- **Copie já.** A permissão acaba quando a sua tela fecha.
- **Limite o tamanho**, contando enquanto copia. Não acredite no tamanho informado.
- **Aceite só `content`.** Um endereço `file` poderia apontar para um arquivo **seu**, e o seu código o entregaria a estranhos.
- **Confira que é imagem mesmo.** O `image/*` do filtro é só o que o outro lado diz.

E escolha **você** o nome do arquivo. O nome que vem de fora pode trazer `../` e sair da pasta.

> [!nao] Emprestar sem prazo
>
> Não chame `grantUriPermission` à mão, para uma lista de aplicativos: essa permissão dura até você retirar. A do Intent acaba sozinha, quando a tela que recebeu termina.

> [!atencao] Um atalho para a pessoa certa
>
> Quem sempre manda fotos à dona do Rex pode ver a conversa **dela** na primeira linha da janela. São os *Direct Share targets*: publique atalhos com `ShortcutManagerCompat.pushDynamicShortcut`, e o Android aprende quais oferecer.
