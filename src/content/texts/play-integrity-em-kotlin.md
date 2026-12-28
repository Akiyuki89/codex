> [!definicao]
>
> O **Play Integrity** é um serviço do Google que dá um **atestado** sobre um pedido: este é mesmo o **seu** aplicativo, sem alterações? O **aparelho** é confiável? Foi instalado pela **loja**? O aplicativo só carrega o atestado, fechado. Quem abre e decide é o **seu servidor**.

> [!analogia] O atestado para a academia
>
> A academia pede um **atestado médico**. Você não escreve o próprio atestado: traz um, assinado, em **envelope fechado**. A recepção confere a assinatura, o **nome** e a **data**. Um atestado de março, com o nome de outra pessoa, não serve, embora seja verdadeiro. E, com um atestado que diz “só caminhada”, você entra. Só não usa os pesos.

```animacao
atestado-da-academia-kt
```

## O caminho

**Encerrar um passeio e cobrar**

```fluxo
O aplicativo resume o pedido num código
Pede ao Google Play um token com esse código
Manda o pedido e o token ao servidor
O servidor entrega o token ao Google e recebe o veredito
Confere o código, o aplicativo e o aparelho
Decide o que fazer
```

O **token** é cifrado. Se o aplicativo pudesse lê-lo e decidir, uma cópia adulterada decidiria a favor dela mesma.

## No aplicativo

São dois passos. O **aquecimento** pode demorar alguns segundos, e é feito antes, com calma. O **pedido** é rápido, na hora da ação:

```kotlin Atestados.kt
import android.content.Context
import com.google.android.play.core.integrity.IntegrityManagerFactory
import com.google.android.play.core.integrity.StandardIntegrityManager.PrepareIntegrityTokenRequest
import com.google.android.play.core.integrity.StandardIntegrityManager.StandardIntegrityTokenProvider
import com.google.android.play.core.integrity.StandardIntegrityManager.StandardIntegrityTokenRequest
import kotlinx.coroutines.tasks.await

class Atestados(contexto: Context, private val projetoNaNuvem: Long) {
    private val gerente = IntegrityManagerFactory.createStandard(contexto)
    private var preparado: StandardIntegrityTokenProvider? = null

    suspend fun aquecer() {
        val pedido = PrepareIntegrityTokenRequest.builder()
            .setCloudProjectNumber(projetoNaNuvem)
            .build()
        preparado = gerente.prepareIntegrityToken(pedido).await()
    }

    suspend fun tokenPara(resumoDoPedido: String): String {
        if (preparado == null) aquecer()
        val pedido = StandardIntegrityTokenRequest.builder()
            .setRequestHash(resumoDoPedido)
            .build()
        return preparado!!.request(pedido).await().token()
    }
}
```

O que foi preparado **vence** depois de um tempo. O pedido então falha com `INTEGRITY_TOKEN_PROVIDER_INVALID`: aqueça de novo e repita **uma** vez.

A biblioteca é a `com.google.android.play:integrity`, na versão 1.7.0. O número do projeto vem do Google Cloud, ligado ao aplicativo na Play Console.

## O resumo do pedido

O **`requestHash`** amarra o atestado a **este** pedido. Sem ele, um token bom poderia ser colado num pedido alterado no caminho. Aplicativo e servidor fazem a mesma conta:

```kotlin Resumo.kt
import java.security.MessageDigest

fun resumo(passeio: Int, minutos: Int, pessoa: String): String {
    val texto = "passeio=$passeio;minutos=$minutos;pessoa=$pessoa"
    return MessageDigest.getInstance("SHA-256").digest(texto.toByteArray()).toHexString()
}

fun main() {
    println(resumo(passeio = 7, minutos = 45, pessoa = "ana").take(16))
    println(resumo(passeio = 7, minutos = 95, pessoa = "ana").take(16))
}
```

```text
9fb70b7ef33a6c79
361851f111e9804b
```

Mudaram os minutos, e o código inteiro ficou outro. O campo aceita até 500 bytes, e não deve levar dado pessoal aberto. Por isso, mande o resumo, e não o texto.

## No servidor

O servidor entrega o token ao Google, pela rota `decodeIntegrityToken`, e recebe um JSON. A decisão é sua:

