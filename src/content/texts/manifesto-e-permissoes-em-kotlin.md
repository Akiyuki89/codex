> [!definicao]
>
> O **manifesto** é a ficha do aplicativo: que telas tem e que recursos do aparelho pretende usar. Uma **permissão** é a autorização para um desses usos. Algumas o Android dá sozinho. As que tocam na privacidade, **só a pessoa** pode dar, e pode tirar quando quiser.

> [!analogia] O hóspede e a cozinha
>
> Você recebe um hóspede. Antes de vir, ele avisou por escrito: “talvez eu cozinhe”. É o manifesto. Chegando, ele não sai abrindo a geladeira. **Na hora** do almoço, pergunta: “posso usar a cozinha?”. Se você diz não, ele pede uma pizza e continua sendo boa visita. Quem chega pedindo a chave de todos os cômodos na porta de entrada assusta.

```animacao
hospede-e-a-cozinha-kt
```

## Declarar

```xml AndroidManifest.xml
<manifest xmlns:android="http://schemas.android.com/apk/res/android">
    <uses-permission android:name="android.permission.INTERNET" />
    <uses-permission android:name="android.permission.CAMERA" />
    <uses-feature android:name="android.hardware.camera" android:required="false" />

    <application android:label="@string/app_name" />
</manifest>
```

O que não está aqui é **negado** sem nenhuma pergunta. `uses-feature` com `required="false"` diz que a câmera é bem-vinda, e que o aplicativo vive sem ela. Sem essa linha, a Play Store esconde o aplicativo dos aparelhos sem câmera.

## Dois tipos

| Tipo | Exemplo | Quem autoriza |
| --- | --- | --- |
| Normal | Internet, vibrar | O Android, na instalação |
| Perigosa (*dangerous*) | Câmera, localização, contatos, notificações | A pessoa, enquanto usa |

“Perigosa” é o nome oficial. Quer dizer que mexe com algo pessoal.

## Precisa mesmo?

A melhor permissão é a que você não pede. Para uma foto do cão, o **seletor de fotos** do sistema deixa a pessoa escolher uma imagem e entrega só aquela, **sem** permissão. Para fotografar, dá para [chamar o aplicativo de câmera](/conceitos/intents-em-kotlin) do aparelho.

## Pedir na hora certa

```kotlin FotoDoCao.kt
import android.Manifest
import android.content.pm.PackageManager
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts.RequestPermission
import androidx.compose.foundation.layout.Column
import androidx.compose.material3.Button
import androidx.compose.material3.Text
import androidx.compose.runtime.*
import androidx.compose.ui.platform.LocalContext
import androidx.core.content.ContextCompat

@Composable
fun FotoDoCao(abrirCamera: () -> Unit) {
    val contexto = LocalContext.current
    var negada by remember { mutableStateOf(false) }

    val pedido = rememberLauncherForActivityResult(RequestPermission()) { deixou ->
        negada = !deixou
        if (deixou) abrirCamera()
    }

    Column {
        Button(onClick = {
            val jaTem = ContextCompat.checkSelfPermission(contexto, Manifest.permission.CAMERA) ==
                PackageManager.PERMISSION_GRANTED
            if (jaTem) abrirCamera() else pedido.launch(Manifest.permission.CAMERA)
        }) { Text("Fotografar") }

        if (negada) Text("Sem a câmera, você ainda pode escolher uma foto da galeria.")
    }
}
```

O pedido sai do **toque no botão**: a pessoa sabe por que a pergunta apareceu. Simulando as duas respostas:

```text
--- a pessoa respondeu sim
câmera aberta
tela: Fotografar
--- a pessoa respondeu não
tela: Fotografar | Sem a câmera, você ainda pode escolher uma foto da galeria.
```

## E quando a pessoa diz não?

- Depois do **segundo** não, o Android para de mostrar a pergunta, e o seu pedido volta negado na hora.
- `shouldShowRequestPermissionRationale` devolve `true` quando vale **explicar** antes de perguntar de novo. *Rationale* é a justificativa.
- Se a pessoa mudou de ideia, só ela resolve, nas configurações do sistema. Ofereça um botão que leve até lá, sem insistir.

**Cada vez que for usar a câmera**

```fluxo
Já tenho a permissão?
Se não, vale explicar o motivo?
Pedir, a partir de um toque
Seguir com ou sem ela
```

A pessoa também pode dar **só desta vez**, dar só a localização **aproximada**, ou tirar a permissão mais tarde. Por isso, confira **sempre** antes de usar, e não só na primeira vez.

> [!nao] Pedir tudo na abertura
>
> Três perguntas seguidas, antes de a pessoa ver para que o aplicativo serve, terminam em três nãos. E o segundo não é quase definitivo.

> [!atencao] As bibliotecas também pedem
>
> O manifesto final junta o seu com o de cada biblioteca, e uma delas pode trazer uma permissão que você nunca escreveu. A loja cobra a explicação **de você**. Confira na aba **Merged Manifest**, que mostra de onde veio cada linha. Para remover uma, declare-a com `tools:node="remove"`.
