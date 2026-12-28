> [!definicao]
>
> A **atualização dentro do aplicativo** (*in-app update*) é um recurso da Google Play que oferece e instala a versão nova **sem sair** do aplicativo. Há dois jeitos: a **flexível**, que baixa enquanto a pessoa usa, e a **imediata**, que ocupa a tela até acabar.

> [!analogia] O elevador do prédio
>
> O técnico precisa trocar uma peça. Se é a lâmpada da cabine, ele cola um **aviso** e trabalha entre uma viagem e outra. Se é o **cabo**, ele interdita: ninguém sobe até terminar, por mais pressa que tenha. Quem interdita o elevador para trocar a lâmpada ouve reclamação o dia inteiro, e na próxima vez ninguém respeita a fita.

```animacao
elevador-em-manutencao-kt
```

## Decidir é regra, e regra se testa

A biblioteca do Google informa. Quem decide é você. A regra do Passeador cabe em Kotlin puro:

```kotlin DecidirAtualizacao.kt
enum class Aviso { NADA, FLEXIVEL, IMEDIATA }

data class Situacao(
    val instalada: Int,        // versionCode que está rodando
    val disponivel: Int?,      // o da loja, ou nulo se não há
    val prioridade: Int,       // de 0 a 5, escolhida ao publicar
    val diasDeAtraso: Int,     // desde que a loja soube da nova
    val passeioEmAndamento: Boolean,
)

fun decidir(s: Situacao): Aviso = when {
    s.disponivel == null || s.disponivel <= s.instalada -> Aviso.NADA
    s.passeioEmAndamento -> Aviso.NADA          // nunca no meio de um passeio
    s.prioridade == 5 -> Aviso.IMEDIATA
    s.prioridade >= 3 -> Aviso.FLEXIVEL
    s.diasDeAtraso >= 30 -> Aviso.FLEXIVEL
    else -> Aviso.NADA                          // a loja atualiza sozinha
}

fun main() {
    val base = Situacao(instalada = 41, disponivel = 43, prioridade = 0, diasDeAtraso = 2, passeioEmAndamento = false)
    println("novidade comum      ${decidir(base)}")
    println("um mês de atraso    ${decidir(base.copy(diasDeAtraso = 31))}")
    println("falha de segurança  ${decidir(base.copy(prioridade = 5))}")
    println("a mesma, na rua     ${decidir(base.copy(prioridade = 5, passeioEmAndamento = true))}")
}
```

```text
novidade comum      NADA
um mês de atraso    FLEXIVEL
falha de segurança  IMEDIATA
a mesma, na rua     NADA
```

A última linha é o tipo de caso que se esquece. Cobrir a tela de quem está com a coleira na mão é pior que esperar meia hora.

> A **prioridade** só pode ser definida pela [API de publicação](/conceitos/ci-cd-para-android), no campo `inAppUpdatePriority`, e não muda depois. Se a versão 42 saiu com 5 e a 43 com 0, quem está na 41 recebe **5**: vale a maior do caminho.

## Perguntar à loja e começar

```kotlin Atualizador.kt
import android.app.Activity
import androidx.activity.result.ActivityResultLauncher
import androidx.activity.result.IntentSenderRequest
import com.google.android.play.core.appupdate.AppUpdateManagerFactory
import com.google.android.play.core.appupdate.AppUpdateOptions
import com.google.android.play.core.install.InstallStateUpdatedListener
import com.google.android.play.core.install.model.AppUpdateType
import com.google.android.play.core.install.model.InstallStatus
import com.google.android.play.core.install.model.UpdateAvailability

class Atualizador(
    activity: Activity,
    private val lancador: ActivityResultLauncher<IntentSenderRequest>,
    private val aoFicarPronta: () -> Unit,
) {
    private val loja = AppUpdateManagerFactory.create(activity)
    private val ouvinte = InstallStateUpdatedListener { estado ->
        if (estado.installStatus() == InstallStatus.DOWNLOADED) aoFicarPronta()
    }

    fun procurar(tipo: Int) {
        loja.appUpdateInfo.addOnSuccessListener { info ->
            val ha = info.updateAvailability() == UpdateAvailability.UPDATE_AVAILABLE
            if (ha && info.isUpdateTypeAllowed(tipo)) {
                if (tipo == AppUpdateType.FLEXIBLE) loja.registerListener(ouvinte)
                loja.startUpdateFlowForResult(info, lancador, AppUpdateOptions.newBuilder(tipo).build())
            }
        }
    }

    /** Chame no onResume: a pessoa pode ter saído no meio. */
    fun retomar() {
        loja.appUpdateInfo.addOnSuccessListener { info ->
            if (info.installStatus() == InstallStatus.DOWNLOADED) aoFicarPronta()
            if (info.updateAvailability() == UpdateAvailability.DEVELOPER_TRIGGERED_UPDATE_IN_PROGRESS) {
                loja.startUpdateFlowForResult(info, lancador, AppUpdateOptions.newBuilder(AppUpdateType.IMMEDIATE).build())
            }
        }
    }

    fun instalar() { loja.completeUpdate() }
    fun soltar() = loja.unregisterListener(ouvinte)
}
```

