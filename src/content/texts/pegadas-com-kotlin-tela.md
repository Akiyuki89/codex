> [!definicao]
>
> Falta a **casca**: o que o Android vê e o que a pessoa toca. São três peças. O **serviço** mantém o aplicativo trabalhando com a tela apagada. A **atividade** pede permissões e liga as pontas. As **telas** mostram o que o gravador sabe. Nenhuma delas faz conta.

> [!analogia] O cachecol e a agulha
>
> Quem tricota um cachecol não desmancha tudo a cada ponto. O pedaço pronto fica **enrolado no colo**, quieto. Só a **ponta** está viva, presa na agulha, e é ali que as mãos trabalham. Um cachecol de dois metros dá o mesmo trabalho por ponto que um de um palmo. O nosso desenho faz igual: a parte de trás já está pronta, e só a ponta muda.

```animacao
cachecol-kt
```

## O que o Android precisa saber

```xml app/src/main/AndroidManifest.xml
<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android">
    <uses-permission android:name="android.permission.INTERNET" />
    <uses-permission android:name="android.permission.ACCESS_COARSE_LOCATION" />
    <uses-permission android:name="android.permission.ACCESS_FINE_LOCATION" />
    <uses-permission android:name="android.permission.FOREGROUND_SERVICE" />
    <uses-permission android:name="android.permission.FOREGROUND_SERVICE_LOCATION" />
    <uses-permission android:name="android.permission.POST_NOTIFICATIONS" />

    <application
        android:name=".Passeador"
        android:allowBackup="false"
        android:label="Passeador"
        android:theme="@android:style/Theme.Material.Light.NoActionBar">
        <activity
            android:name=".MainActivity"
            android:exported="true"
            android:launchMode="singleTop">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity>
        <service
            android:name=".GravacaoService"
            android:exported="false"
            android:foregroundServiceType="location" />
    </application>
</manifest>
```

- **`foregroundServiceType="location"`** e a permissão do tipo são [obrigatórios](/conceitos/servicos-em-primeiro-plano-em-kotlin) para usar o GPS com a tela apagada.
- **Não pedimos localização em segundo plano.** A pessoa começa o passeio com o aplicativo aberto, e isso basta. Pedir menos assusta menos, e a loja pergunta menos.
- **`allowBackup="false"`**: o trajeto não vai para a cópia de segurança na nuvem.

## O serviço

