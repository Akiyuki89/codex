> [!definicao]
>
> A **localização** é uma estimativa de onde o aparelho está, em **latitude** e **longitude**, com uma **margem de erro** em metros. O Android junta satélites (GPS), Wi-Fi e antenas de celular para chegar a ela. A peça que escolhe a melhor mistura é o **Fused Location Provider**, do Google Play Services, o conjunto de serviços do Google que já vem na maior parte dos aparelhos.

> [!analogia] Marcar encontro
>
> Um amigo pergunta onde você está. Você pode dizer “**no centro**”, e já serve para ele saber se dá tempo. Ou pode dizer “**na porta da padaria**”, e ele chega até você. Quem decide quanto contar é **você**. E mesmo o “na porta” tem folga: são uns passos para lá ou para cá.

```animacao
bairro-ou-porta-kt
```

## Duas permissões, uma pergunta

```xml AndroidManifest.xml
<manifest xmlns:android="http://schemas.android.com/apk/res/android">
    <uses-permission android:name="android.permission.ACCESS_COARSE_LOCATION" />
    <uses-permission android:name="android.permission.ACCESS_FINE_LOCATION" />
</manifest>
```

| Permissão | Precisão |
| --- | --- |
| `ACCESS_COARSE_LOCATION` | Aproximada: uma área de cerca de 3 km² |
| `ACCESS_FINE_LOCATION` | Exata: a poucos metros, às vezes menos |

Desde o Android 12, a janela do sistema deixa a pessoa escolher **aproximada** mesmo que você peça a exata. Por isso, pedem-se **as duas juntas**, e o código se vira com a resposta:

```kotlin PedirLocalizacao.kt
import android.Manifest.permission.ACCESS_COARSE_LOCATION
import android.Manifest.permission.ACCESS_FINE_LOCATION
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts.RequestMultiplePermissions
import androidx.compose.material3.Button
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable

enum class Precisao { EXATA, APROXIMADA, NENHUMA }

@Composable
fun ComecarPasseio(comecar: (Precisao) -> Unit) {
    val pedido = rememberLauncherForActivityResult(RequestMultiplePermissions()) { dadas ->
        comecar(
            when {
                dadas[ACCESS_FINE_LOCATION] == true -> Precisao.EXATA
                dadas[ACCESS_COARSE_LOCATION] == true -> Precisao.APROXIMADA
                else -> Precisao.NENHUMA
            },
        )
    }
    Button(onClick = { pedido.launch(arrayOf(ACCESS_FINE_LOCATION, ACCESS_COARSE_LOCATION)) }) {
        Text("Começar passeio")
    }
}
```

Com a aproximada, o Passeador ainda mostra passeadores do bairro. Só não desenha a rota.

## Uma vez ou sempre

A biblioteca é a `com.google.android.gms:play-services-location:21.4.0`. A `kotlinx-coroutines-play-services` acrescenta o `await()`.

```kotlin Localizador.kt
import android.Manifest.permission.ACCESS_COARSE_LOCATION
import android.Manifest.permission.ACCESS_FINE_LOCATION
import android.location.Location
import android.os.Looper
import androidx.annotation.RequiresPermission
import com.google.android.gms.location.*
import com.google.android.gms.tasks.CancellationTokenSource
import kotlinx.coroutines.channels.awaitClose
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.callbackFlow
import kotlinx.coroutines.tasks.await

class Localizador(private val cliente: FusedLocationProviderClient) {

    @RequiresPermission(anyOf = [ACCESS_COARSE_LOCATION, ACCESS_FINE_LOCATION])
    suspend fun agora(): Location? {
        val cancela = CancellationTokenSource()
        return cliente.getCurrentLocation(Priority.PRIORITY_BALANCED_POWER_ACCURACY, cancela.token)
            .await(cancela)
    }

    @RequiresPermission(ACCESS_FINE_LOCATION)
    fun caminho(): Flow<Location> = callbackFlow {
        val pedido = LocationRequest.Builder(Priority.PRIORITY_HIGH_ACCURACY, 5_000)
            .setMinUpdateDistanceMeters(5f)
            .build()
        val ouvinte = object : LocationCallback() {
            override fun onLocationResult(resultado: LocationResult) {
                resultado.locations.forEach { trySend(it) }
            }
        }
        cliente.requestLocationUpdates(pedido, ouvinte, Looper.getMainLooper())
        awaitClose { cliente.removeLocationUpdates(ouvinte) }
    }
}
```

| Função | Para |
| --- | --- |
| `lastLocation` | O último ponto que alguém pediu. Instantâneo, talvez velho, talvez `null` |
| `getCurrentLocation` | Um ponto fresco, uma vez |
| `requestLocationUpdates` | Um ponto a cada tanto, até você mandar parar |

O `caminho()` usa [callbackFlow](/conceitos/callbackflow-em-kotlin): enquanto alguém coleta, chegam pontos. Quando a coleta acaba, o `awaitClose` desliga o rastreio. Esquecer essa linha deixa o GPS ligado, gastando bateria para ninguém.

## A margem de erro muda a conta

Somar a distância entre os pontos parece bastar. Só que o ponto **treme**: com o cão parado, cheirando um poste, o GPS devolve lugares um pouco diferentes, e a soma cresce sem ninguém andar.