O `lancador` nasce na Activity, com `registerForActivityResult` e o contrato `StartIntentSenderForResult`. A biblioteca é a `com.google.android.play:app-update-ktx:2.1.0`.

Cada `info` serve para **uma** tentativa. A pessoa recusou e você quer tentar outro dia? Peça outro.

## Os dois caminhos

**Flexível**

```fluxo
A pessoa aceita | Uma janela da loja pergunta.
Baixa por trás | Ela continua marcando o passeio.
Ficou pronta | Você avisa, com um botão "Reiniciar".
Ela toca | O `completeUpdate()` instala e abre de novo.
```

O aviso do terceiro passo combina com um [snackbar](/conceitos/scaffold-barras-e-menus-em-kotlin) que não some sozinho. **Não** chame `completeUpdate()` sem perguntar: ele reinicia o aplicativo, e o texto que ela digitava se perde.

Na **imediata**, a loja cobre a tela e reinicia sozinha. Se a pessoa sair no meio, o `retomar()` traz a tela de volta.

## E quem recusa sempre?

A imediata também pode ser recusada: a pessoa aperta voltar. E quem instalou por fora da loja não recebe oferta nenhuma. Quando uma versão **não pode** mais funcionar, a resposta vem do servidor. O aplicativo manda o número dele em todo pedido, e o servidor responde `426 Upgrade Required`, o código HTTP para “atualize”:

```kotlin VersaoMinima.kt
import mockwebserver3.MockResponse
import mockwebserver3.MockWebServer
import okhttp3.Interceptor
import okhttp3.OkHttpClient
import okhttp3.Request
import okhttp3.Response

class PrecisaAtualizar : java.io.IOException("esta versão não funciona mais")

class VersaoNoPedido(private val versao: Int) : Interceptor {
    override fun intercept(chain: Interceptor.Chain): Response {
        val resposta = chain.proceed(chain.request().newBuilder().header("X-Versao", "$versao").build())
        if (resposta.code == 426) { resposta.close(); throw PrecisaAtualizar() }
        return resposta
    }
}

fun main() {
    val servidor = MockWebServer().apply { start() }
    servidor.enqueue(MockResponse.Builder().code(426).build())
    val cliente = OkHttpClient.Builder().addInterceptor(VersaoNoPedido(versao = 12)).build()

    val erro = runCatching { cliente.newCall(Request.Builder().url(servidor.url("/passeios")).build()).execute() }
    println(erro.exceptionOrNull())
    println("o servidor recebeu a versão ${servidor.takeRequest().headers["X-Versao"]}")
    servidor.close()
}
```

```text
PrecisaAtualizar: esta versão não funciona mais
o servidor recebeu a versão 12
```

A tela troca tudo por um aviso com um botão para a loja. Use com pena: cada subida da versão mínima deixa gente do lado de fora, às vezes com um celular que **nem recebe** a nova. Nesse caso, o passeio marcado de amanhã ainda precisa aparecer.

## Como testar

Nada disso funciona com o aplicativo instalado pelo Android Studio: a Google Play só atualiza o que **ela** instalou. O caminho da documentação:

1. Envie a versão 42 pelo [internal app sharing](/conceitos/teste-interno-fechado-e-aberto-em-kotlin) e instale pelo link.
2. Envie a 43 do mesmo jeito. Abra o link dela, e **não** toque em atualizar.
3. Abra o aplicativo. A oferta aparece.

A regra `decidir`, em compensação, se testa em milissegundos, sem loja nenhuma.

> [!nao] Pedir em toda abertura
>
> Uma janela por dia, durante um mês, por causa de uma cor nova. A pessoa aprende a fechá-la sem ler, e fecha também a da falha de segurança. Guarde a data da última recusa e espere.

> [!atencao] A primeira versão com isso é a que importa
>
> Quem está numa versão **anterior** ao recurso nunca verá o aviso. Coloque a conferência de versão mínima logo no primeiro lançamento, mesmo sem usá-la. Daqui a dois anos, ela já estará no bolso de todo mundo.
