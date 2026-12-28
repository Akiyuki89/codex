> [!definicao]
>
> Um **Intent** (intenção) é um pedido que o seu aplicativo entrega ao Android: “abra esta tela” ou “quero ligar para este número”. O Android acha quem atende e o chama. É assim que aplicativos feitos por pessoas que nunca se falaram trabalham juntos.

> [!analogia] A carta e o anúncio no mural
>
> Há dois jeitos de pedir. A **carta com endereço** vai direto para a Dona Marta, e só ela abre. O **anúncio no mural** diz “preciso de alguém que conserte bicicleta”: qualquer um que saiba pode responder, e talvez **ninguém** responda. A carta é o Intent explícito. O anúncio é o implícito.

```animacao
carta-e-mural-kt
```

## Com endereço: uma tela sua

```kotlin FichaDoCao.kt
import android.content.Context
import android.content.Intent
import android.os.Bundle
import android.util.Log
import androidx.activity.ComponentActivity

class FichaDoCao : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        val id = intent.getLongExtra(ID, -1)
        if (id == -1L) {
            finish()
            return
        }
        Log.d("Passeador", "abrindo a ficha $id")
    }

    companion object {
        private const val ID = "id_do_cao"

        fun intent(contexto: Context, id: Long): Intent =
            Intent(contexto, FichaDoCao::class.java).putExtra(ID, id)
    }
}
```

Quem quer abrir escreve `startActivity(FichaDoCao.intent(this, 7))`.

```text Logcat
D/Passeador: abrindo a ficha 7
```

- Os dados extras (*extras*) vão num **pacote** de chaves e valores.
- A função `intent(...)` esconde o nome da chave. Quem chama não tem como errar.
- Mande o **id**, e não o cão inteiro. O pacote tem limite: cerca de **1 MB**, dividido entre tudo o que o aplicativo está trocando com o sistema naquele instante.

Dentro de um aplicativo de uma Activity só, trocar de tela é trabalho da [navegação](/conceitos/navegacao-no-compose), sem Intent.

## No mural: quem souber, faça

```kotlin Contatos.kt
import android.content.ActivityNotFoundException
import android.content.Context
import android.content.Intent
import android.net.Uri
import androidx.core.net.toUri

fun ligarParaTutor(telefone: String) = Intent(Intent.ACTION_DIAL, "tel:$telefone".toUri())

fun mostrarNoMapa(endereco: String) =
    Intent(Intent.ACTION_VIEW, "geo:0,0?q=${Uri.encode(endereco)}".toUri())

fun Context.tentarAbrir(pedido: Intent): Boolean = try {
    startActivity(pedido)
    true
} catch (e: ActivityNotFoundException) {
    false
}
```

Num aparelho **com** discador e **sem** aplicativo de mapas:

```text
tel:11999990000
ligar: true
geo:0,0?q=Parque%20das%20%C3%81guas%2C%20100
mapa: false
```

Um pedido implícito tem duas partes principais:

| Parte | Diz | Exemplo |
| --- | --- | --- |
| **Ação** | O que fazer | `ACTION_DIAL`, `ACTION_VIEW`, `ACTION_SEND` |
| **Dado** | Com o quê | `tel:...`, `geo:...`, `https:...` |

`ACTION_DIAL` abre o discador com o número escrito, e a **pessoa** aperta ligar. Por isso, não pede permissão. `ACTION_CALL` liga na hora, e pede.

## Responder ao mural

Para a sua tela atender pedidos de fora, ela se anuncia no manifesto:

```xml AndroidManifest.xml
<manifest xmlns:android="http://schemas.android.com/apk/res/android">
    <application>
        <activity android:name=".ReceberFoto" android:exported="true">
            <intent-filter>
                <action android:name="android.intent.action.SEND" />
                <category android:name="android.intent.category.DEFAULT" />
                <data android:mimeType="image/*" />
            </intent-filter>
        </activity>
    </application>
</manifest>
```

O **`intent-filter`** é a placa na porta: “aceito imagens que alguém queira enviar”. Agora o Passeador aparece quando a pessoa compartilha uma foto.

> [!nao] Confiar no que chega
>
> Uma tela com `exported="true"` recebe pedidos de **qualquer** aplicativo, com qualquer coisa nos extras. Confira tudo, como se fosse um formulário preenchido por um estranho. Veja [componentes exportados sem querer](/conceitos/componentes-exportados-sem-querer-em-kotlin).

## Pedir para depois: PendingIntent

Uma notificação é tocada quando o seu aplicativo talvez nem esteja aberto. O **`PendingIntent`** é uma procuração: você entrega ao sistema um Intent pronto, para ele usar **em seu nome**, mais tarde. Crie com `FLAG_IMMUTABLE`, que proíbe quem recebe de mudar o conteúdo.

> [!atencao] Perguntar antes pode dar a resposta errada
>
> Muito exemplo antigo confere com `resolveActivity(packageManager) != null` antes de abrir. Desde o Android 11, o sistema **esconde** a lista de aplicativos instalados, e essa pergunta pode devolver `null` mesmo havendo quem atenda. Tente abrir e trate a `ActivityNotFoundException`, como em `tentarAbrir`. Se precisa mesmo da lista, declare o que procura em `<queries>`, no manifesto.
