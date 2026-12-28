> [!definicao]
>
> Um **deep link** é um endereço que abre o aplicativo **numa tela**, e não na entrada. O **App Link** é um deep link com endereço de site (`https`) em que o dono do site **provou** que o aplicativo é dele. Por isso ele abre direto, sem perguntar com o que abrir.

> [!analogia] O ingresso com o número da poltrona
>
> O ingresso diz “fila G, poltrona 12”. Você entra e vai **direto** ao lugar, sem rodar pela sala. Na porta, o funcionário confere se o ingresso foi **emitido pelo teatro**, porque qualquer um pode imprimir um papel parecido. E, se a poltrona não existe, ele leva você ao saguão, e não para o meio do palco.

```animacao
ingresso-com-poltrona-kt
```

## Três tipos de link

| Tipo | Exemplo | Ao tocar |
| --- | --- | --- |
| Esquema próprio | `passeador://passeio/7` | Abre o aplicativo. Sem ele, dá erro. **Qualquer** aplicativo pode usar o mesmo nome |
| Link web | `https://…`, sem prova | Abre no navegador |
| **App Link** | `https://…`, com prova | Abre no aplicativo. Sem ele, abre no site |

Prefira sempre o App Link. O endereço `https` funciona em todo lugar: no e-mail, no computador, no iPhone.

## No aplicativo

O filtro diz quais endereços a Activity aceita:

```xml AndroidManifest.xml
<manifest xmlns:android="http://schemas.android.com/apk/res/android">
    <application>
        <activity
            android:name=".MainActivity"
            android:exported="true"
            android:launchMode="singleTop">
            <intent-filter android:autoVerify="true">
                <action android:name="android.intent.action.VIEW" />
                <category android:name="android.intent.category.DEFAULT" />
                <category android:name="android.intent.category.BROWSABLE" />

                <data android:scheme="https" />
                <data android:host="passeador.exemplo" />
                <data android:pathPrefix="/passeio" />
                <data android:pathPrefix="/convite" />
            </intent-filter>
        </activity>
    </application>
</manifest>
```

- **`autoVerify="true"`** manda o Android procurar a prova no site.
- **`BROWSABLE`** permite que o navegador chame. Sem ele, tocar no link de uma página não faz nada.
- **`exported="true"`** é necessário, porque quem chama é outro aplicativo.
- As linhas `<data>` se **combinam** todas entre si. Para regras diferentes por site, use dois filtros.

## No site

A prova é um arquivo público, em `https://passeador.exemplo/.well-known/assetlinks.json`:

```json assetlinks.json
[
  {
    "relation": ["delegate_permission/common.handle_all_urls"],
    "target": {
      "namespace": "android_app",
      "package_name": "exemplo.passeador",
      "sha256_cert_fingerprints": ["AB:CD:EF:01:23:45:67:89"]
    }
  }
]
```

A impressão digital (*fingerprint*) identifica o **certificado** que assina o aplicativo. A do exemplo está encurtada: a verdadeira tem 32 pares. Com a assinatura feita pela Play, a certa é a que aparece no Play Console, e **não** a do seu computador. É a causa mais comum de “funciona em desenvolvimento e não na loja”.

**Como o Android confere**

```fluxo
A pessoa instala o aplicativo
O Android lê os endereços com autoVerify
Ele baixa o assetlinks.json de cada site
Bateu: os links abrem no aplicativo
Não bateu: abrem no navegador
```

O arquivo precisa estar em `https`, com o tipo `application/json` e **sem redirecionar**.

## Do endereço à tela

Transforme o endereço num **destino** seu, com tipos, antes de qualquer coisa. Aqui entra a desconfiança: o texto veio de fora.