```kotlin app/src/main/kotlin/GravacaoService.kt
package br.com.passeador

import android.annotation.SuppressLint
import android.app.Notification
import android.app.PendingIntent
import android.app.Service
import android.content.Context
import android.content.Intent
import android.content.pm.ServiceInfo.FOREGROUND_SERVICE_TYPE_LOCATION
import androidx.core.app.*
import androidx.core.content.ContextCompat
import kotlin.time.Duration.Companion.minutes
import kotlinx.coroutines.*
import kotlinx.coroutines.flow.*

class GravacaoService : Service() {
    private val escopo = CoroutineScope(SupervisorJob() + Dispatchers.Main.immediate)
    private val fim = Job()
    private var trabalho: Job? = null

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        if (intent?.action == ENCERRAR) fim.complete()
        try {
            ServiceCompat.startForeground(this, EM_ANDAMENTO, aviso("Procurando o sinal"), FOREGROUND_SERVICE_TYPE_LOCATION)
        } catch (e: RuntimeException) {
            // SecurityException ou IllegalStateException: o sistema nos recriou com a tela fechada
            avisar(PAROU, aviso("A gravação parou. Toque para continuar.", preso = false))
            stopSelf()
            return START_NOT_STICKY
        }
        NotificationManagerCompat.from(this).cancel(PAROU)
        if (trabalho == null) trabalho = escopo.launch { passear() }
        return START_STICKY
    }

    private suspend fun passear() = coroutineScope {
        val montagem = (application as Passeador).montagem
        val passeio = montagem.diario.aberto()
        if (passeio != null) {
            val entregas = launch { while (true) { delay(5.minutes); montagem.carteiro.entregar() } }
            val avisos = launch {
                montagem.gravador.aoVivo.filterNotNull().map { it.andamento.metros / 50 * 50 }.distinctUntilChanged()
                    .collect { avisar(EM_ANDAMENTO, aviso("${passeio.cao}: $it metros")) }
            }
            montagem.gravador.gravar(passeio, fim)
            entregas.cancel(); avisos.cancel()
            EntregaWorker.pedir(applicationContext)
        }
        ServiceCompat.stopForeground(this@GravacaoService, ServiceCompat.STOP_FOREGROUND_REMOVE)
        stopSelf()
    }

    override fun onDestroy() {
        escopo.cancel()
        super.onDestroy()
    }

    override fun onBind(intent: Intent?) = null

    private fun aviso(texto: String, preso: Boolean = true): Notification {
        val abrir = PendingIntent.getActivity(this, 0, Intent(this, MainActivity::class.java), PendingIntent.FLAG_IMMUTABLE)
        NotificationManagerCompat.from(this).createNotificationChannel(
            NotificationChannelCompat.Builder(CANAL, NotificationManagerCompat.IMPORTANCE_LOW).setName("Passeio").build()
        )
        return NotificationCompat.Builder(this, CANAL).setSmallIcon(android.R.drawable.ic_menu_mylocation)
            .setContentTitle("Passeio").setContentText(texto).setContentIntent(abrir)
            .setOngoing(preso).setAutoCancel(!preso).setOnlyAlertOnce(true).build()
    }

    @SuppressLint("MissingPermission") // sem a permissão, o Android ignora o aviso
    private fun avisar(numero: Int, aviso: Notification) = NotificationManagerCompat.from(this).notify(numero, aviso)

    companion object {
        private const val CANAL = "passeio"
        private const val EM_ANDAMENTO = 1
        private const val PAROU = 2
        const val ENCERRAR = "encerrar"

        fun comecar(context: Context) = chamar(context, null)
        fun encerrar(context: Context) = chamar(context, ENCERRAR)
        private fun chamar(context: Context, acao: String?) =
            ContextCompat.startForegroundService(context, Intent(context, GravacaoService::class.java).setAction(acao))
    }
}
```

O fluxo normal é curto: mostra a notificação, busca o passeio aberto no diário e chama o gravador. “Encerrar” completa o `fim`. O gravador salva o que falta, o serviço pede a entrega e para sozinho.

O interessante é o **`catch`**. Devolvemos `START_STICKY`, que pede ao Android: “se me matar, me traga de volta”. Só que ele nos traz com a tela **fechada**. Do Android 14 em diante, criar um serviço de localização nessa hora pode dar `SecurityException`, porque a permissão só vale com o aplicativo em uso. São dois finais possíveis:

```ramos
O sistema recriou o serviço
> deixou usar a localização | O gravador relê o diário e continua
> não deixou | Um aviso: “A gravação parou. Toque para continuar.”
```

Muitos aplicativos caem calados nesse ponto. O passeador só descobre em casa. Um aviso honesto custa cinco linhas.

## As telas