```kotlin Decidir.kt
import kotlinx.serialization.json.*

enum class Decisao { LIBERAR, PEDIR_CONFIRMACAO, RECUSAR }

fun decidir(veredito: String, resumoEsperado: String, agora: Long): Decisao {
    val v = Json.parseToJsonElement(veredito).jsonObject
    fun campo(grupo: String, nome: String) = v[grupo]?.jsonObject?.get(nome)

    val pedido = v.getValue("requestDetails").jsonObject
    val nosso = pedido["requestPackageName"]?.jsonPrimitive?.content == "br.com.passeador"
    val mesmoPedido = pedido["requestHash"]?.jsonPrimitive?.content == resumoEsperado
    val idade = agora - (pedido["timestampMillis"]?.jsonPrimitive?.long ?: 0)
    if (!nosso || !mesmoPedido || idade > 120_000) return Decisao.RECUSAR

    val original = campo("appIntegrity", "appRecognitionVerdict")?.jsonPrimitive?.content == "PLAY_RECOGNIZED"
    val aparelho = campo("deviceIntegrity", "deviceRecognitionVerdict")?.jsonArray
        ?.any { it.jsonPrimitive.content == "MEETS_DEVICE_INTEGRITY" } ?: false
    return if (original && aparelho) Decisao.LIBERAR else Decisao.PEDIR_CONFIRMACAO
}

fun main() {
    fun exemplo(resumo: String, aparelho: String) = """
        {"requestDetails": {"requestPackageName": "br.com.passeador", "requestHash": "$resumo", "timestampMillis": "1000000"},
         "appIntegrity": {"appRecognitionVerdict": "PLAY_RECOGNIZED"},
         "deviceIntegrity": {$aparelho},
         "accountDetails": {"appLicensingVerdict": "LICENSED"}}"""
    val bom = """"deviceRecognitionVerdict": ["MEETS_DEVICE_INTEGRITY"]"""

    println("tudo certo: " + decidir(exemplo("abc", bom), "abc", agora = 1_030_000))
    println("pedido trocado: " + decidir(exemplo("abc", bom), "xyz", agora = 1_030_000))
    println("aparelho duvidoso: " + decidir(exemplo("abc", ""), "abc", agora = 1_030_000))
    println("token velho: " + decidir(exemplo("abc", bom), "abc", agora = 9_000_000))
}
```

```text
tudo certo: LIBERAR
pedido trocado: RECUSAR
aparelho duvidoso: PEDIR_CONFIRMACAO
token velho: RECUSAR
```

O veredito traz três assuntos:

| Campo | Pergunta | Bom sinal |
| --- | --- | --- |
| `appRecognitionVerdict` | É o arquivo que a loja distribui? | `PLAY_RECOGNIZED` |
| `deviceRecognitionVerdict` | É um aparelho certificado? | `MEETS_DEVICE_INTEGRITY` |
| `appLicensingVerdict` | Esta conta instalou pela loja? | `LICENSED` |

Quando o aparelho não passa em nada, o campo **não vem**. O código precisa aceitar a ausência, como no terceiro caso.

Repetir um token também não funciona: o Google responde com os vereditos em branco.

## Decidir com cuidado

Um aparelho sem certificação pode ser um golpista. Também pode ser alguém com um celular importado, ou que trocou o sistema de propósito. Portanto, **degraus** em vez de porta fechada: ver a agenda, sempre. Encerrar um passeio, com uma confirmação a mais. Sacar dinheiro, só com o atestado bom.

A documentação sugere começar **só observando**: registre os vereditos por algumas semanas antes de recusar qualquer coisa.

E peça pouco. O limite padrão é de **10.000 pedidos por dia**, somando todas as pessoas. Atestar cada tela acaba com ele na hora do almoço. Se o serviço do Google estiver fora do ar, tenha uma resposta pronta: tente de novo com [espera crescente](/conceitos/novas-tentativas-e-tempo-limite-em-kotlin), e decida o que fica liberado enquanto isso.

> [!nao] O antigo SafetyNet
>
> Tutoriais mais velhos usam o **SafetyNet Attestation**. Ele foi desligado, e o Play Integrity é o substituto. Se encontrar esse nome num projeto, a verificação já não acontece.

> [!atencao] Atestado não é login
>
> Ele fala do **aplicativo** e do **aparelho**, e nunca de quem está segurando. Um golpista com um celular comum, um aplicativo original e a senha roubada passa em tudo. Continue conferindo quem é a pessoa e o que ela **pode** fazer.