```kotlin Distancia.kt
import android.location.Location

fun somarTudo(pontos: List<Location>): Float =
    pontos.zipWithNext { a, b -> a.distanceTo(b) }.sum()

fun somarComCuidado(pontos: List<Location>, erroMaximo: Float = 25f): Float {
    var total = 0f
    var ultimo: Location? = null
    for (p in pontos) {
        if (p.accuracy > erroMaximo) continue
        val anterior = ultimo
        if (anterior == null) {
            ultimo = p
        } else {
            val passo = anterior.distanceTo(p)
            if (passo > maxOf(anterior.accuracy, p.accuracy)) {
                total += passo
                ultimo = p
            }
        }
    }
    return total
}
```

Um ponto só conta se a margem dele é aceitável **e** se ele se afastou mais do que essa margem. Criamos um passeio de mentira: 10 passos de 20 m, uma parada de 30 leituras com até 4 m de tremor, e uma leitura ruim, a 300 m, com margem de 150 m.

```kotlin Medir.kt
import android.location.Location
import kotlin.random.Random

fun ponto(metrosNorte: Double, metrosLeste: Double, margem: Float) = Location("teste").apply {
    latitude = -23.5874 + metrosNorte / 111_000
    longitude = -46.6576 + metrosLeste / 101_800
    accuracy = margem
}

fun main() {
    val sorte = Random(7)
    val andando = List(11) { ponto(it * 20.0, 0.0, 6f) }
    val parado = List(30) { ponto(200 + sorte.nextDouble(-4.0, 4.0), sorte.nextDouble(-4.0, 4.0), 6f) }
    val ruim = listOf(ponto(500.0, 0.0, 150f))
    val passeio = andando + parado + ruim

    println("andou de verdade: 200 m")
    println("somando tudo:     ${somarTudo(passeio).toInt()} m")
    println("com cuidado:      ${somarComCuidado(passeio).toInt()} m")
}
```

```text
andou de verdade: 200 m
somando tudo:     629 m
com cuidado:      199 m
```

Dos metros que sobraram na primeira conta, uns 300 vieram da leitura ruim, e o resto, de um cão **parado**. Quem cobra por distância precisa pensar nisso.

## Desenhar no mapa

O mapa vem da biblioteca **Maps Compose** (`com.google.maps.android:maps-compose:10.1.0`). Ela pede uma chave do Google Maps Platform, com faturamento ativado na conta.

```kotlin MapaDaRota.kt
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import com.google.android.gms.maps.model.CameraPosition
import com.google.android.gms.maps.model.LatLng
import com.google.maps.android.compose.*

@Composable
fun MapaDaRota(rota: List<LatLng>) {
    val inicio = rota.firstOrNull() ?: return
    val camera = rememberCameraPositionState {
        position = CameraPosition.fromLatLngZoom(inicio, 16f)
    }
    GoogleMap(
        modifier = Modifier.fillMaxSize(),
        cameraPositionState = camera,
        contentDescription = "Mapa com a rota do passeio",
    ) {
        Polyline(points = rota, color = Color(0xFF2E7D32), width = 12f)
        Marker(state = rememberUpdatedMarkerState(inicio), title = "Saída")
    }
}
```

A chave fica no manifesto, e quem abre o APK consegue lê-la. Restrinja-a no painel do Google ao nome do seu pacote e à sua assinatura. Veja [chaves que não podem ir no aplicativo](/conceitos/chaves-que-nao-podem-ir-no-aplicativo-em-kotlin).

## O botão de localização do Android 17

Muita tela só precisa do lugar **uma vez**: “passeadores perto de mim”. Para isso, o Android 17 trouxe o **botão de localização** (`LocationButton`), desenhado pelo próprio sistema. A pessoa toca, e o aplicativo ganha a localização exata só naquela sessão. Em aparelhos mais antigos, a biblioteca mostra a pergunta de sempre.

Se o seu aplicativo tem como alvo o Android 17 e **só** usa localização desse jeito, a política da Play **exige** o botão. A biblioteca (`androidx.core.locationbutton`) ainda era experimental em dezembro de 2026. Confira a [página oficial](https://developer.android.com/guide/topics/permissions/private-alternatives/location-button) antes de adotar.

## Com a tela apagada

O passeio dura meia hora, com o celular no bolso. Sem tela visível, o aplicativo está em **segundo plano**, e os pontos passam a chegar poucas vezes por hora. Há dois caminhos:

- Um [serviço em primeiro plano](/conceitos/servicos-em-primeiro-plano-em-kotlin) do tipo `location`, com uma notificação à vista. É o caso do passeio.
- A permissão `ACCESS_BACKGROUND_LOCATION`, para quem precisa saber o lugar **sem** ninguém ter pedido na hora. A Play só aceita se for essencial ao aplicativo.

> [!nao] Exigir a exata para funcionar
>
> “Sem localização exata, não dá para usar” faz a pessoa desinstalar. Deixe-a escrever o bairro à mão. O passeio sem rota desenhada ainda é um passeio.

> [!atencao] Precisão custa bateria
>
> `PRIORITY_HIGH_ACCURACY` mantém o GPS aceso. Para o bairro, `BALANCED` basta, com Wi-Fi e antenas. E aumente o intervalo: um cão andando não muda de rua em dois segundos.