```kotlin Destino.kt
import android.net.Uri

sealed interface Destino {
    data object Inicio : Destino
    data class Passeio(val id: Long) : Destino
    data class Convite(val codigo: String) : Destino
}

private val CODIGO = Regex("[A-Z0-9]{6}")

fun destinoDe(uri: Uri?): Destino {
    if (uri?.scheme != "https" || uri.host != "passeador.exemplo") return Destino.Inicio
    val partes = uri.pathSegments
    return when (partes.firstOrNull()) {
        "passeio" -> partes.getOrNull(1)?.toLongOrNull()?.takeIf { it > 0 }?.let(Destino::Passeio)
        "convite" -> uri.getQueryParameter("codigo")?.takeIf(CODIGO::matches)?.let(Destino::Convite)
        else -> null
    } ?: Destino.Inicio
}
```

```kotlin Testar.kt
import android.net.Uri

fun main() {
    listOf(
        "https://passeador.exemplo/passeio/7",
        "https://passeador.exemplo/convite?codigo=REX123",
        "https://passeador.exemplo/passeio/7%20OR%201=1",
        "https://passeador.exemplo.golpe.exemplo/passeio/7",
        "https://passeador.exemplo/pagina-antiga",
    ).forEach { println("${destinoDe(Uri.parse(it))}  <-  $it") }
}
```

```text
Passeio(id=7)  <-  https://passeador.exemplo/passeio/7
Convite(codigo=REX123)  <-  https://passeador.exemplo/convite?codigo=REX123
Inicio  <-  https://passeador.exemplo/passeio/7%20OR%201=1
Inicio  <-  https://passeador.exemplo.golpe.exemplo/passeio/7
Inicio  <-  https://passeador.exemplo/pagina-antiga
```

O penúltimo endereço **começa** igual ao nosso e é de outro dono. Por isso comparamos o `host` inteiro, e não com `startsWith`.

Na Activity, o link chega por dois caminhos. Tratar só o primeiro é um defeito comum:

```kotlin MainActivity.kt
import android.content.Intent
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.material3.Text
import androidx.compose.runtime.*

class MainActivity : ComponentActivity() {
    private var destino by mutableStateOf<Destino>(Destino.Inicio)

    override fun onCreate(estado: Bundle?) {
        super.onCreate(estado)
        if (estado == null) destino = destinoDe(intent.data)
        setContent { Text("Tela: $destino") }
    }

    override fun onNewIntent(intent: Intent) {
        super.onNewIntent(intent)
        destino = destinoDe(intent.data)
    }
}
```

`onCreate` vale com o aplicativo **fechado**. `onNewIntent`, com ele já **aberto**. No projeto real, o destino vira uma rota da [navegação](/conceitos/navegacao-com-tipos-em-kotlin). Ponha a tela inicial por baixo dela, para o botão de voltar levar à agenda, e não para fora.

## Conferir

```bash Terminal
adb shell pm verify-app-links --re-verify exemplo.passeador
adb shell pm get-app-links exemplo.passeador
adb shell am start -W -a android.intent.action.VIEW -d "https://passeador.exemplo/passeio/7"
```

O segundo comando mostra o estado de cada site. **`verified`** quer dizer que a prova bateu. Espere alguns segundos depois do primeiro, porque a conferência usa a rede.

Do Android 15 em diante, o arquivo do site pode trazer também regras de **quais páginas** abrem no aplicativo. Assim você tira uma página do aplicativo sem publicar uma versão nova.

> [!nao] Link que já faz a ação
>
> `https://passeador.exemplo/passeio/7/cancelar`, cancelando ao abrir, é um presente para o golpista: basta mandar o link. O link **leva até a tela**. Quem confirma é a pessoa, tocando num botão. E a tela confere se ela está logada e se o passeio é dela.

> [!atencao] Links do Firebase
>
> O Firebase Dynamic Links está obsoleto e será desligado em 11 de janeiro de 2027. Tutoriais antigos ainda o ensinam. O App Link faz a parte de abrir a tela. Para lembrar o convite de quem ainda **não** tinha o aplicativo, use a Play Install Referrer API.
