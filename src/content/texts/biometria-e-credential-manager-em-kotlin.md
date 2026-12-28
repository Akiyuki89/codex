> [!definicao]
>
> São duas ferramentas para duas perguntas. O **Credential Manager** responde “**quem é você?**” e entra na conta, com o servidor conferindo. A **biometria** responde “**ainda é você?**”: rosto ou digital, conferidos só no aparelho, antes de mostrar algo delicado.

> [!analogia] O porteiro que conhece o morador
>
> No dia da mudança, você mostra o documento na portaria, e o porteiro **anota** o seu nome. É o login, e acontece uma vez. Dali em diante, ele **reconhece** o seu rosto e abre. O porteiro não manda a sua foto para ninguém: olha, compara com a memória e diz só “pode” ou “não pode”.

```animacao
porteiro-que-reconhece-kt
```

## Entrar na conta

A **passkey** é uma chave que substitui a senha. São duas metades: a **privada** fica guardada no gerenciador de senhas da pessoa, e a **pública** vai para o servidor. Na hora de entrar, o servidor manda um desafio, o aparelho o assina com a metade privada, depois da digital, e o servidor confere com a pública.

O ganho está no que **não** acontece: não há senha para esquecer, para vazar do servidor ou para digitar num site falso.

**Entrar com passkey**

```fluxo
O aplicativo pede ao servidor um desafio
O Credential Manager mostra as contas da pessoa
A pessoa toca e confirma com a digital
O aparelho assina o desafio
O servidor confere e devolve a sessão
```

As bibliotecas são `androidx.credentials:credentials` e `credentials-play-services-auth`, as duas na versão 1.6.0.

```kotlin Entrada.kt
import android.content.Context
import androidx.credentials.*
import androidx.credentials.exceptions.GetCredentialCancellationException
import androidx.credentials.exceptions.GetCredentialException
import androidx.credentials.exceptions.NoCredentialException

sealed interface Entrada {
    data class Passkey(val respostaJson: String) : Entrada
    data class Senha(val usuario: String, val senha: String) : Entrada
    data object Desistiu : Entrada
    data object NadaSalvo : Entrada
    data class Falhou(val motivo: String) : Entrada
}

suspend fun entrar(context: Context, desafioJson: String): Entrada {
    val gerente = CredentialManager.create(context)
    val pedido = GetCredentialRequest(
        listOf(GetPublicKeyCredentialOption(desafioJson), GetPasswordOption()),
    )
    return try {
        when (val credencial = gerente.getCredential(context, pedido).credential) {
            is PublicKeyCredential -> Entrada.Passkey(credencial.authenticationResponseJson)
            is PasswordCredential -> Entrada.Senha(credencial.id, credencial.password)
            else -> Entrada.Falhou("tipo desconhecido: ${credencial.type}")
        }
    } catch (e: GetCredentialCancellationException) {
        Entrada.Desistiu
    } catch (e: NoCredentialException) {
        Entrada.NadaSalvo
    } catch (e: GetCredentialException) {
        Entrada.Falhou(e.type)
    }
}
```

- `desafioJson` vem do **seu servidor**, novo a cada tentativa. `respostaJson` volta para ele, que confere. O aplicativo só carrega os envelopes.
- O `context` tem de ser o da **Activity**, porque uma janela vai abrir por cima dela.
- “Desistiu” não é erro. Não mostre mensagem vermelha para quem só fechou a janela.
- Em “nada salvo”, ofereça criar a conta.

Para a passkey funcionar, o seu site precisa declarar que o aplicativo é dele, com o mesmo arquivo `assetlinks.json` dos [App Links](/conceitos/deep-links-e-app-links-em-kotlin). E ela pede Android 9 ou mais novo.

O Credential Manager também entra com a conta Google. Ele substitui o antigo Google Sign-In e o Smart Lock.

## Confirmar que ainda é a pessoa

O Passeador guarda onde fica a chave da casa do tutor. Antes de mostrar, pede a digital. As bibliotecas são `androidx.biometric:biometric` e `biometric-compose`, versão 1.4.0:

