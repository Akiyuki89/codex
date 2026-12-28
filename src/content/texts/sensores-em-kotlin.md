> [!definicao]
>
> Um **sensor** é uma peça do aparelho que mede algo do mundo: movimento, luz, campo magnético, passos. O **`SensorManager`** é o serviço do Android que entrega essas medidas ao aplicativo, uma atrás da outra, enquanto ele estiver ouvindo.

> [!analogia] O nível de bolha
>
> O pedreiro encosta o **nível** na parede, e a bolha **treme**. Ele não anota cada tremida: espera **assentar** e lê a posição. Só tira o nível da caixa na hora de medir, e guarda depois. E se a obra não tem nível, ele mede de outro jeito, em vez de parar tudo.

```animacao
nivel-de-bolha-kt
```

## O que dá para medir

| Sensor | Mede | Exemplo no Passeador |
| --- | --- | --- |
| `TYPE_STEP_COUNTER` | Passos, desde que o aparelho ligou | Passos do passeio |
| `TYPE_ACCELEROMETER` | Aceleração nos três eixos, **com** a gravidade | O celular caiu? |
| `TYPE_LINEAR_ACCELERATION` | Aceleração **sem** a gravidade | Andando ou parado |
| `TYPE_GYROSCOPE` | Velocidade de giro | Estabilizar vídeo |
| `TYPE_ROTATION_VECTOR` | Para onde o aparelho aponta | Seta até o portão |
| `TYPE_LIGHT` | Luz do ambiente | Trocar para o tema escuro |

Os três eixos partem da tela em pé: **x** vai para a direita, **y** para cima e **z** sai da tela, na sua direção. Com o celular parado sobre a mesa, o acelerômetro marca cerca de 9,8 no z. É a gravidade, em metros por segundo ao quadrado.

## Um sensor como Flow

O sensor chama uma função sua a cada leitura. Um [`callbackFlow`](/conceitos/callbackflow-em-kotlin) transforma isso num [Flow](/conceitos/flow-em-kotlin), que liga quando alguém coleta e desliga sozinho quando param:

```kotlin Leituras.kt
import android.hardware.Sensor
import android.hardware.SensorEvent
import android.hardware.SensorEventListener
import android.hardware.SensorManager
import kotlinx.coroutines.channels.awaitClose
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.callbackFlow
import kotlinx.coroutines.flow.emptyFlow

fun SensorManager.leituras(tipo: Int): Flow<FloatArray> {
    val sensor = getDefaultSensor(tipo) ?: return emptyFlow()
    return callbackFlow {
        val ouvinte = object : SensorEventListener {
            override fun onSensorChanged(evento: SensorEvent) {
                trySend(evento.values.clone())
            }
            override fun onAccuracyChanged(sensor: Sensor, precisao: Int) = Unit
        }
        registerListener(ouvinte, sensor, SensorManager.SENSOR_DELAY_NORMAL)
        awaitClose { unregisterListener(ouvinte) }
    }
}
```

- **`getDefaultSensor`** devolve `null` se o aparelho não tem a peça. Aqui, isso vira um Flow sem leituras.
- **`clone()`** é obrigatório. O Android **reaproveita** o vetor `values`: sem a cópia, a leitura guardada muda sozinha depois.
- **`awaitClose`** desliga o sensor. Esquecê-lo é o defeito clássico, porque a leitura segue com a tela apagada, gastando bateria.

Vamos ligar e desligar, contando os ouvintes:

```kotlin Ligado.kt
import android.app.Application
import android.hardware.Sensor
import android.hardware.SensorManager
import androidx.test.core.app.ApplicationProvider
import kotlinx.coroutines.*
import kotlinx.coroutines.flow.*
import org.robolectric.Shadows.shadowOf
import org.robolectric.shadows.SensorEventBuilder
import org.robolectric.shadows.ShadowSensor

fun main() = runBlocking {
    val gerente = ApplicationProvider.getApplicationContext<Application>()
        .getSystemService(SensorManager::class.java)
    val sombra = shadowOf(gerente)
    println("tem sensor de luz? ${gerente.leituras(Sensor.TYPE_LIGHT).count() > 0}")

    val passos = ShadowSensor.newInstance(Sensor.TYPE_STEP_COUNTER)
    sombra.addSensor(passos)
    val coleta = launch(Dispatchers.Unconfined) {
        gerente.leituras(Sensor.TYPE_STEP_COUNTER).collect { println("contador: ${it[0].toInt()}") }
    }
    println("ouvintes: ${sombra.listeners.size}")
    sombra.sendSensorEventToListeners(
        SensorEventBuilder.newBuilder().setSensor(passos).setValues(floatArrayOf(8412f)).build(),
    )
    coleta.cancelAndJoin()
    println("ouvintes depois de cancelar: ${sombra.listeners.size}")
}
```