```kotlin app/src/main/kotlin/Telas.kt
package br.com.passeador

import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.text.input.TextFieldState
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.drawWithCache
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.StrokeJoin
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.unit.dp
import br.com.passeador.aplicacao.*
import br.com.passeador.dominio.Conta
import br.com.passeador.dominio.Ponto
import br.com.passeador.dominio.conta
import java.io.IOException
import java.text.NumberFormat
import java.util.Locale
import kotlin.math.cos
import kotlin.math.max
import kotlin.math.min
import kotlinx.coroutines.launch

@Composable
fun TelaPasseio(aoVivo: AoVivo?, passeios: List<Passeio>, onComecar: (String) -> Unit, onEncerrar: () -> Unit) {
    var cao by rememberSaveable { mutableStateOf("") }
    LazyColumn(
        Modifier.fillMaxSize().safeDrawingPadding(),
        contentPadding = PaddingValues(16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        item(key = "agora") {
            Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
                if (aoVivo == null) {
                    OutlinedTextField(
                        cao, { cao = it }, Modifier.fillMaxWidth(), label = { Text("Nome do cão") }, singleLine = true,
                    )
                    Button({ onComecar(cao.trim()) }, Modifier.fillMaxWidth(), enabled = cao.isNotBlank()) {
                        Text("Começar o passeio")
                    }
                } else {
                    Text(aoVivo.passeio.cao, style = MaterialTheme.typography.headlineMedium)
                    Text(aoVivo.andamento.conta().emTexto(), style = MaterialTheme.typography.titleLarge)
                    Traco(aoVivo.traco, Modifier.fillMaxWidth().aspectRatio(1f))
                    Button(onEncerrar, Modifier.fillMaxWidth()) { Text("Encerrar") }
                }
            }
        }
        items(passeios.filter { it.encerrado }, key = { it.id }) { p ->
            val recado = p.conta?.emTexto() ?: "Guardado no aparelho. A conta chega com a internet."
            ListItem(supportingContent = { Text(recado) }) { Text(p.cao) }
        }
    }
}

private val reais = NumberFormat.getCurrencyInstance(Locale.forLanguageTag("pt-BR"))
private fun Conta.emTexto() = "$metros m · $minutos min · ${reais.format(centavos / 100.0)}"

@Composable
fun Traco(pontos: List<Ponto>, modifier: Modifier = Modifier) {
    val cor = MaterialTheme.colorScheme.primary
    Spacer(modifier.semantics { contentDescription = "Desenho do trajeto" }.drawWithCache {
        val caminho = caminho(pontos, size) // só é refeito quando chegam pontos ou o tamanho muda
        val linha = Stroke(4.dp.toPx(), cap = StrokeCap.Round, join = StrokeJoin.Round)
        onDrawBehind { drawPath(caminho, cor, style = linha) }
    })
}

/** Encaixa o trajeto no quadro, com o norte para cima e sem esticar. */
internal fun caminho(pontos: List<Ponto>, quadro: Size): Path {
    val caminho = Path()
    if (pontos.isEmpty()) return caminho
    val oeste = pontos.minOf { it.lon }; val leste = pontos.maxOf { it.lon }
    val sul = pontos.minOf { it.lat }; val norte = pontos.maxOf { it.lat }
    val aperto = cos(Math.toRadians(sul / 1e6)).toFloat() // longe do equador, um grau de longitude é menor
    val largura = max((leste - oeste) * aperto, 500f); val altura = max((norte - sul).toFloat(), 500f)
    val escala = min(quadro.width / largura, quadro.height / altura) * 0.9f
    val meio = Offset(quadro.width / 2, quadro.height / 2)
    pontos.forEachIndexed { i, p ->
        val x = meio.x + (p.lon - (oeste + leste) / 2) * aperto * escala
        val y = meio.y - (p.lat - (sul + norte) / 2) * escala
        if (i == 0) caminho.moveTo(x, y) else caminho.lineTo(x, y)
    }
    return caminho
}

@Composable
fun TelaEntrar(onEntrar: suspend (String, String) -> Unit) {
    var email by rememberSaveable { mutableStateOf("") }
    val senha = remember { TextFieldState() } // com remember, e não rememberSaveable: a senha não vai para o disco
    var recado by remember { mutableStateOf<String?>(null) }
    var esperando by remember { mutableStateOf(false) }
    val escopo = rememberCoroutineScope()
    Column(
        Modifier.fillMaxSize().safeDrawingPadding().padding(16.dp),
        Arrangement.spacedBy(12.dp, Alignment.CenterVertically),
    ) {
        OutlinedTextField(
            email, { email = it }, Modifier.fillMaxWidth(), label = { Text("E-mail") },
            singleLine = true, keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Email),
        )
        OutlinedSecureTextField(senha, Modifier.fillMaxWidth(), label = { Text("Senha") })
        recado?.let { Text(it, color = MaterialTheme.colorScheme.error) }
        Button(enabled = !esperando, modifier = Modifier.fillMaxWidth(), onClick = {
            esperando = true
            escopo.launch {
                recado = try {
                    onEntrar(email.trim(), senha.text.toString()); null
                } catch (_: PrecisaEntrar) { "E-mail ou senha não conferem."
                } catch (_: IOException) { "Sem internet agora. Tente de novo."
                } catch (_: Recusado) { "Não deu para entrar. Atualize o aplicativo." }
                esperando = false
            }
        }) { Text("Entrar") }
    }
}
```