```kotlin ChaveDaCasa.kt
import androidx.biometric.AuthenticationRequest.Biometric.Fallback
import androidx.biometric.AuthenticationRequest.Companion.biometricRequest
import androidx.biometric.AuthenticationResult
import androidx.biometric.BiometricPrompt
import androidx.biometric.compose.rememberAuthenticationLauncher
import androidx.compose.foundation.layout.Column
import androidx.compose.material3.Button
import androidx.compose.material3.Text
import androidx.compose.runtime.*

sealed interface Passo {
    data object Mostrar : Passo
    data object Calado : Passo
    data class Avisar(val texto: String) : Passo
}

fun decidir(resultado: AuthenticationResult): Passo = when (resultado) {
    is AuthenticationResult.Success -> Passo.Mostrar
    is AuthenticationResult.Error -> when (resultado.errorCode) {
        BiometricPrompt.ERROR_USER_CANCELED, BiometricPrompt.ERROR_NEGATIVE_BUTTON -> Passo.Calado
        BiometricPrompt.ERROR_LOCKOUT -> Passo.Avisar("Muitas tentativas. Espere um pouco.")
        else -> Passo.Avisar("Não deu para confirmar. Entre de novo na conta.")
    }
    is AuthenticationResult.CustomFallbackSelected -> Passo.Calado
}

@Composable
fun ChaveDaCasa(segredo: String) {
    var passo by remember { mutableStateOf<Passo>(Passo.Calado) }
    val porteiro = rememberAuthenticationLauncher { passo = decidir(it) }

    Column {
        when (val p = passo) {
            Passo.Mostrar -> Text(segredo)
            is Passo.Avisar -> Text(p.texto)
            Passo.Calado -> Button(onClick = {
                porteiro.launch(
                    biometricRequest("Ver onde está a chave", Fallback.DeviceCredential) {
                        setSubtitle("Casa do Rex")
                    },
                )
            }) { Text("Mostrar") }
        }
    }
}
```

O **`Fallback.DeviceCredential`** é o outro caminho: a senha da tela do aparelho. Sem ele, quem não tem digital cadastrada, ou está com a mão molhada, fica de fora.

A função `decidir` é separada da tela para ser testada sem dedo nenhum:

```kotlin Decidir.kt
import androidx.biometric.AuthenticationResult
import androidx.biometric.BiometricPrompt

fun main() {
    val casos = mapOf(
        "digital certa" to AuthenticationResult.Success(null, BiometricPrompt.AUTHENTICATION_RESULT_TYPE_BIOMETRIC),
        "fechou a janela" to AuthenticationResult.Error(BiometricPrompt.ERROR_USER_CANCELED, ""),
        "errou demais" to AuthenticationResult.Error(BiometricPrompt.ERROR_LOCKOUT, ""),
        "sem leitor" to AuthenticationResult.Error(BiometricPrompt.ERROR_HW_NOT_PRESENT, ""),
    )
    casos.forEach { (nome, resultado) -> println("$nome: ${decidir(resultado)}") }
}
```

```text
digital certa: Mostrar
fechou a janela: Calado
errou demais: Avisar(texto=Muitas tentativas. Espere um pouco.)
sem leitor: Avisar(texto=Não deu para confirmar. Entre de novo na conta.)
```

Exemplos antigos usam a classe `BiometricPrompt` direto, com um `AuthenticationCallback`. Ela continua valendo, e é o que você verá em telas de XML.

## Um “sim” que se pode forjar

No código acima, a proteção é um `if`. Num aparelho adulterado, alguém troca o resultado e passa. Para um lembrete de onde fica a chave, está de bom tamanho.

Para algo sério, não confie no `if`: **cifre** o dado com uma chave do [Android Keystore](/conceitos/android-keystore) que só funciona depois da digital. Aí não há o que pular: sem o dedo, o dado é um monte de bytes sem sentido. O pedido leva a chave dentro de um `CryptoObject`, e o resultado a devolve destravada.

| Classe | Exemplos | Serve para destravar chave? |
| --- | --- | --- |
| Classe 3 (forte) | A maioria das digitais, rosto com sensor 3D | Sim |
| Classe 2 (fraca) | Muito rosto lido só pela câmera | Não |

> [!nao] Digital no lugar do login
>
> “A digital bateu, então pode entrar na conta” não convence o servidor: ele não viu nada. A biometria sozinha só vale **dentro** do aparelho, para quem já entrou. Quem prova a identidade ao servidor é a passkey, ou a sessão que ele mesmo deu.

> [!atencao] Dedo novo, chave morta
>
> Por padrão, cadastrar uma digital nova **invalida** a chave protegida por biometria. É proposital: impede que alguém com a senha da tela ponha o próprio dedo e leia tudo. Trate a `KeyPermanentlyInvalidatedException` pedindo o login de novo, e não com uma tela de erro.
