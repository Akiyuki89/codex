> [!definicao]
>
> O **Android Keystore** é o cofre de chaves do Android. Você pede uma chave, e ela é criada **lá dentro**. O aplicativo recebe só um **apelido** para usá-la. Para cifrar um texto, entrega o texto ao cofre e recebe o texto cifrado. A chave nunca passa pela memória do aplicativo.

> [!analogia] O carimbo preso no balcão
>
> No cartório, o carimbo oficial fica **preso por uma corrente** ao balcão. Você leva o papel até ele, carimba e volta com o papel. Não dá para levar o carimbo para casa, nem fazer uma cópia. Se alguém invadir a sua casa, acha papéis carimbados. O **carimbo**, não.

```animacao
carimbo-no-balcao-kt
```

## Cifrar, em geral

**Cifrar** é embaralhar um dado com uma chave, de modo que só quem tem a chave desfaz. A documentação do Android recomenda **AES** com chave de 256 bits. O modo **GCM** acrescenta um lacre: se um único bit mudar, abrir falha.

A classe abaixo não sabe de onde vem a chave. Por isso, dá para experimentá-la num computador:

```kotlin Cofre.kt
import javax.crypto.Cipher
import javax.crypto.SecretKey
import javax.crypto.spec.GCMParameterSpec

class Cofre(private val chave: SecretKey) {

    fun fechar(texto: ByteArray): ByteArray {
        val cifra = Cipher.getInstance("AES/GCM/NoPadding")
        cifra.init(Cipher.ENCRYPT_MODE, chave)
        return cifra.iv + cifra.doFinal(texto)
    }

    fun abrir(caixa: ByteArray): ByteArray {
        val cifra = Cipher.getInstance("AES/GCM/NoPadding")
        cifra.init(Cipher.DECRYPT_MODE, chave, GCMParameterSpec(128, caixa, 0, 12))
        return cifra.doFinal(caixa, 12, caixa.size - 12)
    }
}
```

O **`iv`** é um número sorteado a cada vez, de 12 bytes. Ele faz o mesmo texto virar uma caixa diferente em cada uso. Não é segredo, e vai junto, na frente. Nunca o escolha você mesmo: repetir um `iv` com a mesma chave quebra o GCM.

```kotlin Experimentar.kt
import javax.crypto.AEADBadTagException
import javax.crypto.KeyGenerator

fun main() {
    val chave = KeyGenerator.getInstance("AES").apply { init(256) }.generateKey()
    val cofre = Cofre(chave)

    val texto = "portão: 4821".toByteArray()
    val caixa = cofre.fechar(texto)
    println("${texto.size} bytes viraram ${caixa.size}")
    println("iguais em dois usos? ${caixa.contentEquals(cofre.fechar(texto))}")
    println("aberta: ${cofre.abrir(caixa).decodeToString()}")

    caixa[15] = (caixa[15] + 1).toByte()
    try {
        cofre.abrir(caixa)
    } catch (e: AEADBadTagException) {
        println("alguém mexeu na caixa")
    }
}
```

```text
13 bytes viraram 41
iguais em dois usos? false
aberta: portão: 4821
alguém mexeu na caixa
```

Os 28 bytes a mais são os 12 do `iv` e os 16 do lacre.

## A chave no cofre do Android

Só muda a origem da chave. O nome `"AndroidKeyStore"` diz onde ela deve nascer:

```kotlin ChaveDoAparelho.kt
import android.security.keystore.KeyGenParameterSpec
import android.security.keystore.KeyProperties
import java.security.KeyStore
import javax.crypto.KeyGenerator
import javax.crypto.SecretKey

private const val COFRE = "AndroidKeyStore"

fun chaveDoAparelho(apelido: String = "passeador-dados"): SecretKey {
    val keystore = KeyStore.getInstance(COFRE).apply { load(null) }
    (keystore.getKey(apelido, null) as? SecretKey)?.let { return it }

    val regras = KeyGenParameterSpec.Builder(
        apelido,
        KeyProperties.PURPOSE_ENCRYPT or KeyProperties.PURPOSE_DECRYPT,
    )
        .setKeySize(256)
        .setBlockModes(KeyProperties.BLOCK_MODE_GCM)
        .setEncryptionPaddings(KeyProperties.ENCRYPTION_PADDING_NONE)
        .build()

    return KeyGenerator.getInstance(KeyProperties.KEY_ALGORITHM_AES, COFRE)
        .apply { init(regras) }
        .generateKey()
}
```

