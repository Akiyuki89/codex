> [!definicao]
>
> **Armazenamento seguro** é decidir, para cada dado, três coisas: se precisa **ser guardado**, **onde**, e o que acontece se alguém copiar o arquivo. No Android, cada aplicativo tem uma pasta que os outros não leem. Isso já resolve muito. A **criptografia** entra para o que daria acesso à conta de alguém.

> [!analogia] O diário com cadeado
>
> Você tem um diário. Primeiro, ele fica no **seu quarto**, e não na mesa da sala. Só isso já afasta quase todo mundo. Depois, tem um **cadeado**, para o dia em que alguém entrar. E não adianta nada se você lê em voz alta no ônibus, ou empresta para **tirar cópia**. Por último, há coisas que é melhor nem escrever.

```animacao
diario-com-cadeado-kt
```

## O que guardar onde

| Dado do Passeador | Onde |
| --- | --- |
| Senha da pessoa | Em lugar nenhum. Peça, troque por um token e esqueça |
| Token que renova o acesso | [DataStore](/conceitos/datastore-em-kotlin) cifrado |
| Código do portão de um cliente | Cifrado, e só enquanto há passeio marcado |
| Agenda, nomes dos cães | [Room](/conceitos/room), na pasta do aplicativo |
| Tema escuro, ordem da lista | DataStore comum |
| Foto que a pessoa pediu para exportar | [Galeria](/conceitos/arquivos-e-armazenamento-compartilhado-em-kotlin). Ali, outros aplicativos podem ler |

A **pasta do aplicativo** (`filesDir` e o banco) é isolada pelo sistema. Os aparelhos lançados com o Android 10 ou mais novo também já cifram o armazenamento. A sua criptografia é uma camada **a mais**, para um aparelho invadido ou um arquivo copiado.

## O DataStore com cadeado

Por anos, a resposta foi `EncryptedSharedPreferences`. A biblioteca `security-crypto` está **descontinuada**, e ela mesma aponta para o Keystore.

Desde a versão 1.3, o DataStore tem uma peça própria: o **`datastore-tink`**. O **Tink** é a biblioteca de criptografia do Google, feita para ser difícil de usar errado.

```kotlin app/build.gradle.kts
dependencies {
    implementation("androidx.datastore:datastore:1.3.0")
    implementation("androidx.datastore:datastore-tink:1.3.0")
    implementation("com.google.crypto.tink:tink-android:1.24.0")
}
```

Primeiro, o que guardar e como transformar em bytes. Isso é um [`Serializer`](/conceitos/datastore-em-kotlin) comum, que não sabe de segredo nenhum:

```kotlin Sessao.kt
import androidx.datastore.core.CorruptionException
import androidx.datastore.core.Serializer
import kotlinx.serialization.Serializable
import kotlinx.serialization.SerializationException
import kotlinx.serialization.json.Json
import java.io.InputStream
import java.io.OutputStream

@Serializable
data class Sessao(val token: String? = null)

object SessaoSerializer : Serializer<Sessao> {
    override val defaultValue = Sessao()

    override suspend fun readFrom(input: InputStream): Sessao = try {
        Json.decodeFromString(input.readBytes().decodeToString())
    } catch (e: SerializationException) {
        throw CorruptionException("sessão ilegível", e)
    }

    override suspend fun writeTo(t: Sessao, output: OutputStream) {
        output.write(Json.encodeToString(t).encodeToByteArray())
    }
}
```

Depois, o cadeado. O **`AeadSerializer`** embrulha o primeiro e cifra na passagem:

```kotlin SessaoStore.kt
import android.content.Context
import androidx.datastore.core.DataStore
import androidx.datastore.core.DataStoreFactory
import androidx.datastore.core.handlers.ReplaceFileCorruptionHandler
import androidx.datastore.tink.AeadSerializer
import com.google.crypto.tink.Aead
import com.google.crypto.tink.KeyTemplate
import com.google.crypto.tink.RegistryConfiguration
import com.google.crypto.tink.aead.AeadConfig
import com.google.crypto.tink.aead.PredefinedAeadParameters
import com.google.crypto.tink.integration.android.AndroidKeysetManager
import java.io.File

fun criarAead(contexto: Context): Aead {
    AeadConfig.register()
    return AndroidKeysetManager.Builder()
        .withSharedPref(contexto, "chaves", "chaves_do_passeador")
        .withKeyTemplate(KeyTemplate.createFrom(PredefinedAeadParameters.AES256_GCM))
        .withMasterKeyUri("android-keystore://passeador-mestra")
        .build()
        .keysetHandle
        .getPrimitive(RegistryConfiguration.get(), Aead::class.java)
}

fun sessaoStore(arquivo: File, aead: Aead): DataStore<Sessao> = DataStoreFactory.create(
    serializer = AeadSerializer(
        aead = aead,
        wrappedSerializer = SessaoSerializer,
        associatedData = "sessao.json".encodeToByteArray(),
    ),
    corruptionHandler = ReplaceFileCorruptionHandler { Sessao() },
    produceFile = { arquivo },
)
```


