> [!definicao]
>
> Um aplicativo Android é feito de **componentes**: telas, serviços, receptores de avisos, provedores de dados. Cada um tem um interruptor, o **`android:exported`**. Com `true`, **qualquer aplicativo** do aparelho pode chamá-lo, na hora que quiser e com os dados que quiser. Muitas falhas são só isso: uma porta que ninguém lembrava aberta.

> [!analogia] A janela dos fundos
>
> A porta da frente tem fechadura, campainha e olho mágico. Todo mundo entra por ali. Na reforma, o pedreiro abriu a **janela dos fundos** para passar um cano, e ela ficou assim. Dá direto no **escritório**. A família tranca a porta toda noite, tranquila. Ninguém arrombou nada: a janela **estava aberta**.

```animacao
janela-dos-fundos-kt
```

## Achar as abertas

Este é um manifesto do Passeador, com um descuido. E um programa que lista as portas:

```kotlin Portas.kt
import javax.xml.parsers.DocumentBuilderFactory
import org.w3c.dom.Element

const val ANDROID = "http://schemas.android.com/apk/res/android"

val manifesto = """
<manifest xmlns:android="$ANDROID"><application>
    <activity android:name=".MainActivity" android:exported="true"/>
    <activity android:name=".AjustarPrecoActivity" android:exported="true"/>
    <activity android:name=".CodigoDoPortaoActivity" android:exported="false"/>
    <service android:name=".PasseioService" android:exported="false"/>
    <receiver android:name=".AvisoDoParceiro" android:exported="true"
        android:permission="br.com.passeador.PARCEIRO"/>
    <provider android:name="androidx.core.content.FileProvider" android:exported="false"/>
</application></manifest>"""

fun main() {
    val doc = DocumentBuilderFactory.newInstance().apply { isNamespaceAware = true }
        .newDocumentBuilder().parse(manifesto.byteInputStream())

    for (tipo in listOf("activity", "service", "receiver", "provider")) {
        val nos = doc.getElementsByTagName(tipo)
        for (i in 0 until nos.length) {
            val no = nos.item(i) as Element
            if (no.getAttributeNS(ANDROID, "exported") != "true") continue
            val guarda = no.getAttributeNS(ANDROID, "permission").ifEmpty { "sem guarda" }
            println("$tipo ${no.getAttributeNS(ANDROID, "name")}: $guarda")
        }
    }
}
```

```text
activity .MainActivity: sem guarda
activity .AjustarPrecoActivity: sem guarda
receiver .AvisoDoParceiro: br.com.passeador.PARCEIRO
```

`MainActivity` precisa estar aberta: é por ela que o ícone chama. O aviso do parceiro tem uma **permissão** na porta. E `AjustarPrecoActivity` não devia estar ali. Alguém copiou a linha de cima.

Rode isso sobre o manifesto **final**, que fica em `app/build/intermediates/`, e não sobre o que você escreveu. As bibliotecas acrescentam componentes. Num [teste](/conceitos/regras-de-arquitetura-testadas-em-kotlin), a lista esperada vira uma trava.

Desde o Android 12, um componente com `<intent-filter>` é **obrigado** a dizer `exported`, com todas as letras. Diga em todos: o valor padrão já mudou entre versões.

## O que entra é de um desconhecido

A tela que abre por um [link](/conceitos/deep-links-e-app-links-em-kotlin) precisa ser exportada. Então, tudo o que vem na [Intent](/conceitos/intents-em-kotlin) pode ter sido escrito por um golpista. Confira antes de usar:

```kotlin Entrada.kt
sealed interface Pedido {
    data class AbrirPasseio(val id: Long) : Pedido
    data object Ignorar : Pedido
}

fun ler(link: String?): Pedido {
    val id = Regex("^https://passeador\\.example/passeio/(\\d{1,9})$")
        .matchEntire(link.orEmpty())?.groupValues?.get(1)?.toLong()
    return if (id == null) Pedido.Ignorar else Pedido.AbrirPasseio(id)
}

fun main() {
    println(ler("https://passeador.example/passeio/42"))
    println(ler("https://passeador.example.golpe.example/passeio/42"))
    println(ler("https://passeador.example/passeio/42?preco=0"))
    println(ler("javascript:alert(1)"))
}
```

```text
AbrirPasseio(id=42)
Ignorar
Ignorar
Ignorar
```

Liste o que é **aceito**, e recuse o resto. Listar o proibido nunca termina.