As **regras** ficam gravadas com a chave e não mudam depois. Uma chave criada só para AES com GCM se recusa a fazer outra coisa. O `Cofre(chaveDoAparelho())` funciona igual ao de antes, com uma diferença: o `chave.encoded`, que traria os bytes dela, vem **nulo**.

Falar com o cofre pode demorar. Faça isso fora da [thread principal](/conceitos/anr-quando-o-aplicativo-trava-em-kotlin).

## Onde fica o cofre

| Onde | O que resiste |
| --- | --- |
| **TEE** | Um canto isolado do processador, com sistema próprio. Resiste mesmo se o Android for invadido |
| **StrongBox** | Um chip separado, em alguns aparelhos a partir do Android 9. Resiste até a mexer nas peças. É mais lento |
| **Programa** | Quando o aparelho não tem nenhum dos dois. Resiste a outros aplicativos |

Para a maioria dos aplicativos, a documentação diz que o StrongBox **não** é necessário. Se quiser, `setIsStrongBoxBacked(true)` o pede, e lança `StrongBoxUnavailableException` onde ele não existe. Nesse caso, crie a chave sem ele.

## Exigir a pessoa

Uma chave pode só funcionar logo depois de uma digital:

```kotlin RegrasComPessoa.kt
import android.os.Build
import android.security.keystore.KeyGenParameterSpec
import android.security.keystore.KeyProperties
import androidx.annotation.RequiresApi

@RequiresApi(Build.VERSION_CODES.R)
fun regrasComDigital(apelido: String): KeyGenParameterSpec =
    KeyGenParameterSpec.Builder(apelido, KeyProperties.PURPOSE_ENCRYPT or KeyProperties.PURPOSE_DECRYPT)
        .setKeySize(256)
        .setBlockModes(KeyProperties.BLOCK_MODE_GCM)
        .setEncryptionPaddings(KeyProperties.ENCRYPTION_PADDING_NONE)
        .setUserAuthenticationRequired(true)
        .setUserAuthenticationParameters(0, KeyProperties.AUTH_BIOMETRIC_STRONG)
        .build()
```

O `0` quer dizer **toda vez**. A janela da digital recebe a cifra pronta para uso, como em [biometria](/conceitos/biometria-e-credential-manager-em-kotlin). Aqui a proteção é real: sem a digital, nem um aplicativo adulterado consegue usar a chave.

## A chave que sumiu

Mais cedo ou mais tarde, abrir vai falhar em algum aparelho. Os motivos são normais:

- O aplicativo foi **desinstalado** e instalado de novo.
- O [backup](/conceitos/armazenamento-seguro-em-kotlin) trouxe o arquivo cifrado para um **celular novo**. A chave ficou no antigo.
- A pessoa cadastrou **outra digital**, e a chave que exige digital foi invalidada, com `KeyPermanentlyInvalidatedException`.

Por isso, só cifre assim o que dá para conseguir de novo. Quando falhar, apague o arquivo e a chave, e peça que a pessoa **entre na conta** outra vez. Nunca deixe a tela inicial quebrar por causa disso.

> [!nao] Assinar em vez de cifrar
>
> O cofre também guarda **pares** de chaves. A parte pública vai para o servidor. A privada fica e assina cada pedido importante. Assim, o servidor sabe que ele veio **daquele** aparelho, sem que segredo nenhum viaje. É a ideia por trás das passkeys.

> [!atencao] “Está no Keystore, então está seguro”
>
> Ele impede que **levem** a chave. Quem controla o seu aplicativo em execução ainda pode **usá-la**, ali, como você faz. E o dado aberto na memória, na tela ou num [log](/conceitos/registro-de-logs-em-kotlin) já não tem proteção nenhuma.