São duas chaves. A **mestra** mora no [Keystore](/conceitos/android-keystore) e cifra a chave de trabalho, que fica num arquivo. O **`associatedData`** é um rótulo que entra no lacre: um arquivo cifrado não pode ser trocado por outro do mesmo aplicativo.

Rodamos a gravação e a leitura num computador, com uma chave comum no lugar da do Keystore:

```text
lido pelo aplicativo: tok-rex-123
o arquivo contém o token? false
aberto com outra chave: Sessao(token=null)
```

A última linha mostra o `corruptionHandler`: com a chave errada, em vez de quebrar, ele volta a uma sessão vazia, e a pessoa entra de novo. Se a que sumiu for a **mestra**, quem falha antes é o `criarAead`. Trate igual: apague as preferências `chaves_do_passeador` e recomece.

No aplicativo, o arquivo vem de `contexto.dataStoreFile("sessao.json")`, que o põe na pasta `datastore`. Crie **um** DataStore por arquivo, com a [injeção de dependência](/conceitos/injecao-de-dependencia-com-hilt).

## Por onde escapa

**Backup.** O Android copia sozinho quase tudo da pasta do aplicativo para a conta da pessoa. O arquivo cifrado chega ao celular novo **sem a chave**, que não viaja. Deixe os dois de fora:

```xml res/xml/regras_de_extracao.xml
<data-extraction-rules>
    <cloud-backup>
        <exclude domain="file" path="datastore/sessao.json" />
        <exclude domain="sharedpref" path="chaves_do_passeador.xml" />
    </cloud-backup>
    <device-transfer>
        <exclude domain="file" path="datastore/sessao.json" />
        <exclude domain="sharedpref" path="chaves_do_passeador.xml" />
    </device-transfer>
</data-extraction-rules>
```

Aponte o arquivo em `android:dataExtractionRules`, no `<application>` do [manifesto](/conceitos/manifesto-e-permissoes-em-kotlin). Para o Android 11 e anteriores, a mesma lista vai em outro formato, em `android:fullBackupContent`. Quem preferir pode guardar o arquivo em `noBackupFilesDir`, que nunca é copiado.

**Log.** Um `Log.d` com a resposta do servidor leva o token junto. Veja [registro de logs](/conceitos/registro-de-logs-em-kotlin).

**Foto da tela.** A lista de aplicativos recentes guarda uma imagem. Na tela do código do portão, `FLAG_SECURE` impede a captura:

```kotlin CodigoActivity.kt
import android.os.Bundle
import android.view.WindowManager
import androidx.activity.ComponentActivity

class CodigoActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        window.addFlags(WindowManager.LayoutParams.FLAG_SECURE)
    }
}
```

**Área de transferência.** Ao copiar um código, marque o conteúdo como sensível com `ClipDescription.EXTRA_IS_SENSITIVE`. O Android deixa de mostrá-lo na prévia.

## Sair da conta

Sair precisa **apagar**, e não só trocar de tela: o token, o banco, as fotos em cache, as notificações na barra. E avise o servidor, para que ele cancele o token do lado dele. Um token copiado ontem continua valendo até o servidor dizer que não.

> [!nao] O banco inteiro cifrado
>
> Existe, com bibliotecas como o SQLCipher. Custa tempo em cada consulta e aumenta o aplicativo. Vale para dados de saúde ou por exigência de lei. Para uma agenda de passeios, a pasta do aplicativo já basta.

> [!atencao] A chave ao lado do cadeado
>
> Cifrar o arquivo com uma senha escrita no código é teatro. Quem copia o arquivo também tem o aplicativo, e [acha a senha em minutos](/conceitos/chaves-que-nao-podem-ir-no-aplicativo-em-kotlin). Se a chave não vem do Keystore nem da pessoa, ela não protege.