O que olhar:

- **`TelaPasseio` não busca nada.** Recebe o estado e devolve toques. É a [elevação de estado](/conceitos/elevacao-de-estado-em-kotlin), e é o que permite testá-la solta.
- **`drawWithCache`** monta o caminho uma vez e o reaproveita. Rolar a lista ou girar uma animação ao lado não refaz a conta.
- **`caminho`** põe o norte para cima e usa a mesma escala nos dois sentidos. Sem o **`aperto`**, o trajeto sairia esticado para os lados.
- **O limite de 500** impede que os primeiros passos, tremidos, encham o quadro inteiro.
- **A senha** usa `remember`, e não `rememberSaveable`, para não ser gravada junto com o [estado da tela](/conceitos/remembersaveable-em-kotlin).

O estado chega a cada lote, isto é, a cada cinco segundos. Uma tela que muda uma vez a cada cinco segundos não precisa de truque.

## A atividade

```kotlin app/src/main/kotlin/MainActivity.kt
package br.com.passeador

import android.Manifest.permission.*
import android.content.pm.PackageManager.PERMISSION_GRANTED
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.activity.result.contract.ActivityResultContracts.RequestMultiplePermissions
import androidx.compose.material3.MaterialTheme
import androidx.compose.runtime.getValue
import androidx.core.content.ContextCompat
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import androidx.lifecycle.lifecycleScope
import androidx.lifecycle.repeatOnLifecycle
import br.com.passeador.aplicacao.Passeio
import java.util.UUID
import kotlinx.coroutines.launch

class MainActivity : ComponentActivity() {
    private val montagem get() = (application as Passeador).montagem
    private var caoEscolhido = ""
    private val pedirPermissao = registerForActivityResult(RequestMultiplePermissions()) {
        if (podeGravar()) comecar(caoEscolhido)
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        caoEscolhido = savedInstanceState?.getString("cao").orEmpty()
        enableEdgeToEdge()
        setContent {
            val aberta by montagem.cofre.sessaoAberta.collectAsStateWithLifecycle()
            val aoVivo by montagem.gravador.aoVivo.collectAsStateWithLifecycle()
            val passeios by montagem.diario.passeios().collectAsStateWithLifecycle(emptyList())
            MaterialTheme {
                // sessão vencida no meio do passeio não pode esconder o botão de encerrar
                if (aberta == false && aoVivo == null) TelaEntrar(::entrar)
                else TelaPasseio(aoVivo, passeios, ::escolher) { GravacaoService.encerrar(this) }
            }
        }
        lifecycleScope.launch {
            montagem.cofre.ler()
            repeatOnLifecycle(Lifecycle.State.STARTED) {
                // o aplicativo pode ter morrido no meio de um passeio: continua de onde parou
                if (montagem.diario.aberto() != null && podeGravar()) GravacaoService.comecar(this@MainActivity)
                EntregaWorker.pedir(this@MainActivity)
            }
        }
    }

    override fun onSaveInstanceState(outState: Bundle) {
        super.onSaveInstanceState(outState)
        outState.putString("cao", caoEscolhido)
    }

    private suspend fun entrar(email: String, senha: String) {
        montagem.sessao.entrar(email, senha)
        EntregaWorker.pedir(this)
    }

    private fun escolher(cao: String) {
        caoEscolhido = cao
        if (podeGravar()) comecar(cao)
        else pedirPermissao.launch(arrayOf(ACCESS_FINE_LOCATION, ACCESS_COARSE_LOCATION, POST_NOTIFICATIONS))
    }

    private fun comecar(cao: String) {
        lifecycleScope.launch {
            montagem.diario.abrir(Passeio(UUID.randomUUID().toString(), cao))
            GravacaoService.comecar(this@MainActivity)
        }
    }

    private fun podeGravar() = ContextCompat.checkSelfPermission(this, ACCESS_FINE_LOCATION) == PERMISSION_GRANTED
}
```