```text
tem sensor de luz? false
ouvintes: 1
contador: 8412
ouvintes depois de cancelar: 0
```

## Os passos do passeio

O contador marcou 8.412. O passeio **não** teve 8.412 passos: esse é o total desde que o aparelho foi ligado. O que interessa é a diferença, e ela tem uma armadilha: se o celular reinicia no meio, o contador volta a zero.

```kotlin PassosDoPasseio.kt
class PassosDoPasseio {
    private var anterior: Long? = null
    var total = 0L
        private set

    fun leitura(contador: Long) {
        val antes = anterior
        total += when {
            antes == null -> 0
            contador >= antes -> contador - antes
            else -> contador
        }
        anterior = contador
    }
}

fun main() {
    val passos = PassosDoPasseio()
    for (contador in listOf(8412L, 8500L, 8950L)) passos.leitura(contador)
    println("antes de reiniciar: ${passos.total}")
    for (contador in listOf(20L, 130L)) passos.leitura(contador)
    println("no fim: ${passos.total}")
}
```

```text
antes de reiniciar: 538
no fim: 668
```

São 538 passos antes de reiniciar e mais 130 depois. A primeira leitura só marca o ponto de partida.

Os passos pedem a permissão **`ACTIVITY_RECOGNITION`**, com a caixa de diálogo, do Android 10 em diante. E o contador é econômico justamente por não ter pressa: a leitura pode atrasar até uns dez segundos.

## Assentar a bolha

Um acelerômetro parado nunca marca o mesmo número duas vezes. Para não reagir a cada tremida, misture a leitura nova com a anterior, dando mais peso à anterior. É um **filtro passa-baixa**: deixa passar o que muda devagar.

```kotlin Suavizar.kt
class Suavizador(private val peso: Double) {
    private var valor: Double? = null
    fun leitura(nova: Double): Double {
        val v = valor
        return (if (v == null) nova else v * peso + nova * (1 - peso)).also { valor = it }
    }
}

fun main() {
    val suave = Suavizador(peso = 0.8)
    for (z in listOf(9.8, 10.6, 9.1, 10.4, 9.3, 9.9)) {
        println("%5.1f  ->  %.2f".format(z, suave.leitura(z)))
    }
}
```

```text
  9,8  ->  9,80
 10,6  ->  9,96
  9,1  ->  9,79
 10,4  ->  9,91
  9,3  ->  9,79
  9,9  ->  9,81
```

As leituras variaram 1,5. As suavizadas, menos de 0,2. O preço é a demora: quanto maior o peso, mais tarde o filtro percebe uma mudança de verdade.

## A taxa

| Constante | Intervalo sugerido | Para |
| --- | --- | --- |
| `SENSOR_DELAY_NORMAL` | 200 ms | Quase tudo |
| `SENSOR_DELAY_UI` | 60 ms | Seta que acompanha a mão |
| `SENSOR_DELAY_GAME` | 20 ms | Jogo |
| `SENSOR_DELAY_FASTEST` | O máximo | Quase nunca. Taxas acima de 200 por segundo pedem a permissão `HIGH_SAMPLING_RATE_SENSORS` |

É uma **sugestão**: o Android pode entregar mais rápido ou mais devagar.

> [!nao] Exigir o sensor no manifesto
>
> `<uses-feature android:name="android.hardware.sensor.stepcounter" android:required="true" />` esconde o aplicativo, na loja, de todo aparelho sem a peça. Se o passo é um extra, ponha `required="false"` e trate a falta no código.

> [!atencao] Segundo plano não recebe
>
> Do Android 9 em diante, um aplicativo em segundo plano **para** de receber leituras, as de passos incluídas. Para contar durante o passeio inteiro, leia dentro do [serviço em primeiro plano](/conceitos/servicos-em-primeiro-plano-em-kotlin). E, se bastam os passos do dia, leia-os do Health Connect, o arquivo de saúde do Android, em vez de contar por conta própria.