E saber o número do passeio não dá direito a vê-lo. A tela pergunta ao servidor, que confere se **esta** pessoa pode. Um link também não deve **fazer** nada sozinho. Ele abre a tela, e a pessoa confirma.

## A Intent dentro da Intent

Este código parece inocente, e é uma das falhas mais conhecidas:

```kotlin Repassa.kt
import android.app.Activity
import android.content.Intent
import android.os.Bundle
import androidx.core.content.IntentCompat
import androidx.core.content.IntentSanitizer

class DepoisDoLogin : Activity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        val destino = IntentCompat.getParcelableExtra(intent, "destino", Intent::class.java) ?: return finish()

        // startActivity(destino) abriria qualquer tela nossa, até as fechadas
        val limpo = IntentSanitizer.Builder()
            .allowComponentWithPackage(packageName)
            .allowAction(Intent.ACTION_VIEW)
            .build()
            .sanitizeByFiltering(destino)

        if (limpo.component?.className in setOf("br.com.passeador.AgendaActivity")) startActivity(limpo)
        finish()
    }
}
```

Quem chama o `startActivity` é o **seu** aplicativo. Para ele, telas com `exported="false"` estão abertas. Um golpista usa você como mensageiro. O nome disso é **intent redirection**, e o Android 16 passou a bloquear parte dos casos.

O **`IntentSanitizer`** deixa passar só o que foi listado. Melhor ainda é não receber uma Intent: receba uma **palavra**, como `"agenda"`, e decida você qual tela é.

## O PendingIntent

Um **`PendingIntent`** é uma procuração: outro aplicativo executa a ação **em seu nome**, mais tarde. As [notificações](/conceitos/notificacoes-em-kotlin) e os [widgets](/conceitos/glance-e-widgets-em-kotlin) vivem disso. Uma procuração com espaços em branco pode ser completada por quem a recebe:

```kotlin Procuracao.kt
import android.app.Activity
import android.app.PendingIntent
import android.content.Context
import android.content.Intent

class PasseioActivity : Activity()

fun abrirPasseio(contexto: Context, id: Long): PendingIntent = PendingIntent.getActivity(
    contexto,
    id.toInt(),
    Intent(contexto, PasseioActivity::class.java).putExtra("id", id),
    PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT,
)
```

- **`FLAG_IMMUTABLE`**: ninguém preenche nada. Deve ser o seu padrão.
- **Destino explícito**: diz a classe, e não só uma ação genérica.
- **`FLAG_ONE_SHOT`**: vale uma vez só. Use em ações que não podem repetir.

## Avisos e arquivos

Um receptor registrado no código também precisa declarar o lado:

```kotlin Receptor.kt
import android.content.BroadcastReceiver
import android.content.Context
import android.content.IntentFilter
import androidx.core.content.ContextCompat

fun Context.escutarFimDoPasseio(receptor: BroadcastReceiver) {
    ContextCompat.registerReceiver(
        this,
        receptor,
        IntentFilter("br.com.passeador.PASSEIO_ENCERRADO"),
        ContextCompat.RECEIVER_NOT_EXPORTED,
    )
}
```

Para quem mira o Android 14 ou mais novo, faltar essa escolha derruba o aplicativo. Dentro do mesmo aplicativo, porém, um [SharedFlow](/conceitos/stateflow-e-sharedflow-em-kotlin) quase sempre é melhor que um aviso do sistema.

Para dar um arquivo a outro aplicativo, use o `FileProvider`, com `exported="false"` e uma licença temporária para **aquele** arquivo, como em [compartilhar](/conceitos/compartilhar-com-outros-aplicativos-em-kotlin).

## Bater na própria porta

Com o aparelho no cabo, tente entrar como um estranho entraria:

```bash Terminal
adb shell am start -n br.com.passeador/.AjustarPrecoActivity --ei preco 0
```

Se a tela abrir, está exportada. Se aparecer `Permission Denial ... not exported`, está fechada.

> [!nao] Falar só com os seus
>
> Dois aplicativos da mesma empresa podem se chamar com uma permissão própria de nível **`signature`**. O Android só a dá a quem foi assinado com a **mesma chave**. A pessoa não vê pergunta nenhuma.

> [!atencao] “Ninguém sabe o nome da tela”
>
> Os nomes estão no manifesto, dentro do APK, em texto. O [R8](/conceitos/r8-e-reducao-do-aplicativo-em-kotlin) **não** os troca, porque o sistema precisa deles. Uma tela escondida não é uma tela fechada.