- **`repeatOnLifecycle(STARTED)`** roda toda vez que a pessoa volta ao aplicativo. Havia um passeio aberto? O serviço recomeça. É o segundo caminho de volta, e nele a localização é permitida, porque a tela está aberta.
- **A tela de login cede a vez.** Se a sessão vencer no meio do passeio, o botão “Encerrar” continua à vista. Os pontos seguem para o disco, e a senha fica para depois.
- **`caoEscolhido`** sobrevive à [recriação da atividade](/conceitos/mudanca-de-configuracao-e-morte-do-processo-em-kotlin) enquanto a caixa de permissão está aberta.

Não há `ViewModel`. O estado que importa já mora no `Gravador`, que vive mais do que a tela.

## Provar

O teste abre o aplicativo inteiro em um [Android simulado](/conceitos/testes-com-robolectric-em-kotlin), com a **central de verdade** ao lado, na mesma máquina. Ele digita a senha, começa o passeio, simula o GPS, derruba o serviço no meio e recebe a conta. O `esperar` dá a vez às outras threads até a condição valer:

```kotlin app/src/test/kotlin/AplicativoTest.kt
val primeiro = Robolectric.buildService(GravacaoService::class.java).create().startCommand(0, 1)
esperar { gps.getLocationRequests(GPS_PROVIDER).isNotEmpty() }
andar(0..599)
esperar { gravados() == 600 }
primeiro.destroy()

val segundo = Robolectric.buildService(GravacaoService::class.java).create().startCommand(0, 1)
esperar { gps.getLocationRequests(GPS_PROVIDER).isNotEmpty() }
andar(700..1_899)
esperar { gravados() == 1_800 }
esperar { aparece("Encerrar") }
tela.onNodeWithText("Rex").assertExists()
segundo.get().onStartCommand(Intent(GravacaoService.ENCERRAR), 0, 2)

fun conta() = runBlocking { app.montagem.diario.passeios().first().single().conta }
esperar { runBlocking { app.montagem.diario.aberto() } == null }
assertEquals(Entrega.TUDO_CERTO, runBlocking { app.montagem.carteiro.entregar() })
assertEquals(1_800, livro.pontos(id).size)
assertEquals(32, conta()!!.minutos)
assertEquals(4_500, conta()!!.centavos)
```

E o final triste também é testado:

```kotlin app/src/test/kotlin/AplicativoTest.kt
fun `recriado com a tela fechada, o serviço avisa em vez de cair`() {
    val servico = Robolectric.buildService(GravacaoService::class.java).create()
    shadowOf(servico.get()).setThrowInStartForeground(SecurityException("sem a tela aberta, sem localização"))
    shadowOf(app).grantPermissions(android.Manifest.permission.POST_NOTIFICATIONS)
    servico.startCommand(0, 1)
    val avisos = shadowOf(app.getSystemService(NotificationManager::class.java)).allNotifications
    assertEquals("A gravação parou. Toque para continuar.", avisos.single().extras.getString("android.text"))
    assertTrue(shadowOf(servico.get()).isStoppedBySelf)
}
```

> [!nao] Guardar o passeio no ViewModel
>
> Ele sobrevive ao giro da tela, e parece bastar. Só que a pessoa fecha a tela, o `ViewModel` morre, e o serviço continua gravando para ninguém. Quando ela volta, a tela mostra zero. O dono do estado precisa viver tanto quanto o trabalho.

> [!atencao] O que o simulado não mostra
>
> Nele, o sistema não mata ninguém por falta de memória, não economiza bateria e não tem satélite. E um celular pode encerrar serviços por conta própria, para poupar bateria. Antes de publicar, ande **duas horas** com três celulares diferentes no bolso.
